import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure data directory exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'queuenx.db');
const db = new Database(dbPath);

// Enable WAL mode for high concurrent read/write throughput
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('student', 'staff', 'admin')),
    department TEXT,
    requestedCounter TEXT,
    assignedCounter TEXT,
    status TEXT NOT NULL CHECK(status IN ('active', 'pending_approval', 'rejected', 'suspended')),
    isEmailVerified INTEGER DEFAULT 0,
    verificationToken TEXT,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tokens (
    id TEXT PRIMARY KEY,
    studentName TEXT NOT NULL,
    studentEmail TEXT,
    phone TEXT,
    serviceId TEXT NOT NULL,
    counterId TEXT,
    isPriority INTEGER DEFAULT 0,
    priorityReason TEXT,
    status TEXT NOT NULL CHECK(status IN ('waiting', 'called', 'serving', 'completed', 'skipped', 'cancelled')),
    calledCount INTEGER DEFAULT 0,
    createdAt TEXT NOT NULL,
    calledAt TEXT,
    completedAt TEXT,
    estimatedWaitMinutes INTEGER DEFAULT 5
  );

  CREATE TABLE IF NOT EXISTS counters (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    label TEXT,
    staffId TEXT,
    staffName TEXT,
    serviceIds TEXT NOT NULL, -- JSON array string
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'paused', 'closed')),
    currentTokenId TEXT,
    totalServedToday INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS email_logs (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    recipientEmail TEXT NOT NULL,
    recipientName TEXT,
    subject TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('SENT', 'FAILED', 'SIMULATED_NO_CREDENTIALS')),
    error TEXT,
    timestamp TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    timestamp TEXT NOT NULL,
    action TEXT NOT NULL,
    category TEXT NOT NULL,
    actorEmail TEXT,
    actorName TEXT,
    actorRole TEXT,
    details TEXT NOT NULL,
    ip TEXT
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

// Bootstrap initial seed data
export function bootstrapDatabase() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@ju.com').toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin12345';
  const adminName = process.env.ADMIN_NAME || 'Campus Chief Administrator';

  // 1. Seed Bootstrap Admin securely with bcrypt
  const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
  if (!existingAdmin) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(adminPassword, salt);
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO users (id, name, email, phone, password, role, department, requestedCounter, assignedCounter, status, isEmailVerified, verificationToken, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'USR-ADMIN-01',
      adminName,
      adminEmail,
      '+91-9832011001',
      hash,
      'admin',
      process.env.ADMIN_DEPARTMENT || 'Central Campus Administration',
      'All Counters',
      'ALL',
      'active',
      1,
      null,
      now,
      now
    );
    console.log(`[QUEUENX DB] Bootstrap Administrator created securely (${adminEmail}).`);
  }

  // 2. Seed Demo Staff (Approved & Active)
  const staffEmail = 'staff@jgec.ac.in';
  const existingStaff = db.prepare('SELECT id FROM users WHERE email = ?').get(staffEmail);
  if (!existingStaff) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync('staff12345', salt);
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO users (id, name, email, phone, password, role, department, requestedCounter, assignedCounter, status, isEmailVerified, verificationToken, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'USR-STAFF-01',
      'Dr. P. Sen (Admission Officer)',
      staffEmail,
      '+91-9832045002',
      hash,
      'staff',
      'Academic Section',
      'C1',
      'C1',
      'active',
      1,
      null,
      now,
      now
    );
  }

  // 3. Seed Demo Pending Staff (To test Approval Workflow)
  const pendingStaffEmail = 'subrata.staff@jgec.ac.in';
  const existingPending = db.prepare('SELECT id FROM users WHERE email = ?').get(pendingStaffEmail);
  if (!existingPending) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync('staff12345', salt);
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO users (id, name, email, phone, password, role, department, requestedCounter, assignedCounter, status, isEmailVerified, verificationToken, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'USR-STAFF-PENDING-01',
      'Prof. Subrata Das',
      pendingStaffEmail,
      '+91-9434055219',
      hash,
      'staff',
      'Finance & Accounts Section',
      'C3',
      null,
      'pending_approval',
      1,
      null,
      now,
      now
    );
  }

  // 4. Seed Demo Student
  const studentEmail = 'student@jgec.ac.in';
  const existingStudent = db.prepare('SELECT id FROM users WHERE email = ?').get(studentEmail);
  if (!existingStudent) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync('student12345', salt);
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO users (id, name, email, phone, password, role, department, requestedCounter, assignedCounter, status, isEmailVerified, verificationToken, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'USR-STUDENT-01',
      'Joydeep Roy',
      studentEmail,
      '+91-9876543210',
      hash,
      'student',
      'Computer Science & Engineering',
      null,
      null,
      'active',
      1,
      null,
      now,
      now
    );
  }

  // 5. Seed Default Counters
  const counterCount = db.prepare('SELECT count(*) as count FROM counters').get().count;
  if (counterCount === 0) {
    const counters = [
      { id: 'C1', name: 'Counter 1', label: 'Academic & Admissions', staffId: 'USR-STAFF-01', staffName: 'Dr. P. Sen (Admission Officer)', serviceIds: JSON.stringify(['ADM', 'ACC']), currentTokenId: 'A-039', totalServedToday: 38 },
      { id: 'C2', name: 'Counter 2', label: 'Medical & Health Clinic', staffId: null, staffName: 'Dr. P. Roy (MO)', serviceIds: JSON.stringify(['MED']), currentTokenId: 'M-018', totalServedToday: 24 },
      { id: 'C3', name: 'Counter 3', label: 'Library & Student Services', staffId: null, staffName: 'Mr. A. Sengupta', serviceIds: JSON.stringify(['LIB', 'CAN']), currentTokenId: 'L-045', totalServedToday: 52 },
      { id: 'C4', name: 'Counter 4', label: 'Priority Lane & IT Desk', staffId: null, staffName: 'Ms. T. Banerjee', serviceIds: JSON.stringify(['IT', 'ADM', 'MED', 'ACC', 'LIB', 'CAN']), currentTokenId: 'A-040', totalServedToday: 31 }
    ];

    const insertCounter = db.prepare(`
      INSERT INTO counters (id, name, label, staffId, staffName, serviceIds, status, currentTokenId, totalServedToday)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const c of counters) {
      insertCounter.run(c.id, c.name, c.label, c.staffId, c.staffName, c.serviceIds, 'active', c.currentTokenId, c.totalServedToday);
    }
  }

  // 6. Seed Demo Tokens matching PDF / Hackathon scenario (Slide 3 & 7: Token A-042, Joydeep Roy)
  const tokenCount = db.prepare('SELECT count(*) as count FROM tokens').get().count;
  if (tokenCount === 0) {
    const now = Date.now();
    const demoTokens = [
      { id: 'A-039', studentName: 'Rohan Sharma', studentEmail: 'rohan.demo@jgec.ac.in', phone: '+91-98****1021', serviceId: 'ADM', counterId: 'C1', isPriority: 0, status: 'serving', calledCount: 1, createdAt: new Date(now - 15 * 60000).toISOString(), calledAt: new Date(now - 4 * 60000).toISOString(), estimatedWaitMinutes: 0 },
      { id: 'M-018', studentName: 'Debarati Ghosh', studentEmail: 'debarati.demo@jgec.ac.in', phone: '+91-98****4492', serviceId: 'MED', counterId: 'C2', isPriority: 0, status: 'serving', calledCount: 1, createdAt: new Date(now - 12 * 60000).toISOString(), calledAt: new Date(now - 2 * 60000).toISOString(), estimatedWaitMinutes: 0 },
      { id: 'L-045', studentName: 'Subhajit Pal', studentEmail: 'subhajit.demo@jgec.ac.in', phone: '+91-98****8811', serviceId: 'LIB', counterId: 'C3', isPriority: 0, status: 'serving', calledCount: 1, createdAt: new Date(now - 10 * 60000).toISOString(), calledAt: new Date(now - 1 * 60000).toISOString(), estimatedWaitMinutes: 0 },
      { id: 'A-040', studentName: 'B. Sen (Faculty / Senior)', studentEmail: 'bsen.demo@jgec.ac.in', phone: '+91-98****0034', serviceId: 'ADM', counterId: 'C4', isPriority: 1, priorityReason: 'Senior Faculty Clearance', status: 'serving', calledCount: 1, createdAt: new Date(now - 8 * 60000).toISOString(), calledAt: new Date(now - 1 * 60000).toISOString(), estimatedWaitMinutes: 0 },
      { id: 'A-041', studentName: 'Rahul Roy', studentEmail: 'rahul.demo@jgec.ac.in', phone: '+91-98****3319', serviceId: 'ADM', counterId: null, isPriority: 0, status: 'waiting', calledCount: 0, createdAt: new Date(now - 6 * 60000).toISOString(), calledAt: null, estimatedWaitMinutes: 3 },
      { id: 'A-042', studentName: 'Joydeep Roy', studentEmail: studentEmail, phone: '+91-98****5520', serviceId: 'ADM', counterId: null, isPriority: 0, status: 'waiting', calledCount: 0, createdAt: new Date(now - 4 * 60000).toISOString(), calledAt: null, estimatedWaitMinutes: 6 },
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
  }

  // 7. Seed Initial Audit Logs
  const auditCount = db.prepare('SELECT count(*) as count FROM audit_logs').get().count;
  if (auditCount === 0) {
    const initialLogs = [
      { id: 'LOG-001', timestamp: new Date(Date.now() - 60 * 60000).toISOString(), action: 'SYSTEM_BOOT', category: 'System', actorEmail: adminEmail, actorName: adminName, actorRole: 'admin', details: 'QUEUENX Smart Queue Engine initialized with Erlang-C Queueing Model and SQLite WAL persistence.', ip: '127.0.0.1' },
      { id: 'LOG-002', timestamp: new Date(Date.now() - 50 * 60000).toISOString(), action: 'STAFF_REGISTERED', category: 'Staff Registration', actorEmail: pendingStaffEmail, actorName: 'Prof. Subrata Das', actorRole: 'staff', details: 'Staff application submitted for Finance & Accounts Section. Status: PENDING_APPROVAL.', ip: '192.168.1.45' },
      { id: 'LOG-003', timestamp: new Date(Date.now() - 30 * 60000).toISOString(), action: 'TOKEN_ISSUED', category: 'Queue Lifecycle', actorEmail: studentEmail, actorName: 'Joydeep Roy', actorRole: 'student', details: 'Issued Virtual Token A-042 for Admission Office (Position 3rd, Erlang-C Wait ≈ 6 min).', ip: '192.168.1.104' }
    ];

    const insertLog = db.prepare(`
      INSERT INTO audit_logs (id, timestamp, action, category, actorEmail, actorName, actorRole, details, ip)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const l of initialLogs) {
      insertLog.run(l.id, l.timestamp, l.action, l.category, l.actorEmail, l.actorName, l.actorRole, l.details, l.ip);
    }
  }
}

bootstrapDatabase();

export default db;
