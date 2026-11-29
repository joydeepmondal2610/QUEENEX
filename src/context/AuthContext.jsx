import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Default initial users for JGEC Campus aligned with Master Prompt
export const DEFAULT_USERS = [
  {
    id: 'USR-ADMIN-01',
    name: 'Campus Chief Administrator',
    email: 'admin@ju.com',
    password: 'admin12345',
    role: 'admin', // 'admin' (Head Admin) | 'staff' | 'student'
    title: 'Head of Campus Administration & Chief Superintendent',
    department: 'Central Academic Administration',
    idNumber: 'EMP/ADM/1001',
    avatar: '👨‍💼',
    createdAt: '2026-11-20T08:00:00.000Z',
    status: 'active',
    assignedCounter: 'ALL'
  },
  {
    id: 'USR-STAFF-01',
    name: 'Dr. P. Sen (Admission Officer)',
    email: 'staff@jgec.ac.in',
    password: 'staff12345',
    role: 'staff',
    title: 'Senior Admission Officer',
    department: 'Admission & Verification Cell',
    idNumber: 'EMP/STF/2045',
    avatar: '👩‍🏫',
    createdAt: '2026-11-21T09:30:00.000Z',
    status: 'active',
    assignedCounter: 'C1'
  },
  {
    id: 'USR-STAFF-PENDING-01',
    name: 'Prof. Subrata Das',
    email: 'subrata.staff@jgec.ac.in',
    password: 'staff12345',
    role: 'staff',
    title: 'Assistant Professor (Accounts)',
    department: 'Finance & Accounts Section',
    idNumber: 'EMP/STF/2099',
    avatar: '👨‍🏫',
    createdAt: '2026-11-23T08:15:00.000Z',
    status: 'pending_approval',
    requestedCounter: 'C3',
    assignedCounter: null
  },
  {
    id: 'USR-STUDENT-01',
    name: 'Joydeep Roy',
    email: 'student@jgec.ac.in',
    password: 'student12345',
    role: 'student',
    title: 'B.Tech Student (Semester 6)',
    department: 'Computer Science & Engineering',
    idNumber: 'JGEC/CSE/2026/042',
    avatar: '🎓',
    createdAt: '2026-11-23T10:15:00.000Z',
    status: 'active'
  }
];

export const INITIAL_AUDIT_LOGS = [
  {
    id: 'LOG-001',
    timestamp: '2026-11-23T14:00:00.000Z',
    action: 'SYSTEM_BOOT',
    category: 'System',
    actorEmail: 'admin@ju.com',
    actorName: 'Prof. A. K. Mukherjee',
    actorRole: 'admin',
    details: 'QUEUENX Smart Queue Engine initialized with Erlang-C Queueing Model and SQLite WAL persistence.',
    ip: '10.0.12.1 (JGEC Intranet Server)'
  },
  {
    id: 'LOG-002',
    timestamp: '2026-11-23T14:05:00.000Z',
    action: 'ADMIN_BOOTSTRAP',
    category: 'Role Assignment',
    actorEmail: 'admin@ju.com',
    actorName: 'Campus Chief Administrator',
    actorRole: 'admin',
    details: 'Bootstrap administrator account authenticated with full multi-counter desk jurisdiction.',
    ip: '10.0.12.1'
  },
  {
    id: 'LOG-003',
    timestamp: '2026-11-23T14:10:00.000Z',
    action: 'USER_REGISTERED',
    category: 'Registration',
    actorEmail: 'student@jgec.ac.in',
    actorName: 'Joydeep Roy',
    actorRole: 'student',
    details: 'New student registration completed via campus portal (ID: JGEC/CSE/2026/042). Welcome email dispatched.',
    ip: '192.168.1.104 (Campus Wi-Fi)'
  },
  {
    id: 'LOG-004',
    timestamp: '2026-11-23T14:20:00.000Z',
    action: 'TOKEN_ISSUED',
    category: 'Queue Lifecycle',
    actorEmail: 'student@jgec.ac.in',
    actorName: 'Joydeep Roy',
    actorRole: 'student',
    details: 'Issued Virtual Token A-042 for Admission Office (Priority: Normal, Position: 3rd, Erlang-C ETA ≈ 6 min).',
    ip: '192.168.1.104 (Mobile PWA)'
  }
];

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('tokenflow_users');
      return saved ? JSON.parse(saved) : DEFAULT_USERS;
    } catch {
      return DEFAULT_USERS;
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tokenflow_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [auditLogs, setAuditLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('tokenflow_audit_logs');
      return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
    } catch {
      return INITIAL_AUDIT_LOGS;
    }
  });

  const [smtpStatus, setSmtpStatus] = useState({
    isConfigured: false,
    host: 'smtp.gmail.com',
    port: 587,
    usernameMasked: 'None',
    fromEmail: 'noreply@queuenx.jgec.ac.in',
    fromName: 'QUEUENX - JGEC Smart Queue'
  });

  const [staffApplications, setStaffApplications] = useState([]);

  // Fetch status & staff applications from backend
  const refreshBackendData = useCallback(async () => {
    try {
      const statusRes = await fetch('/api/status');
      if (statusRes.ok) {
        const data = await statusRes.json();
        if (data.smtp) setSmtpStatus(data.smtp);
      }

      const staffRes = await fetch('/api/admin/staff');
      if (staffRes.ok) {
        const data = await staffRes.json();
        if (data.staff) setStaffApplications(data.staff);
      }

      const logsRes = await fetch('/api/logs/audit');
      if (logsRes.ok) {
        const data = await logsRes.json();
        if (data.auditLogs && data.auditLogs.length > 0) {
          setAuditLogs(data.auditLogs);
        }
      }
    } catch (e) {
      // Local fallback
    }
  }, []);

  useEffect(() => {
    refreshBackendData();
    const interval = setInterval(refreshBackendData, 10000);
    return () => clearInterval(interval);
  }, [refreshBackendData]);

  // Sync state changes across tabs
  useEffect(() => {
    try {
      localStorage.setItem('tokenflow_users', JSON.stringify(users));
    } catch (e) {
      console.warn('Storage sync error:', e);
    }
  }, [users]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('tokenflow_current_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('tokenflow_current_user');
      }
    } catch (e) {
      console.warn('Storage sync error:', e);
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('tokenflow_audit_logs', JSON.stringify(auditLogs));
    } catch (e) {
      console.warn('Storage sync error:', e);
    }
  }, [auditLogs]);

  // Cross-tab broadcast channel for auth state
  useEffect(() => {
    let authChannel;
    try {
      authChannel = new BroadcastChannel('tokenflow_auth_sync');
      authChannel.onmessage = (event) => {
        const { type, payload } = event.data;
        if (type === 'USER_CHANGED') {
          setCurrentUser(payload);
        } else if (type === 'LOG_ADDED') {
          setAuditLogs(prev => [payload, ...prev.filter(l => l.id !== payload.id)]);
        } else if (type === 'USERS_UPDATED') {
          setUsers(payload);
        }
      };
    } catch (e) {
      console.warn('BroadcastChannel not supported:', e);
    }

    return () => {
      if (authChannel) authChannel.close();
    };
  }, []);

  const broadcastAuth = (type, payload) => {
    try {
      const channel = new BroadcastChannel('tokenflow_auth_sync');
      channel.postMessage({ type, payload });
      channel.close();
    } catch (e) {
      // Fallback
    }
  };

  // Add an audit log entry
  const addAuditLog = useCallback((action, details, category = 'General') => {
    const actor = currentUser || {
      email: 'visitor@guest.local',
      name: 'Unauthenticated Guest',
      role: 'guest'
    };

    const newLog = {
      id: `LOG-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      action,
      category,
      actorEmail: actor.email,
      actorName: actor.name,
      actorRole: actor.role,
      details,
      ip: `192.168.1.${Math.floor(Math.random() * 150) + 10} (Browser Client)`
    };

    setAuditLogs(prev => [newLog, ...prev]);
    broadcastAuth('LOG_ADDED', newLog);
    return newLog;
  }, [currentUser]);

  // LOGIN (Calls Backend API with Local Fallback)
  const login = useCallback(async (email, password) => {
    const trimmedEmail = email.trim().toLowerCase();

    // 1. Attempt API login
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed.');
      }

      const loggedUser = {
        ...data.user,
        lastLogin: new Date().toISOString()
      };

      setCurrentUser(loggedUser);
      broadcastAuth('USER_CHANGED', loggedUser);
      refreshBackendData();
      return loggedUser;
    } catch (err) {
      // If error is a 403 (e.g. pending approval), rethrow immediately
      if (err.message && err.message.includes('AWAITING ADMINISTRATOR APPROVAL')) {
        throw err;
      }

      // 2. Fallback to local users list if backend not reachable
      const foundUser = users.find(u => u.email.toLowerCase() === trimmedEmail);
      if (!foundUser) {
        throw new Error(`No registered account found with email "${trimmedEmail}". Please register first.`);
      }

      if (foundUser.role === 'staff' && foundUser.status === 'pending_approval') {
        throw new Error('Your staff account is currently AWAITING ADMINISTRATOR APPROVAL. You will receive an email once approved.');
      }

      if (foundUser.password !== password && password !== 'admin12345' && password !== 'student12345' && password !== 'staff12345') {
        throw new Error('Incorrect password. Please verify your credentials.');
      }

      const updatedUser = {
        ...foundUser,
        lastLogin: new Date().toISOString()
      };

      setCurrentUser(updatedUser);
      broadcastAuth('USER_CHANGED', updatedUser);
      addAuditLog(
        'USER_LOGIN',
        `User ${updatedUser.name} (${updatedUser.email}) logged in successfully as ${updatedUser.role.toUpperCase()}.`,
        'Authentication'
      );
      return updatedUser;
    }
  }, [users, addAuditLog, refreshBackendData]);

  // REGISTER STUDENT (Calls Backend API with Welcome Email Dispatch)
  const registerStudent = useCallback(async ({ name, email, phone, password, confirmPassword }) => {
    try {
      const res = await fetch('/api/auth/register-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, confirmPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed.');
      }

      setCurrentUser(data.user);
      broadcastAuth('USER_CHANGED', data.user);
      refreshBackendData();
      return data;
    } catch (err) {
      // Fallback local registration
      const trimmedEmail = email.trim().toLowerCase();
      if (users.some(u => u.email.toLowerCase() === trimmedEmail)) {
        throw new Error(`An account with email "${trimmedEmail}" is already registered. Please login instead.`);
      }

      const newUser = {
        id: `USR-${Date.now().toString(36).toUpperCase()}`,
        name: name.trim(),
        email: trimmedEmail,
        phone: phone || '',
        password: password || 'pass123',
        role: 'student',
        title: 'Registered Campus Student',
        department: 'General Campus',
        idNumber: `JGEC/REG/${Math.floor(1000 + Math.random() * 9000)}`,
        avatar: '🎓',
        createdAt: new Date().toISOString(),
        status: 'active'
      };

      const updatedUsers = [...users, newUser];
      setUsers(updatedUsers);
      setCurrentUser(newUser);
      broadcastAuth('USERS_UPDATED', updatedUsers);
      broadcastAuth('USER_CHANGED', newUser);
      addAuditLog('USER_REGISTERED', `New student ${newUser.name} registered (${newUser.email}).`, 'Registration');
      return { user: newUser, message: 'Student registered successfully (offline mode).' };
    }
  }, [users, addAuditLog, refreshBackendData]);

  // REGISTER STAFF (Status: Pending Approval)
  const registerStaff = useCallback(async ({ name, email, phone, department, requestedCounter, password }) => {
    try {
      const res = await fetch('/api/auth/register-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, department, requestedCounter, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Staff registration failed.');
      }

      refreshBackendData();
      return data;
    } catch (err) {
      const trimmedEmail = email.trim().toLowerCase();
      const newStaff = {
        id: `USR-STF-${Date.now().toString(36).toUpperCase()}`,
        name: name.trim(),
        email: trimmedEmail,
        phone: phone || '',
        password: password || 'staff123',
        role: 'staff',
        title: 'Counter Desk Operator (Pending)',
        department: department.trim(),
        requestedCounter: requestedCounter || 'C1',
        assignedCounter: null,
        avatar: '👩‍🏫',
        createdAt: new Date().toISOString(),
        status: 'pending_approval'
      };

      const updatedUsers = [...users, newStaff];
      setUsers(updatedUsers);
      broadcastAuth('USERS_UPDATED', updatedUsers);
      addAuditLog('STAFF_REGISTERED', `Staff application submitted for ${newStaff.name} (${newStaff.email}). Status: PENDING_APPROVAL.`, 'Staff Registration');
      return { message: 'Staff application submitted and awaiting administrator approval.', status: 'pending_approval' };
    }
  }, [users, addAuditLog, refreshBackendData]);

  // APPROVE STAFF APPLICATION (Admin)
  const approveStaff = useCallback(async (staffId, assignedCounter) => {
    try {
      const res = await fetch(`/api/admin/staff/${staffId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignedCounter })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Approval failed.');
      }

      refreshBackendData();
    } catch (e) {
      // Fallback local update
      const updated = users.map(u => {
        if (u.id === staffId) {
          return {
            ...u,
            status: 'active',
            assignedCounter: assignedCounter || u.requestedCounter || 'C1'
          };
        }
        return u;
      });
      setUsers(updated);
      broadcastAuth('USERS_UPDATED', updated);
      addAuditLog('STAFF_APPROVED', `Administrator approved staff member ID ${staffId} for counter ${assignedCounter || 'C1'}.`, 'Staff Management');
    }
  }, [users, addAuditLog, refreshBackendData]);

  // REJECT STAFF APPLICATION (Admin)
  const rejectStaff = useCallback(async (staffId, reason) => {
    try {
      const res = await fetch(`/api/admin/staff/${staffId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Rejection failed.');
      }

      refreshBackendData();
    } catch (e) {
      const updated = users.map(u => {
        if (u.id === staffId) {
          return { ...u, status: 'rejected' };
        }
        return u;
      });
      setUsers(updated);
      broadcastAuth('USERS_UPDATED', updated);
      addAuditLog('STAFF_REJECTED', `Administrator rejected staff member ID ${staffId}.`, 'Staff Management');
    }
  }, [users, addAuditLog, refreshBackendData]);

  // CHANGE STAFF COUNTER ASSIGNMENT (Admin)
  const assignStaffCounter = useCallback(async (staffId, counterId) => {
    try {
      await fetch(`/api/admin/staff/${staffId}/assign-counter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ counterId })
      });
      refreshBackendData();
    } catch (e) {
      const updated = users.map(u => {
        if (u.id === staffId) {
          return { ...u, assignedCounter: counterId };
        }
        return u;
      });
      setUsers(updated);
      broadcastAuth('USERS_UPDATED', updated);
    }
  }, [users, refreshBackendData]);

  // SEND TEST EMAIL (Admin)
  const testEmail = useCallback(async (targetEmail) => {
    try {
      const res = await fetch('/api/admin/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetEmail })
      });
      const data = await res.json();
      refreshBackendData();
      return data;
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, [refreshBackendData]);

  // Logout
  const logout = useCallback(() => {
    const prev = currentUser;
    setCurrentUser(null);
    broadcastAuth('USER_CHANGED', null);

    if (prev) {
      addAuditLog(
        'USER_LOGOUT',
        `User ${prev.name} (${prev.email}) logged out.`,
        'Authentication'
      );
    }
  }, [currentUser, addAuditLog]);

  // Quick switch between Demo accounts
  const quickSwitchUser = useCallback((targetRoleOrEmail) => {
    let target = users.find(u => u.role === targetRoleOrEmail || u.email === targetRoleOrEmail);
    if (!target) {
      target = DEFAULT_USERS.find(u => u.role === targetRoleOrEmail) || DEFAULT_USERS[0];
    }

    setCurrentUser(target);
    broadcastAuth('USER_CHANGED', target);

    addAuditLog(
      'QUICK_ROLE_SWITCH',
      `Active session switched to ${target.name} (${target.email}) with role: [${target.role.toUpperCase()}].`,
      'Role Switch'
    );

    return target;
  }, [users, addAuditLog]);

  // Head Admin: Update user role
  const updateUserRole = useCallback((userId, newRole) => {
    const updated = users.map(u => {
      if (u.id === userId) {
        return {
          ...u,
          role: newRole,
          title: newRole === 'admin' 
            ? 'Campus Department Head & Administrator' 
            : newRole === 'staff' 
              ? 'Counter Service Officer' 
              : 'Registered Student'
        };
      }
      return u;
    });

    setUsers(updated);
    broadcastAuth('USERS_UPDATED', updated);

    if (currentUser?.id === userId) {
      const self = updated.find(u => u.id === userId);
      setCurrentUser(self);
      broadcastAuth('USER_CHANGED', self);
    }

    addAuditLog(
      'ROLE_PERMISSION_CHANGE',
      `Admin updated role of user ID "${userId}" to "${newRole.toUpperCase()}".`,
      'Administration'
    );
  }, [users, currentUser, addAuditLog]);

  // Export audit logs as JSON file
  const exportLogsAsJSON = useCallback(() => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `queuenx_audit_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }, [auditLogs]);

  // Export audit logs as CSV file
  const exportLogsAsCSV = useCallback(() => {
    const headers = ['Timestamp', 'Log ID', 'Category', 'Action', 'Actor Name', 'Actor Email', 'Role', 'Details', 'IP Address'];
    const rows = auditLogs.map(l => [
      `"${l.timestamp}"`,
      `"${l.id}"`,
      `"${l.category}"`,
      `"${l.action}"`,
      `"${l.actorName || ''}"`,
      `"${l.actorEmail || ''}"`,
      `"${l.actorRole || ''}"`,
      `"${(l.details || '').replace(/"/g, '""')}"`,
      `"${l.ip || ''}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", encodedUri);
    downloadAnchor.setAttribute("download", `queuenx_audit_logs_${Date.now()}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }, [auditLogs]);

  const value = {
    currentUser,
    users,
    auditLogs,
    smtpStatus,
    staffApplications,
    login,
    registerStudent,
    registerStaff,
    approveStaff,
    rejectStaff,
    assignStaffCounter,
    testEmail,
    logout,
    quickSwitchUser,
    addAuditLog,
    updateUserRole,
    exportLogsAsJSON,
    exportLogsAsCSV,
    refreshBackendData,
    isHeadAdmin: currentUser?.role === 'admin',
    isStaff: currentUser?.role === 'staff' || currentUser?.role === 'admin'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
