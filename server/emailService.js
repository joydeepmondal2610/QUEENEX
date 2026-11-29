import nodemailer from 'nodemailer';
import db from './db.js';

// Deduplication cache: key -> timestamp
const deduplicationCache = new Map();

/**
 * Check if SMTP is configured with required environment variables
 */
export function isSmtpConfigured() {
  const host = process.env.SMTP_HOST;
  const username = process.env.SMTP_USERNAME;
  const password = process.env.SMTP_PASSWORD;
  return Boolean(host && username && password && username.trim() !== '' && password.trim() !== '');
}

/**
 * Get current SMTP configuration status (safe for admin inspection without leaking passwords)
 */
export function getSmtpStatus() {
  const configured = isSmtpConfigured();
  return {
    isConfigured: configured,
    host: process.env.SMTP_HOST || 'Not Configured',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    usernameMasked: process.env.SMTP_USERNAME ? maskEmail(process.env.SMTP_USERNAME) : 'None',
    fromEmail: process.env.SMTP_FROM_EMAIL || process.env.SMTP_USERNAME || 'noreply@queuenx.jgec.ac.in',
    fromName: process.env.SMTP_FROM_NAME || 'QUEUENX - JGEC Smart Queue',
    backend: process.env.EMAIL_BACKEND_CONFIGURATION || 'nodemailer_smtp'
  };
}

function maskEmail(email) {
  if (!email || !email.includes('@')) return 'configured';
  const [user, domain] = email.split('@');
  if (user.length <= 2) return `**@${domain}`;
  return `${user.substring(0, 2)}****@${domain}`;
}

/**
 * Create Nodemailer transporter dynamically
 */
function createTransporter() {
  if (!isSmtpConfigured()) {
    return null;
  }

  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: port,
    secure: secure, // true for 465, false for 587 / other
    auth: {
      user: process.env.SMTP_USERNAME,
      pass: process.env.SMTP_PASSWORD
    },
    tls: {
      rejectUnauthorized: false // avoids certificate rejection in corporate or university proxy networks
    }
  });
}

/**
 * Professional HTML Email Wrapper with JGEC Branding
 */
function renderEmailTemplate({ title, subtitle, mainBadge, contentHtml, actionButton }) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 20px; color: #1E293B; }
    .container { max-width: 580px; margin: 0 auto; background: #FFFFFF; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #E2E8F0; }
    .header { background: linear-gradient(135deg, #7E004B 0%, #9B175B 100%); color: #FFFFFF; padding: 24px; text-align: center; }
    .header h1 { margin: 0 0 6px 0; font-size: 22px; font-weight: 700; letter-spacing: 0.5px; }
    .header p { margin: 0; font-size: 13px; opacity: 0.9; }
    .body-content { padding: 28px 24px; }
    .badge-card { background: #FDF2F8; border: 2px dashed #9B175B; border-radius: 10px; padding: 18px; text-align: center; margin: 20px 0; }
    .badge-token { font-size: 36px; font-weight: 800; color: #7E004B; letter-spacing: 2px; line-height: 1.1; margin: 6px 0; }
    .badge-label { font-size: 11px; text-transform: uppercase; font-weight: 700; color: #9B175B; letter-spacing: 1px; }
    .details-table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px; }
    .details-table td { padding: 10px 12px; border-bottom: 1px solid #F1F5F9; }
    .details-table td.label { font-weight: 600; color: #64748B; width: 40%; }
    .details-table td.value { font-weight: 600; color: #0F172A; }
    .button-container { text-align: center; margin: 28px 0 10px 0; }
    .action-button { display: inline-block; background: #7E004B; color: #FFFFFF !important; font-size: 14px; font-weight: 600; text-decoration: none; padding: 12px 28px; border-radius: 8px; box-shadow: 0 2px 6px rgba(126, 0, 75, 0.3); }
    .footer { background: #F8FAFC; border-top: 1px solid #E2E8F0; padding: 18px 24px; text-align: center; font-size: 12px; color: #94A3B8; }
    .footer p { margin: 4px 0; }
    .urgent-box { background: #FEF2F2; border-left: 4px solid #DC2626; padding: 14px; border-radius: 6px; margin: 18px 0; font-size: 14px; color: #991B1B; font-weight: 500; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>QUEUENX</h1>
      <p>JGEC Smart Queue Management System • Jalpaiguri Govt. Engg. College</p>
    </div>
    <div class="body-content">
      <h2 style="margin-top:0; color:#0F172A; font-size: 20px;">${title}</h2>
      ${subtitle ? `<p style="color:#64748B; font-size: 14px; line-height: 1.5; margin-top:-6px;">${subtitle}</p>` : ''}
      
      ${mainBadge ? `
        <div class="badge-card">
          <div class="badge-label">${mainBadge.label || 'Your Token Number'}</div>
          <div class="badge-token">${mainBadge.value}</div>
          ${mainBadge.extra ? `<div style="font-size:12px; color:#64748B; margin-top:4px;">${mainBadge.extra}</div>` : ''}
        </div>
      ` : ''}

      ${contentHtml}

      ${actionButton ? `
        <div class="button-container">
          <a href="${actionButton.url}" class="action-button">${actionButton.text}</a>
        </div>
      ` : ''}
    </div>
    <div class="footer">
      <p><strong>JGEC Smart Campus & Digital Services</strong></p>
      <p>Jalpaiguri Government Engineering College (Autonomous Institution, Govt. of West Bengal)</p>
      <p style="font-size: 11px; margin-top: 8px;">This is an automated notification from QUEUENX. Please do not reply directly to this email.</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Central Send Email Function with Logging, Deduplication and Error Handling
 */
async function sendEmail({ type, recipientEmail, recipientName, subject, htmlContent, plainText, dedupKey = null }) {
  const logId = 'EML-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  const now = new Date().toISOString();

  // Deduplication check (prevent spam within 20 seconds)
  if (dedupKey) {
    const lastSent = deduplicationCache.get(dedupKey);
    if (lastSent && Date.now() - lastSent < 20000) {
      console.log(`[QUEUENX EMAIL] Skipping duplicate email for key: ${dedupKey}`);
      return { success: true, duplicateSkipped: true };
    }
    deduplicationCache.set(dedupKey, Date.now());
  }

  // Validate email address format
  if (!recipientEmail || !recipientEmail.includes('@')) {
    const err = 'Invalid recipient email address.';
    db.prepare(`
      INSERT INTO email_logs (id, type, recipientEmail, recipientName, subject, status, error, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(logId, type, recipientEmail || 'unknown', recipientName || '', subject, 'FAILED', err, now);
    return { success: false, error: err };
  }

  // If SMTP is NOT configured, record as SIMULATED_NO_CREDENTIALS so admin can inspect
  if (!isSmtpConfigured()) {
    const warning = 'SMTP credentials not configured in .env. Real email delivery skipped.';
    console.warn(`[QUEUENX EMAIL] ${warning} To: ${recipientEmail} | Subject: ${subject}`);
    
    db.prepare(`
      INSERT INTO email_logs (id, type, recipientEmail, recipientName, subject, status, error, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(logId, type, recipientEmail, recipientName || '', subject, 'SIMULATED_NO_CREDENTIALS', warning, now);

    return {
      success: false,
      notConfigured: true,
      message: warning,
      logId
    };
  }

  // Real SMTP Dispatch with Retry
  const transporter = createTransporter();
  const fromName = process.env.SMTP_FROM_NAME || 'QUEUENX - JGEC Smart Queue';
  const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USERNAME;

  const mailOptions = {
    from: `"${fromName}" <${fromEmail}>`,
    to: recipientEmail,
    subject: subject,
    text: plainText || subject,
    html: htmlContent
  };

  let attempt = 0;
  const maxAttempts = 2;

  while (attempt < maxAttempts) {
    attempt++;
    try {
      const info = await transporter.sendMail(mailOptions);
      console.log(`[QUEUENX EMAIL SENT] Type: ${type} | To: ${recipientEmail} | MessageId: ${info.messageId}`);

      db.prepare(`
        INSERT INTO email_logs (id, type, recipientEmail, recipientName, subject, status, error, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(logId, type, recipientEmail, recipientName || '', subject, 'SENT', null, now);

      return { success: true, messageId: info.messageId, logId };
    } catch (err) {
      console.error(`[QUEUENX EMAIL ERROR] Attempt ${attempt} failed:`, err.message);
      if (attempt >= maxAttempts) {
        db.prepare(`
          INSERT INTO email_logs (id, type, recipientEmail, recipientName, subject, status, error, timestamp)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(logId, type, recipientEmail, recipientName || '', subject, 'FAILED', err.message, now);

        return { success: false, error: err.message, logId };
      }
      // Wait 1 second before retry
      await new Promise(r => setTimeout(r, 1000));
    }
  }
}

// =============================================================================
// ESPECIFIC REQUIRED EMAIL HANDLERS (Emails 1 to 7)
// =============================================================================

/**
 * EMAIL 1: Student Registration & Welcome / Verification
 */
export async function sendUserRegistrationEmail({ name, email, verificationLink }) {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const accessUrl = verificationLink || `${clientUrl}`;

  const html = renderEmailTemplate({
    title: `Welcome to QUEUENX, ${name}!`,
    subtitle: 'Your student account has been registered successfully on the JGEC Smart Queue System.',
    contentHtml: `
      <p>Hello <strong>${name}</strong>,</p>
      <p>Welcome to the Jalpaiguri Government Engineering College Smart Queue Ecosystem. With QUEUENX, you can issue campus tokens from your mobile phone, monitor live wait times powered by the <strong>Erlang-C Queueing Model</strong>, and receive instant alerts when your turn is called.</p>
      
      <table class="details-table">
        <tr><td class="label">Full Name</td><td class="value">${name}</td></tr>
        <tr><td class="label">Registered Email</td><td class="value">${email}</td></tr>
        <tr><td class="label">System Role</td><td class="value">Student / Campus Member</td></tr>
        <tr><td class="label">Registration Status</td><td class="value" style="color:#059669;">Verified & Active</td></tr>
      </table>

      <p style="font-size: 14px; color: #475569;">Click the button below to sign in and generate queue tokens for admission, health clinic, library, and fee clearance counters.</p>
    `,
    actionButton: {
      text: 'Access Student Portal →',
      url: accessUrl
    }
  });

  return sendEmail({
    type: 'USER_REGISTRATION',
    recipientEmail: email,
    recipientName: name,
    subject: 'Welcome to QUEUENX – Registration Confirmation',
    htmlContent: html,
    plainText: `Welcome to QUEUENX, ${name}! Your student registration is complete. Access the portal at ${accessUrl}`,
    dedupKey: `reg_${email}`
  });
}

/**
 * EMAIL 2: Token Generation
 */
export async function sendTokenGeneratedEmail({ studentName, studentEmail, tokenId, departmentName, counterLabel, position, waitMinutes, createdAt }) {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const formattedDate = new Date(createdAt || Date.now()).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  const html = renderEmailTemplate({
    title: 'Your Queue Token Has Been Issued!',
    subtitle: 'Keep this email handy. You will receive an instant alert when your token is called.',
    mainBadge: {
      label: 'Virtual Campus Token',
      value: tokenId,
      extra: `Position in Queue: ${position}${getOrdinal(position)} in line`
    },
    contentHtml: `
      <table class="details-table">
        <tr><td class="label">Student Name</td><td class="value">${studentName}</td></tr>
        <tr><td class="label">Department / Service</td><td class="value">${departmentName}</td></tr>
        <tr><td class="label">Assigned Desk / Lane</td><td class="value">${counterLabel || 'Assigned automatically upon call'}</td></tr>
        <tr><td class="label">Current Position</td><td class="value" style="color:#7E004B; font-weight:700;">#${position} (${Math.max(0, position - 1)} people ahead)</td></tr>
        <tr><td class="label">Est. Waiting Time</td><td class="value" style="color:#D97706; font-weight:700;">≈ ${waitMinutes} minutes (Erlang-C Prediction)</td></tr>
        <tr><td class="label">Issued Timestamp</td><td class="value">${formattedDate} IST</td></tr>
      </table>

      <div style="background:#F0F9FF; border-left:4px solid #0284C7; padding:12px; border-radius:6px; font-size:13px; color:#0369A1; margin:16px 0;">
        💡 <strong>Live Mobile Sync:</strong> You do not need to stand in physical lines. Watch the live display board on your mobile PWA. We will notify you again when your turn approaches!
      </div>
    `,
    actionButton: {
      text: 'View Live Queue Status →',
      url: `${clientUrl}`
    }
  });

  return sendEmail({
    type: 'TOKEN_GENERATION',
    recipientEmail: studentEmail,
    recipientName: studentName,
    subject: `[QUEUENX] Token Issued: ${tokenId} (${departmentName})`,
    htmlContent: html,
    plainText: `Token ${tokenId} issued for ${studentName}. Department: ${departmentName}. Position: ${position}. Est Wait: ${waitMinutes} min.`,
    dedupKey: `token_gen_${tokenId}`
  });
}

/**
 * EMAIL 3: Token Called (CRITICAL FEATURE)
 * Immediately dispatched when counter staff clicks "Call Next"
 */
export async function sendTokenCalledEmail({ studentName, studentEmail, tokenId, counterName, counterLabel, departmentName, timestamp }) {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const formattedTime = new Date(timestamp || Date.now()).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const html = renderEmailTemplate({
    title: 'YOUR TOKEN HAS BEEN CALLED!',
    subtitle: 'Please proceed immediately to your assigned counter desk.',
    mainBadge: {
      label: 'NOW SERVING',
      value: tokenId,
      extra: `Proceed to ${counterName}`
    },
    contentHtml: `
      <div class="urgent-box">
        🚨 <strong>Attention ${studentName}:</strong> Your token <strong>${tokenId}</strong> is active right now. Please proceed directly to <strong>${counterName} (${counterLabel})</strong> for your service.
      </div>

      <table class="details-table">
        <tr><td class="label">Student Name</td><td class="value">${studentName}</td></tr>
        <tr><td class="label">Token Number</td><td class="value" style="color:#7E004B; font-weight:800; font-size:16px;">${tokenId}</td></tr>
        <tr><td class="label">Assigned Counter</td><td class="value" style="color:#059669; font-weight:800; font-size:16px;">${counterName} (${counterLabel})</td></tr>
        <tr><td class="label">Department / Section</td><td class="value">${departmentName}</td></tr>
        <tr><td class="label">Call Timestamp</td><td class="value">${formattedTime} IST</td></tr>
      </table>

      <p style="font-size:13px; color:#64748B;">
        <em>Note: If you do not arrive within 3 minutes, the desk officer may call the next student or place your token on temporary hold.</em>
      </p>
    `,
    actionButton: {
      text: 'Open Token Pass on Phone →',
      url: `${clientUrl}`
    }
  });

  return sendEmail({
    type: 'TOKEN_CALLED',
    recipientEmail: studentEmail,
    recipientName: studentName,
    subject: 'Your QUEUENX Token Has Been Called!',
    htmlContent: html,
    plainText: `URGENT: Your QUEUENX Token ${tokenId} has been called at ${counterName} (${counterLabel})! Please proceed immediately.`,
    dedupKey: `token_called_${tokenId}_${Date.now()}`
  });
}

/**
 * EMAIL 3B: Turn Approaching Alert (when 2 tokens remain ahead)
 */
export async function sendTurnApproachingEmail({ studentName, studentEmail, tokenId, departmentName, tokensAhead, estMinutes }) {
  const html = renderEmailTemplate({
    title: 'Your Turn Is Approaching!',
    subtitle: `Only ${tokensAhead} token${tokensAhead > 1 ? 's' : ''} ahead of you in line.`,
    mainBadge: {
      label: 'Token Preparing',
      value: tokenId,
      extra: `Estimated Wait: ≈ ${estMinutes} min`
    },
    contentHtml: `
      <p>Hello <strong>${studentName}</strong>,</p>
      <p>This is a quick heads-up: only <strong>${tokensAhead} student${tokensAhead > 1 ? 's are' : ' is'}</strong> currently ahead of you in the <strong>${departmentName}</strong> queue.</p>
      <p>Please make your way toward the counter lounge so you are ready when your number is called on the overhead display.</p>
    `
  });

  return sendEmail({
    type: 'TOKEN_APPROACHING',
    recipientEmail: studentEmail,
    recipientName: studentName,
    subject: `[QUEUENX Alert] Your Turn Is Near – Token ${tokenId}`,
    htmlContent: html,
    plainText: `Heads-up ${studentName}: Only ${tokensAhead} tokens remain ahead for token ${tokenId} (${departmentName}). Please get ready.`,
    dedupKey: `approaching_${tokenId}`
  });
}

/**
 * EMAIL 4: Counter Staff Registration Application Received
 */
export async function sendStaffApplicationReceivedEmail({ staffName, staffEmail, department, requestedCounter }) {
  const html = renderEmailTemplate({
    title: 'Staff Registration Received (Pending Approval)',
    subtitle: 'Your counter desk operator registration has been submitted to campus administration.',
    contentHtml: `
      <p>Dear <strong>${staffName}</strong>,</p>
      <p>Thank you for registering as a Counter Staff member for <strong>QUEUENX</strong> (JGEC Smart Queue System).</p>
      
      <table class="details-table">
        <tr><td class="label">Staff Name</td><td class="value">${staffName}</td></tr>
        <tr><td class="label">Official Email</td><td class="value">${staffEmail}</td></tr>
        <tr><td class="label">Department</td><td class="value">${department}</td></tr>
        <tr><td class="label">Requested Desk</td><td class="value">${requestedCounter || 'Pending Assignment'}</td></tr>
        <tr><td class="label">Account Status</td><td class="value" style="color:#D97706; font-weight:700;">PENDING ADMINISTRATOR APPROVAL</td></tr>
      </table>

      <div style="background:#FFFBEB; border-left:4px solid #D97706; padding:12px; border-radius:6px; font-size:13px; color:#92400E; margin:16px 0;">
        🔒 For security and compliance, desk operator dashboards require verification from the Campus Chief Administrator. You will receive an official approval email with your login instructions as soon as your access is granted.
      </div>
    `
  });

  return sendEmail({
    type: 'STAFF_REGISTRATION',
    recipientEmail: staffEmail,
    recipientName: staffName,
    subject: 'QUEUENX Staff Application Received – Awaiting Approval',
    htmlContent: html,
    plainText: `Dear ${staffName}, your staff registration for ${department} is awaiting administrator approval.`,
    dedupKey: `staff_reg_${staffEmail}`
  });
}

/**
 * EMAIL 4B: Administrator Notification of New Staff Registration
 */
export async function sendAdminNewStaffNotificationEmail({ adminEmail, staffName, staffEmail, department, requestedCounter }) {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  const html = renderEmailTemplate({
    title: 'New Staff Application Awaiting Approval',
    subtitle: 'A new counter desk operator has applied for system access.',
    contentHtml: `
      <p>Chief Administrator,</p>
      <p>A new staff registration has been submitted and is waiting for your review in the <strong>Staff Management</strong> panel:</p>
      
      <table class="details-table">
        <tr><td class="label">Staff Applicant</td><td class="value">${staffName}</td></tr>
        <tr><td class="label">Email Address</td><td class="value">${staffEmail}</td></tr>
        <tr><td class="label">Department</td><td class="value">${department}</td></tr>
        <tr><td class="label">Requested Desk</td><td class="value">${requestedCounter || 'Not specified'}</td></tr>
      </table>

      <p style="font-size:13px; color:#475569;">Please log in to the Head Admin Console to verify credentials, assign a counter desk, and activate this account.</p>
    `,
    actionButton: {
      text: 'Open Staff Management Panel →',
      url: `${clientUrl}`
    }
  });

  return sendEmail({
    type: 'STAFF_REGISTRATION',
    recipientEmail: adminEmail,
    recipientName: 'Head Administrator',
    subject: `[Action Required] New Staff Application: ${staffName} (${department})`,
    htmlContent: html,
    plainText: `New staff application from ${staffName} (${staffEmail}) for ${department}. Please review in the Staff Management console.`,
    dedupKey: `admin_notice_${staffEmail}`
  });
}

/**
 * EMAIL 5: Staff Approved Notification
 */
export async function sendStaffApprovedEmail({ staffName, staffEmail, assignedCounter, department }) {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  const html = renderEmailTemplate({
    title: 'Congratulations! Your Staff Account Is Approved',
    subtitle: 'You now have full access to the QUEUENX Counter Console.',
    contentHtml: `
      <p>Dear <strong>${staffName}</strong>,</p>
      <p>Your application to operate a service desk on the JGEC Smart Queue System has been officially <strong>APPROVED</strong> by the Campus Chief Administrator.</p>
      
      <table class="details-table">
        <tr><td class="label">Staff Name</td><td class="value">${staffName}</td></tr>
        <tr><td class="label">Assigned Desk</td><td class="value" style="color:#059669; font-weight:800; font-size:15px;">${assignedCounter || 'Counter Desk 1'}</td></tr>
        <tr><td class="label">Department</td><td class="value">${department}</td></tr>
        <tr><td class="label">Account Status</td><td class="value" style="color:#059669; font-weight:700;">ACTIVE / VERIFIED</td></tr>
      </table>

      <p style="font-size:14px; color:#475569;">You may now log in using your registered email and password to begin calling tokens, managing queues, and serving students.</p>
    `,
    actionButton: {
      text: 'Launch Counter Console →',
      url: `${clientUrl}`
    }
  });

  return sendEmail({
    type: 'STAFF_APPROVAL',
    recipientEmail: staffEmail,
    recipientName: staffName,
    subject: 'QUEUENX Staff Account Approved – Access Granted',
    htmlContent: html,
    plainText: `Dear ${staffName}, your staff account for ${assignedCounter} has been approved. You may now log in to the Counter Console.`,
    dedupKey: `staff_appr_${staffEmail}`
  });
}

/**
 * EMAIL 6: Staff Rejected Notification
 */
export async function sendStaffRejectedEmail({ staffName, staffEmail, department, reason }) {
  const html = renderEmailTemplate({
    title: 'Staff Application Status Update',
    subtitle: 'Important notice regarding your counter operator registration.',
    contentHtml: `
      <p>Dear <strong>${staffName}</strong>,</p>
      <p>Thank you for your interest in operating a counter desk on the QUEUENX platform. After administrative review, we regret to inform you that your application for the <strong>${department}</strong> desk could not be approved at this time.</p>
      
      <div style="background:#F1F5F9; border-left:4px solid #64748B; padding:12px; border-radius:6px; font-size:13px; color:#334155; margin:16px 0;">
        <strong>Reason for Decision:</strong><br>
        ${reason || 'Counter desk allocations for this section have reached maximum capacity or credentials require departmental endorsement.'}
      </div>

      <p style="font-size:13px; color:#64748B;">For inquiries or clearance, please contact the Central Academic Administration Office directly.</p>
    `
  });

  return sendEmail({
    type: 'STAFF_REJECTION',
    recipientEmail: staffEmail,
    recipientName: staffName,
    subject: 'QUEUENX Staff Application Decision',
    htmlContent: html,
    plainText: `Dear ${staffName}, your staff registration for ${department} could not be approved at this time.`,
    dedupKey: `staff_rej_${staffEmail}`
  });
}

/**
 * EMAIL 7: Token Cancellation
 */
export async function sendTokenCancelledEmail({ studentName, studentEmail, tokenId, departmentName }) {
  const html = renderEmailTemplate({
    title: 'Token Cancellation Notice',
    subtitle: `Token ${tokenId} has been cancelled successfully.`,
    contentHtml: `
      <p>Hello <strong>${studentName}</strong>,</p>
      <p>Your queue token <strong>${tokenId}</strong> for <strong>${departmentName}</strong> has been cancelled and removed from the active queue.</p>
      <p>If this was unintentional, you can easily issue a new token anytime from the student portal.</p>
    `
  });

  return sendEmail({
    type: 'TOKEN_CANCELLATION',
    recipientEmail: studentEmail,
    recipientName: studentName,
    subject: `[QUEUENX] Token Cancelled: ${tokenId}`,
    htmlContent: html,
    plainText: `Token ${tokenId} for ${studentName} (${departmentName}) has been cancelled.`,
    dedupKey: `token_canc_${tokenId}`
  });
}

/**
 * Test SMTP Delivery Function (for Admin Diagnostic Panel)
 */
export async function sendAdminTestEmail(targetEmail) {
  const html = renderEmailTemplate({
    title: 'QUEUENX SMTP Diagnostic Test',
    subtitle: 'Live SMTP email delivery verification test.',
    contentHtml: `
      <p>This is a live test email sent from the <strong>QUEUENX - JGEC Smart Queue Management System</strong> administrative diagnostic console.</p>
      
      <table class="details-table">
        <tr><td class="label">SMTP Host</td><td class="value">${process.env.SMTP_HOST || 'Not Configured'}</td></tr>
        <tr><td class="label">SMTP Port</td><td class="value">${process.env.SMTP_PORT || '587'}</td></tr>
        <tr><td class="label">Sender Identity</td><td class="value">${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USERNAME}</td></tr>
        <tr><td class="label">Test Time</td><td class="value">${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</td></tr>
        <tr><td class="label">Status</td><td class="value" style="color:#059669; font-weight:700;">SMTP Transport Verified</td></tr>
      </table>

      <p style="font-size:13px; color:#475569;">All 7 automated email events (Token Generation, Call Next, Approvals, Cancellations) are active and ready to deliver real-time student notifications.</p>
    `
  });

  return sendEmail({
    type: 'TEST_EMAIL',
    recipientEmail: targetEmail,
    recipientName: 'Administrator',
    subject: 'QUEUENX SMTP Test Email – Connection Successful',
    htmlContent: html,
    plainText: 'QUEUENX SMTP Connection Successful! Live email notifications are operational.'
  });
}

function getOrdinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}
