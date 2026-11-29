import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from './db.js';
import {
  isSmtpConfigured,
  getSmtpStatus,
  sendUserRegistrationEmail,
  sendTokenGeneratedEmail,
  sendTokenCalledEmail,
  sendTurnApproachingEmail,
  sendStaffApplicationReceivedEmail,
  sendAdminNewStaffNotificationEmail,
  sendStaffApprovedEmail,
  sendStaffRejectedEmail,
  sendTokenCancelledEmail,
  sendAdminTestEmail
} from './emailService.js';
import { calculateErlangC, calculateTokenWaitErlangC } from '../src/utils/erlangC.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'queuenx_secure_secret_2026';

app.use(cors());
app.use(express.json());

// Campus Services aligned with JGEC Hackathon PS02
export const CAMPUS_SERVICES = [
  { id: 'ADM', name: 'Admission & Document Verification', department: 'Academic Section', avgServiceTimeMinutes: 7, prefix: 'A', color: '#7E004B' },
  { id: 'MED', name: 'Campus Health Center & Clinic', department: 'Medical Services', avgServiceTimeMinutes: 5, prefix: 'M', color: '#E11D48' },
  { id: 'ACC', name: 'Accounts & Scholarship Desk', department: 'Finance Section', avgServiceTimeMinutes: 6, prefix: 'F', color: '#0284C7' },
  { id: 'LIB', name: 'Central Library Issue & Return', department: 'Library Services', avgServiceTimeMinutes: 3, prefix: 'L', color: '#059669' },
  { id: 'CAN', name: 'Student Cafeteria Meal Token', department: 'Hostel & Food Service', avgServiceTimeMinutes: 2, prefix: 'C', color: '#D97706' },
  { id: 'IT', name: 'Campus IT & Wi-Fi Helpdesk', department: 'Computer Center', avgServiceTimeMinutes: 4, prefix: 'T', color: '#7C3AED' }
];

// Helper: Log audit trail
function logAudit({ action, category, actorEmail, actorName, actorRole, details, ip }) {
  const logId = 'LOG-' + Date.now() + '-' + Math.floor(Math.random() * 100);
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO audit_logs (id, timestamp, action, category, actorEmail, actorName, actorRole, details, ip)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(logId, now, action, category, actorEmail || 'system', actorName || 'System', actorRole || 'system', details, ip || '127.0.0.1');
}

// =============================================================================
// SYSTEM & DIAGNOSTICS ENDPOINTS
// =============================================================================

// Get System & SMTP Diagnostic Status
app.get('/api/status', (req, res) => {
  const userCount = db.prepare('SELECT count(*) as count FROM users').get().count;
  const tokenCount = db.prepare('SELECT count(*) as count FROM tokens').get().count;
  const waitingCount = db.prepare("SELECT count(*) as count FROM tokens WHERE status = 'waiting'").get().count;
  const emailCount = db.prepare('SELECT count(*) as count FROM email_logs').get().count;
  const smtpStatus = getSmtpStatus();

  res.json({
    status: 'ONLINE',
    system: 'QUEUENX – JGEC SMART QUEUE MANAGEMENT SYSTEM',
    database: 'SQLite (WAL Mode Enabled)',
    smtp: smtpStatus,
    metrics: {
      totalUsers: userCount,
      totalTokens: tokenCount,
      activeWaiting: waitingCount,
      emailsLogged: emailCount
    }
  });
});

// Admin Test Email Dispatch
app.post('/api/admin/test-email', async (req, res) => {
  const { targetEmail } = req.body;
  if (!targetEmail || !targetEmail.includes('@')) {
    return res.status(400).json({ error: 'Valid target email is required for SMTP test.' });
  }

  const result = await sendAdminTestEmail(targetEmail);
  logAudit({
    action: 'SMTP_TEST_SENT',
    category: 'System Diagnostics',
    actorEmail: req.body.adminEmail || 'admin@ju.com',
    actorName: 'Administrator',
    actorRole: 'admin',
    details: `Triggered SMTP diagnostic test to ${targetEmail}. Result: ${result.success ? 'SENT' : (result.notConfigured ? 'SIMULATED (No Credentials)' : 'FAILED')}`
  });

  res.json(result);
});

// =============================================================================
// AUTHENTICATION & REGISTRATION ENDPOINTS
// =============================================================================

// 1. Student / User Registration
app.post('/api/auth/register-student', async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (password !== confirmPassword && confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check existing
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email address already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);
    const userId = 'USR-STU-' + Date.now();
    const now = new Date().toISOString();
    const verificationToken = 'vtok_' + Math.random().toString(36).substring(2) + Date.now();

    db.prepare(`
      INSERT INTO users (id, name, email, phone, password, role, department, requestedCounter, assignedCounter, status, isEmailVerified, verificationToken, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId,
      name.trim(),
      cleanEmail,
      phone || null,
      hash,
      'student', // Student role
      'Campus Student',
      null,
      null,
      'active',
      1, // Verified
      verificationToken,
      now,
      now
    );

    // Send Welcome Email (Email 1)
    sendUserRegistrationEmail({ name, email: cleanEmail });

    logAudit({
      action: 'USER_REGISTERED',
      category: 'Registration',
      actorEmail: cleanEmail,
      actorName: name,
      actorRole: 'student',
      details: `New student registration completed. Welcome email triggered via SMTP.`,
      ip: req.ip
    });

    const userObj = {
      id: userId,
      name: name.trim(),
      email: cleanEmail,
      phone,
      role: 'student',
      department: 'Campus Student',
      status: 'active'
    };

    const token = jwt.sign({ id: userId, role: 'student', email: cleanEmail }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'Student registration successful! A welcome confirmation email has been dispatched.',
      user: userObj,
      token
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Registration failed: ' + err.message });
  }
});

// 2. Counter Staff Registration
app.post('/api/auth/register-staff', async (req, res) => {
  try {
    const { name, email, phone, department, requestedCounter, password } = req.body;

    if (!name || !email || !department || !password) {
      return res.status(400).json({ error: 'Name, official email, department, and password are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check existing
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email address already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);
    const userId = 'USR-STF-' + Date.now();
    const now = new Date().toISOString();

    // Status is strictly PENDING_APPROVAL
    db.prepare(`
      INSERT INTO users (id, name, email, phone, password, role, department, requestedCounter, assignedCounter, status, isEmailVerified, verificationToken, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId,
      name.trim(),
      cleanEmail,
      phone || null,
      hash,
      'staff',
      department,
      requestedCounter || 'Pending Assignment',
      null,
      'pending_approval',
      1,
      null,
      now,
      now
    );

    // Send Email 4: Staff Application Received Confirmation
    sendStaffApplicationReceivedEmail({ staffName: name, staffEmail: cleanEmail, department, requestedCounter });

    // Send Email 4B: Notify Administrator
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@ju.com';
    sendAdminNewStaffNotificationEmail({ adminEmail, staffName: name, staffEmail: cleanEmail, department, requestedCounter });

    logAudit({
      action: 'STAFF_REGISTERED',
      category: 'Staff Registration',
      actorEmail: cleanEmail,
      actorName: name,
      actorRole: 'staff',
      details: `Staff application submitted for ${department} (${requestedCounter || 'General'}). Status: PENDING_APPROVAL.`,
      ip: req.ip
    });

    res.status(201).json({
      message: 'Staff application submitted successfully. Your account is awaiting Administrator approval.',
      status: 'pending_approval'
    });
  } catch (err) {
    console.error('Staff registration error:', err);
    res.status(500).json({ error: 'Staff registration failed: ' + err.message });
  }
});

// 3. User Login (All Roles)
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email address or password.' });
    }

    // Verify password with bcrypt
    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email address or password.' });
    }

    // Check staff approval status
    if (user.role === 'staff' && user.status === 'pending_approval') {
      return res.status(403).json({
        error: 'Your staff account is currently AWAITING ADMINISTRATOR APPROVAL. You will receive an email as soon as your access is approved.',
        status: 'pending_approval'
      });
    }

    if (user.status === 'rejected') {
      return res.status(403).json({
        error: 'Your account application was declined by the administrator.',
        status: 'rejected'
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        error: 'Your account has been temporarily suspended by campus administration.',
        status: 'suspended'
      });
    }

    const userObj = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      department: user.department,
      assignedCounter: user.assignedCounter,
      requestedCounter: user.requestedCounter,
      status: user.status
    };

    const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    logAudit({
      action: 'USER_LOGIN',
      category: 'Authentication',
      actorEmail: user.email,
      actorName: user.name,
      actorRole: user.role,
      details: `User logged in successfully as ${user.role}.`,
      ip: req.ip
    });

    res.json({
      message: 'Login successful.',
      user: userObj,
      token
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed: ' + err.message });
  }
});

// =============================================================================
// STAFF MANAGEMENT (ADMINISTRATOR PANEL)
// =============================================================================

// Get all staff members for Admin review
app.get('/api/admin/staff', (req, res) => {
  const staffMembers = db.prepare(`
    SELECT id, name, email, phone, role, department, requestedCounter, assignedCounter, status, isEmailVerified, createdAt, updatedAt
    FROM users
    WHERE role = 'staff'
    ORDER BY CASE WHEN status = 'pending_approval' THEN 0 ELSE 1 END, createdAt DESC
  `).all();

  res.json({ staff: staffMembers });
});

// Approve Staff Application
app.post('/api/admin/staff/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedCounter } = req.body;

    const staff = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'staff'").get(id);
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found.' });
    }

    const counter = assignedCounter || staff.requestedCounter || 'C1';
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE users 
      SET status = 'active', assignedCounter = ?, updatedAt = ?
      WHERE id = ?
    `).run(counter, now, id);

    // Also link staff to counter desk in counters table
    db.prepare(`
      UPDATE counters
      SET staffId = ?, staffName = ?
      WHERE id = ?
    `).run(staff.id, staff.name, counter);

    // Send Email 5: Staff Approved Notification
    sendStaffApprovedEmail({
      staffName: staff.name,
      staffEmail: staff.email,
      assignedCounter: counter,
      department: staff.department
    });

    logAudit({
      action: 'STAFF_APPROVED',
      category: 'Staff Management',
      actorEmail: 'admin@ju.com',
      actorName: 'Administrator',
      actorRole: 'admin',
      details: `Approved staff member ${staff.name} (${staff.email}) and assigned to ${counter}. Notification email dispatched.`,
      ip: req.ip
    });

    res.json({
      message: `Staff member ${staff.name} approved successfully for ${counter}.`,
      staff: { ...staff, status: 'active', assignedCounter: counter }
    });
  } catch (err) {
    res.status(500).json({ error: 'Approval failed: ' + err.message });
  }
});

// Reject Staff Application
app.post('/api/admin/staff/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const staff = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'staff'").get(id);
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found.' });
    }

    const now = new Date().toISOString();
    db.prepare(`
      UPDATE users 
      SET status = 'rejected', updatedAt = ?
      WHERE id = ?
    `).run(now, id);

    // Send Email 6: Staff Rejected Notification
    sendStaffRejectedEmail({
      staffName: staff.name,
      staffEmail: staff.email,
      department: staff.department,
      reason
    });

    logAudit({
      action: 'STAFF_REJECTED',
      category: 'Staff Management',
      actorEmail: 'admin@ju.com',
      actorName: 'Administrator',
      actorRole: 'admin',
      details: `Rejected staff application from ${staff.name} (${staff.email}). Reason: ${reason || 'Capacity reached'}.`,
      ip: req.ip
    });

    res.json({
      message: `Staff application for ${staff.name} has been rejected. Notification email sent.`,
      staff: { ...staff, status: 'rejected' }
    });
  } catch (err) {
    res.status(500).json({ error: 'Rejection failed: ' + err.message });
  }
});

// Change Counter Assignment
app.post('/api/admin/staff/:id/assign-counter', (req, res) => {
  try {
    const { id } = req.params;
    const { counterId } = req.body;

    const staff = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'staff'").get(id);
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found.' });
    }

    const now = new Date().toISOString();
    db.prepare(`
      UPDATE users 
      SET assignedCounter = ?, updatedAt = ?
      WHERE id = ?
    `).run(counterId, now, id);

    db.prepare(`
      UPDATE counters
      SET staffId = ?, staffName = ?
      WHERE id = ?
    `).run(staff.id, staff.name, counterId);

    logAudit({
      action: 'COUNTER_REASSIGNED',
      category: 'Staff Management',
      actorEmail: 'admin@ju.com',
      actorName: 'Administrator',
      actorRole: 'admin',
      details: `Reassigned staff ${staff.name} to desk ${counterId}.`,
      ip: req.ip
    });

    res.json({ message: `Assigned ${staff.name} to ${counterId} successfully.` });
  } catch (err) {
    res.status(500).json({ error: 'Counter assignment failed: ' + err.message });
  }
});

// =============================================================================
// QUEUE LIFECYCLE & LIVE OPERATIONS
// =============================================================================

// Get Full Live Queue State (Tokens, Counters, Erlang-C Stats)
app.get('/api/queue/state', (req, res) => {
  const tokens = db.prepare(`
    SELECT * FROM tokens 
    ORDER BY CASE 
      WHEN status = 'serving' THEN 1 
      WHEN status = 'called' THEN 2 
      WHEN status = 'waiting' THEN 3 
      ELSE 4 END, 
      isPriority DESC, createdAt ASC
  `).all();

  const countersRaw = db.prepare('SELECT * FROM counters').all();
  const counters = countersRaw.map(c => ({
    ...c,
    serviceIds: JSON.parse(c.serviceIds || '[]')
  }));

  // Calculate live Erlang-C model metrics per active department
  const erlangAnalytics = CAMPUS_SERVICES.map(svc => {
    const activeCounters = counters.filter(c => c.status === 'active' && c.serviceIds.includes(svc.id)).length || 1;
    const waitingTokens = tokens.filter(t => t.status === 'waiting' && t.serviceId === svc.id);
    
    // Arrival rate: roughly ~60% to 80% of capacity, or estimated from waiting count
    const mu = 1 / svc.avgServiceTimeMinutes;
    const lambda = Math.min((activeCounters * mu) * 0.78, Math.max(0.05, waitingTokens.length * 0.08));
    
    const erlang = calculateErlangC({ lambda, mu, c: activeCounters });
    return {
      serviceId: svc.id,
      name: svc.name,
      department: svc.department,
      activeCounters,
      waitingCount: waitingTokens.length,
      erlang
    };
  });

  res.json({
    tokens,
    counters,
    erlangAnalytics,
    lastUpdated: new Date().toISOString()
  });
});

// Generate New Token (Student or Kiosk)
app.post('/api/queue/generate', async (req, res) => {
  try {
    const { serviceId, studentName, studentEmail, phone, isPriority, priorityReason } = req.body;

    const service = CAMPUS_SERVICES.find(s => s.id === serviceId) || CAMPUS_SERVICES[0];

    // Find next sequential token number for this prefix
    const existingTokens = db.prepare('SELECT id FROM tokens WHERE serviceId = ?').all(service.id);
    let nextNum = 42;
    if (existingTokens.length > 0) {
      const nums = existingTokens.map(t => {
        const parts = t.id.split('-');
        return parseInt(parts[1], 10) || 0;
      });
      nextNum = Math.max(...nums) + 1;
    }

    const tokenId = `${service.prefix}-${String(nextNum).padStart(3, '0')}`;
    const now = new Date().toISOString();

    // Determine position among waiting tokens
    const waitingCount = db.prepare("SELECT count(*) as count FROM tokens WHERE serviceId = ? AND status = 'waiting'").get(service.id).count;
    const position = waitingCount + 1;

    // Get active counters for this service
    const counters = db.prepare("SELECT * FROM counters WHERE status = 'active'").all();
    const activeCountersForService = counters.filter(c => {
      const sIds = JSON.parse(c.serviceIds || '[]');
      return sIds.includes(service.id);
    }).length || 1;

    // Calculate Erlang-C ETA
    const waitPrediction = calculateTokenWaitErlangC({
      position,
      avgServiceTimeMinutes: service.avgServiceTimeMinutes,
      activeCountersCount: activeCountersForService
    });

    // Insert token
    db.prepare(`
      INSERT INTO tokens (id, studentName, studentEmail, phone, serviceId, counterId, isPriority, priorityReason, status, calledCount, createdAt, calledAt, completedAt, estimatedWaitMinutes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      tokenId,
      studentName || 'Student Guest',
      studentEmail || null,
      phone || null,
      service.id,
      null,
      isPriority ? 1 : 0,
      priorityReason || null,
      'waiting',
      0,
      now,
      null,
      null,
      waitPrediction.minutes
    );

    // Send Email 2: Token Generated Notification
    if (studentEmail) {
      sendTokenGeneratedEmail({
        studentName: studentName || 'Student',
        studentEmail,
        tokenId,
        departmentName: service.name,
        counterLabel: 'Allocated upon call',
        position,
        waitMinutes: waitPrediction.minutes,
        createdAt: now
      });
    }

    logAudit({
      action: 'TOKEN_ISSUED',
      category: 'Queue Lifecycle',
      actorEmail: studentEmail || 'kiosk@jgec.ac.in',
      actorName: studentName || 'Walk-in Student',
      actorRole: 'student',
      details: `Generated virtual token ${tokenId} for ${service.name}. Queue Position: #${position}. Erlang-C Est: ≈ ${waitPrediction.minutes} min.`,
      ip: req.ip
    });

    const createdToken = db.prepare('SELECT * FROM tokens WHERE id = ?').get(tokenId);

    res.status(201).json({
      message: `Token ${tokenId} generated successfully!`,
      token: createdToken,
      position,
      waitMinutes: waitPrediction.minutes,
      erlangBreakdown: waitPrediction.breakdown
    });
  } catch (err) {
    console.error('Token generation error:', err);
    res.status(500).json({ error: 'Failed to generate token: ' + err.message });
  }
});

// Call Next Token (CRITICAL FEATURE: Triggers Email 3)
app.post('/api/queue/call-next', async (req, res) => {
  try {
    const { counterId, staffName } = req.body;

    const counter = db.prepare('SELECT * FROM counters WHERE id = ?').get(counterId);
    if (!counter) {
      return res.status(404).json({ error: 'Counter not found.' });
    }

    const serviceIds = JSON.parse(counter.serviceIds || '[]');

    // 1. Mark previous active token at this counter as completed
    if (counter.currentTokenId) {
      const now = new Date().toISOString();
      db.prepare(`
        UPDATE tokens 
        SET status = 'completed', completedAt = ?
        WHERE id = ? AND (status = 'serving' OR status = 'called')
      `).run(now, counter.currentTokenId);
    }

    // 2. Find next waiting token matching this counter's assigned services
    // Sort by priority first, then oldest createdAt
    const placeholders = serviceIds.map(() => '?').join(',');
    const query = `
      SELECT * FROM tokens 
      WHERE status = 'waiting' AND serviceId IN (${placeholders})
      ORDER BY isPriority DESC, createdAt ASC
      LIMIT 1
    `;
    const nextToken = db.prepare(query).all(...serviceIds)[0];

    if (!nextToken) {
      // No more tokens waiting
      db.prepare('UPDATE counters SET currentTokenId = NULL WHERE id = ?').run(counterId);
      return res.json({
        message: `No more tokens waiting in queue for ${counter.name}.`,
        token: null,
        counter: { ...counter, currentTokenId: null }
      });
    }

    // 3. Mark token as called / serving
    const callTime = new Date().toISOString();
    db.prepare(`
      UPDATE tokens 
      SET status = 'serving', counterId = ?, calledAt = ?, calledCount = calledCount + 1
      WHERE id = ?
    `).run(counterId, callTime, nextToken.id);

    // 4. Update counter state and totalServedToday
    db.prepare(`
      UPDATE counters 
      SET currentTokenId = ?, totalServedToday = totalServedToday + 1
      WHERE id = ?
    `).run(nextToken.id, counterId);

    const service = CAMPUS_SERVICES.find(s => s.id === nextToken.serviceId) || { name: 'Campus Desk' };

    // 5. CRITICAL: SEND EMAIL 3 IMMEDIATELY TO THE STUDENT!
    if (nextToken.studentEmail) {
      sendTokenCalledEmail({
        studentName: nextToken.studentName,
        studentEmail: nextToken.studentEmail,
        tokenId: nextToken.id,
        counterName: counter.name,
        counterLabel: counter.label,
        departmentName: service.name,
        timestamp: callTime
      });
    }

    // 6. Check if 2 tokens remain ahead for any upcoming student and alert them (Email 3B)
    const upcomingWaiting = db.prepare(`
      SELECT * FROM tokens 
      WHERE status = 'waiting' AND serviceId = ?
      ORDER BY isPriority DESC, createdAt ASC
      LIMIT 3
    `).all(nextToken.serviceId);

    if (upcomingWaiting.length >= 2) {
      const secondInLine = upcomingWaiting[1]; // 2 ahead
      if (secondInLine && secondInLine.studentEmail) {
        sendTurnApproachingEmail({
          studentName: secondInLine.studentName,
          studentEmail: secondInLine.studentEmail,
          tokenId: secondInLine.id,
          departmentName: service.name,
          tokensAhead: 2,
          estMinutes: Math.round(service.avgServiceTimeMinutes * 1.5)
        });
      }
    }

    logAudit({
      action: 'TOKEN_CALLED',
      category: 'Counter Operation',
      actorEmail: req.body.staffEmail || 'staff@jgec.ac.in',
      actorName: staffName || counter.staffName || 'Counter Operator',
      actorRole: 'staff',
      details: `Called Token ${nextToken.id} to ${counter.name} (${counter.label}). Dispatched instant 'Token Called' notification email to ${nextToken.studentEmail || 'Walk-in'}.`,
      ip: req.ip
    });

    const updatedToken = db.prepare('SELECT * FROM tokens WHERE id = ?').get(nextToken.id);
    const updatedCounter = db.prepare('SELECT * FROM counters WHERE id = ?').get(counterId);

    res.json({
      message: `Token ${nextToken.id} called to ${counter.name}! Student email dispatched.`,
      token: updatedToken,
      counter: {
        ...updatedCounter,
        serviceIds: JSON.parse(updatedCounter.serviceIds || '[]')
      }
    });
  } catch (err) {
    console.error('Call next error:', err);
    res.status(500).json({ error: 'Failed to call token: ' + err.message });
  }
});

// Recall Token
app.post('/api/queue/recall', async (req, res) => {
  const { tokenId } = req.body;
  const token = db.prepare('SELECT * FROM tokens WHERE id = ?').get(tokenId);
  if (!token) {
    return res.status(404).json({ error: 'Token not found.' });
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE tokens SET calledCount = calledCount + 1, calledAt = ? WHERE id = ?').run(now, tokenId);

  const counter = db.prepare('SELECT * FROM counters WHERE id = ?').get(token.counterId);
  const service = CAMPUS_SERVICES.find(s => s.id === token.serviceId) || { name: 'Campus Desk' };

  if (token.studentEmail) {
    sendTokenCalledEmail({
      studentName: token.studentName,
      studentEmail: token.studentEmail,
      tokenId: token.id,
      counterName: counter ? counter.name : 'Counter Desk',
      counterLabel: counter ? counter.label : 'Active Desk',
      departmentName: service.name,
      timestamp: now
    });
  }

  res.json({ message: `Token ${tokenId} recalled successfully.` });
});

// Complete Current Token
app.post('/api/queue/complete', (req, res) => {
  const { counterId, tokenId } = req.body;
  const now = new Date().toISOString();

  if (tokenId) {
    db.prepare("UPDATE tokens SET status = 'completed', completedAt = ? WHERE id = ?").run(now, tokenId);
  }
  if (counterId) {
    db.prepare('UPDATE counters SET currentTokenId = NULL WHERE id = ?').run(counterId);
  }

  res.json({ message: 'Service marked as completed.' });
});

// Skip / No-show Token
app.post('/api/queue/skip', (req, res) => {
  const { counterId, tokenId } = req.body;
  const now = new Date().toISOString();

  if (tokenId) {
    db.prepare("UPDATE tokens SET status = 'skipped', completedAt = ? WHERE id = ?").run(now, tokenId);
  }
  if (counterId) {
    db.prepare('UPDATE counters SET currentTokenId = NULL WHERE id = ?').run(counterId);
  }

  res.json({ message: 'Token marked as skipped/no-show.' });
});

// Cancel Token (Student)
app.post('/api/queue/cancel', async (req, res) => {
  const { tokenId } = req.body;
  const token = db.prepare('SELECT * FROM tokens WHERE id = ?').get(tokenId);
  if (!token) {
    return res.status(404).json({ error: 'Token not found.' });
  }

  const now = new Date().toISOString();
  db.prepare("UPDATE tokens SET status = 'cancelled', completedAt = ? WHERE id = ?").run(now, tokenId);

  const service = CAMPUS_SERVICES.find(s => s.id === token.serviceId) || { name: 'Campus Desk' };

  if (token.studentEmail) {
    sendTokenCancelledEmail({
      studentName: token.studentName,
      studentEmail: token.studentEmail,
      tokenId: token.id,
      departmentName: service.name
    });
  }

  res.json({ message: `Token ${tokenId} cancelled successfully.` });
});

// Reset Demo Queue
app.post('/api/queue/reset-demo', (req, res) => {
  db.prepare('DELETE FROM tokens').run();
  db.prepare('DELETE FROM email_logs').run();

  // Re-seed demo tokens
  const now = Date.now();
  const demoTokens = [
    { id: 'A-039', studentName: 'Rohan Sharma', studentEmail: 'rohan.demo@jgec.ac.in', phone: '+91-98****1021', serviceId: 'ADM', counterId: 'C1', isPriority: 0, status: 'serving', calledCount: 1, createdAt: new Date(now - 15 * 60000).toISOString(), calledAt: new Date(now - 4 * 60000).toISOString(), estimatedWaitMinutes: 0 },
    { id: 'M-018', studentName: 'Debarati Ghosh', studentEmail: 'debarati.demo@jgec.ac.in', phone: '+91-98****4492', serviceId: 'MED', counterId: 'C2', isPriority: 0, status: 'serving', calledCount: 1, createdAt: new Date(now - 12 * 60000).toISOString(), calledAt: new Date(now - 2 * 60000).toISOString(), estimatedWaitMinutes: 0 },
    { id: 'L-045', studentName: 'Subhajit Pal', studentEmail: 'subhajit.demo@jgec.ac.in', phone: '+91-98****8811', serviceId: 'LIB', counterId: 'C3', isPriority: 0, status: 'serving', calledCount: 1, createdAt: new Date(now - 10 * 60000).toISOString(), calledAt: new Date(now - 1 * 60000).toISOString(), estimatedWaitMinutes: 0 },
    { id: 'A-040', studentName: 'B. Sen (Faculty / Senior)', studentEmail: 'bsen.demo@jgec.ac.in', phone: '+91-98****0034', serviceId: 'ADM', counterId: 'C4', isPriority: 1, priorityReason: 'Senior Faculty Clearance', status: 'serving', calledCount: 1, createdAt: new Date(now - 8 * 60000).toISOString(), calledAt: new Date(now - 1 * 60000).toISOString(), estimatedWaitMinutes: 0 },
    { id: 'A-041', studentName: 'Rahul Roy', studentEmail: 'rahul.demo@jgec.ac.in', phone: '+91-98****3319', serviceId: 'ADM', counterId: null, isPriority: 0, status: 'waiting', calledCount: 0, createdAt: new Date(now - 6 * 60000).toISOString(), calledAt: null, estimatedWaitMinutes: 3 },
    { id: 'A-042', studentName: 'Joydeep Roy', studentEmail: 'student@jgec.ac.in', phone: '+91-98****5520', serviceId: 'ADM', counterId: null, isPriority: 0, status: 'waiting', calledCount: 0, createdAt: new Date(now - 4 * 60000).toISOString(), calledAt: null, estimatedWaitMinutes: 6 },
    { id: 'M-019', studentName: 'Ananya Das', studentEmail: 'ananya.demo@jgec.ac.in', phone: '+91-98****9012', serviceId: 'MED', counterId: null, isPriority: 0, status: 'waiting', calledCount: 0, createdAt: new Date(now - 3 * 60000).toISOString(), calledAt: null, estimatedWaitMinutes: 4 },
    { id: 'F-012', studentName: 'Priya Mukherjee', studentEmail: 'priya.demo@jgec.ac.in', phone: '+91-98****6110', serviceId: 'ACC', counterId: null, isPriority: 0, status: 'waiting', calledCount: 0, createdAt: new Date(now - 2 * 60000).toISOString(), calledAt: null, estimatedWaitMinutes: 5 }
  ];

  const insertToken = db.prepare(`
    INSERT INTO tokens (id, studentName, studentEmail, phone, serviceId, counterId, isPriority, priorityReason, status, calledCount, createdAt, calledAt, completedAt, estimatedWaitMinutes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const t of demoTokens) {
    insertToken.run(t.id, t.studentName, t.studentEmail, t.phone, t.serviceId, t.counterId, t.isPriority, t.priorityReason || null, t.status, t.calledCount, t.createdAt, t.calledAt || null, null, t.estimatedWaitMinutes);
  }

  db.prepare('UPDATE counters SET currentTokenId = "A-039" WHERE id = "C1"').run();
  db.prepare('UPDATE counters SET currentTokenId = "M-018" WHERE id = "C2"').run();
  db.prepare('UPDATE counters SET currentTokenId = "L-045" WHERE id = "C3"').run();
  db.prepare('UPDATE counters SET currentTokenId = "A-040" WHERE id = "C4"').run();

  res.json({ message: 'Queue reset to initial demo state.' });
});

// =============================================================================
// AUDIT & EMAIL LOGS
// =============================================================================

app.get('/api/logs/email', (req, res) => {
  const logs = db.prepare('SELECT * FROM email_logs ORDER BY timestamp DESC LIMIT 100').all();
  res.json({ emailLogs: logs });
});

app.get('/api/logs/audit', (req, res) => {
  const logs = db.prepare('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 200').all();
  res.json({ auditLogs: logs });
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`================================================================`);
  console.log(`🚀 QUEUENX Server running on http://localhost:${PORT}`);
  console.log(`📚 Database: SQLite WAL mode at data/queuenx.db`);
  console.log(`📧 SMTP Status: ${isSmtpConfigured() ? 'CONFIGURED (Real Email Dispatch Ready)' : 'UNCONFIGURED (Check .env to enable real email delivery)'}`);
  console.log(`📐 Queue Model: Erlang-C M/M/c Multi-server Waiting Time Engine`);
  console.log(`================================================================`);
});
