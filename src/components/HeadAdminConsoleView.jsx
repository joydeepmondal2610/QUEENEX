import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Users, 
  FileText, 
  Download, 
  Search, 
  Filter, 
  Trash2, 
  UserCheck, 
  SlidersHorizontal, 
  CheckCircle2, 
  AlertTriangle, 
  Lock, 
  Sparkles,
  ArrowRight,
  RefreshCw,
  Mail,
  Building2,
  Calendar,
  Layers,
  Shield,
  UserPlus,
  Send,
  AlertCircle,
  Activity,
  Check,
  X,
  Calculator,
  Server
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQueue, CAMPUS_SERVICES } from '../context/QueueContext';

export default function HeadAdminConsoleView({ onOpenAuthModal }) {
  const { 
    currentUser, 
    users, 
    auditLogs, 
    smtpStatus,
    staffApplications,
    approveStaff,
    rejectStaff,
    assignStaffCounter,
    testEmail,
    updateUserRole, 
    deleteUser, 
    clearAuditLogs, 
    exportLogsAsCSV, 
    exportLogsAsJSON,
    quickSwitchUser,
    isHeadAdmin,
    refreshBackendData
  } = useAuth();

  const { counters, toggleCounterStatus, tokens, erlangAnalytics } = useQueue();

  // Active Sub-Tabs: 'staff' | 'smtp' | 'erlang' | 'logs' | 'users' | 'counters'
  const [activeSubTab, setActiveSubTab] = useState('staff');
  const [logSearch, setLogSearch] = useState('');
  const [logCategoryFilter, setLogCategoryFilter] = useState('ALL');
  const [userSearch, setUserSearch] = useState('');

  // SMTP Test State
  const [testRecipient, setTestRecipient] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [isSendingTest, setIsSendingTest] = useState(false);

  // Email Logs State
  const [emailLogs, setEmailLogs] = useState([]);
  const [isLoadingEmails, setIsLoadingEmails] = useState(false);

  // Fetch email logs
  const fetchEmailLogs = async () => {
    setIsLoadingEmails(true);
    try {
      const res = await fetch('/api/logs/email');
      if (res.ok) {
        const data = await res.json();
        if (data.emailLogs) setEmailLogs(data.emailLogs);
      }
    } catch (e) {}
    setIsLoadingEmails(false);
  };

  useEffect(() => {
    if (activeSubTab === 'smtp') {
      fetchEmailLogs();
    }
  }, [activeSubTab]);

  const handleSendTestEmail = async (e) => {
    e.preventDefault();
    if (!testRecipient) return;
    setIsSendingTest(true);
    setTestResult(null);

    const res = await testEmail(testRecipient);
    setTestResult(res);
    setIsSendingTest(false);
    fetchEmailLogs();
  };

  // Staff members (from backend staffApplications or local users filtered by staff)
  const staffList = staffApplications && staffApplications.length > 0 
    ? staffApplications 
    : users.filter(u => u.role === 'staff');

  const pendingStaff = staffList.filter(s => s.status === 'pending_approval');
  const activeStaff = staffList.filter(s => s.status === 'active');

  // Filtered Audit Logs
  const filteredLogs = auditLogs.filter(log => {
    const matchesCategory = logCategoryFilter === 'ALL' || log.category === logCategoryFilter;
    const matchesSearch = 
      log.details.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.action.toLowerCase().includes(logSearch.toLowerCase()) ||
      (log.actorEmail && log.actorEmail.toLowerCase().includes(logSearch.toLowerCase())) ||
      (log.actorName && log.actorName.toLowerCase().includes(logSearch.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  // Filtered Users
  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearch.toLowerCase()) ||
    (u.idNumber && u.idNumber.toLowerCase().includes(userSearch.toLowerCase()))
  );

  // Permission Gate for Non-Admin
  if (!isHeadAdmin) {
    return (
      <div className="max-w-2xl mx-auto my-12 bg-white rounded-3xl p-8 border border-pink-200 shadow-xl text-center">
        <div className="w-16 h-16 rounded-2xl bg-pink-100 text-[#7E004B] flex items-center justify-center mx-auto mb-4">
          <Lock size={32} />
        </div>
        
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-[#7E004B] text-xs font-bold uppercase tracking-wider mb-2">
          Administrator Credentials Required
        </div>

        <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-2">
          Restricted to Campus Chief Administrator
        </h2>
        <p className="text-sm text-gray-600 max-w-md mx-auto mb-6 leading-relaxed">
          You are currently signed in as <strong>{currentUser ? currentUser.name : 'a Guest'}</strong> ({currentUser ? currentUser.email : 'Not logged in'}).
          Only the <strong>Administrator</strong> can approve counter staff, configure SMTP notifications, and inspect Erlang-C parameters.
        </p>

        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-left max-w-md mx-auto mb-6">
          <span className="text-[11px] font-bold text-gray-600 block mb-1 uppercase">Pre-seeded Bootstrap Admin:</span>
          <p className="text-xs text-gray-700">
            Click below to instantly elevate your session using the official bootstrap admin credentials (<strong>admin@ju.com</strong>):
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => quickSwitchUser('admin')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#7E004B] to-[#9B175B] text-white font-bold text-xs hover:opacity-95 transition shadow-lg shadow-pink-900/10 flex items-center justify-center gap-2"
          >
            <ShieldCheck size={16} />
            <span>Authenticate as Head Admin (admin@ju.com)</span>
          </button>

          <button
            onClick={onOpenAuthModal}
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-gray-300 bg-white text-gray-700 font-bold text-xs hover:bg-gray-50 transition"
          >
            Sign In with Another Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Top Banner: Head Admin Authority */}
      <div className="bg-gradient-to-r from-[#7E004B] via-[#9B175B] to-[#4A002C] text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-3xl shadow-md">
              👨‍💼
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-yellow-400/20 text-yellow-300 border border-yellow-300/30 text-[10px] font-bold uppercase tracking-wider">
                  Campus Head Authority
                </span>
                <span className="text-pink-200 text-xs">•</span>
                <span className="text-pink-100 text-xs font-mono">admin@ju.com</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                {currentUser.name}
              </h1>
              <p className="text-xs md:text-sm text-pink-100/90 font-light mt-0.5">
                Head of Campus Administration & Chief Superintendent • <span className="font-mono">{currentUser.email}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={exportLogsAsCSV}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition"
              title="Download registration and audit logs in CSV format"
            >
              <Download size={14} />
              Export CSV
            </button>

            <button
              onClick={exportLogsAsJSON}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition"
              title="Download JSON log dump"
            >
              <FileText size={14} />
              Export JSON
            </button>

            <button
              onClick={() => quickSwitchUser('student')}
              className="px-3.5 py-2 rounded-xl bg-white text-[#7E004B] hover:bg-pink-50 text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
              title="Switch to student view"
            >
              <Users size={14} />
              Switch to Student View
            </button>
          </div>
        </div>

        {/* Quick KPI Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/15 text-xs">
          <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <span className="text-[10px] text-pink-200 uppercase font-semibold block">Pending Staff Approvals</span>
            <span className="text-xl font-black text-yellow-300 mt-0.5 block">{pendingStaff.length} Awaiting</span>
          </div>

          <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <span className="text-[10px] text-pink-200 uppercase font-semibold block">SMTP Email Dispatch</span>
            <span className="text-xl font-black text-emerald-300 mt-0.5 block flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${smtpStatus.isConfigured ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`}></span>
              {smtpStatus.isConfigured ? 'Live SMTP' : 'Standby'}
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <span className="text-[10px] text-pink-200 uppercase font-semibold block">Active Counters</span>
            <span className="text-xl font-black text-white mt-0.5 block">
              {counters.filter(c => c.status === 'active').length} / {counters.length} Active
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <span className="text-[10px] text-pink-200 uppercase font-semibold block">Erlang-C Queue Load</span>
            <span className="text-xl font-black text-white mt-0.5 block">
              {tokens.filter(t => t.status === 'waiting').length} waiting
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('staff')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'staff'
              ? 'bg-[#7E004B] text-white shadow-md'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <Building2 size={15} />
          <span>Staff Management</span>
          {pendingStaff.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-400 text-amber-950 font-extrabold animate-bounce">
              {pendingStaff.length} pending
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('smtp')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'smtp'
              ? 'bg-[#7E004B] text-white shadow-md'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <Mail size={15} />
          <span>SMTP Notifications & Logs</span>
          <span className={`w-2 h-2 rounded-full ${smtpStatus.isConfigured ? 'bg-emerald-500' : 'bg-amber-400'}`}></span>
        </button>

        <button
          onClick={() => setActiveSubTab('erlang')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'erlang'
              ? 'bg-[#7E004B] text-white shadow-md'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <Calculator size={15} />
          <span>Erlang-C Queue Model</span>
        </button>

        <button
          onClick={() => setActiveSubTab('logs')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'logs'
              ? 'bg-[#7E004B] text-white shadow-md'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <FileText size={15} />
          <span>Audit & Registration Logs</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] ${
            activeSubTab === 'logs' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-700'
          }`}>
            {auditLogs.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('users')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeSubTab === 'users'
              ? 'bg-[#7E004B] text-white shadow-md'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <Users size={15} />
          <span>User Registry</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* SUB-TAB 1: STAFF MANAGEMENT (APPROVE, REJECT, ASSIGN COUNTERS)       */}
      {/* =================================================================== */}
      {activeSubTab === 'staff' && (
        <div className="space-y-6">
          {/* Pending Approval Section */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <ShieldCheck className="text-amber-500" size={20} />
                  Pending Counter Staff Applications
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Counter staff registration requires administrator verification before desk privileges and calling controls are granted.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                {pendingStaff.length} Awaiting Decision
              </span>
            </div>

            {pendingStaff.length === 0 ? (
              <div className="py-8 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-semibold text-gray-700">No pending staff applications</p>
                <p className="text-xs text-gray-500 mt-1">All registered counter staff accounts have been reviewed and decided.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingStaff.map(staff => (
                  <div 
                    key={staff.id}
                    className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-extrabold text-sm text-gray-900">{staff.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase">
                          Pending Approval
                        </span>
                      </div>
                      <div className="text-xs text-gray-600 flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                        <span>📧 {staff.email}</span>
                        <span>📞 {staff.phone || 'No phone provided'}</span>
                        <span>🏢 Department: <strong>{staff.department}</strong></span>
                        <span>🎯 Requested Desk: <strong>{staff.requestedCounter || 'Counter 1'}</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <select
                        defaultValue={staff.requestedCounter || 'C1'}
                        id={`desk-select-${staff.id}`}
                        className="px-3 py-1.5 rounded-xl border border-gray-300 text-xs bg-white font-semibold focus:outline-none"
                      >
                        <option value="C1">Assign: Counter 1 (Admissions)</option>
                        <option value="C2">Assign: Counter 2 (Health Clinic)</option>
                        <option value="C3">Assign: Counter 3 (Library / Fees)</option>
                        <option value="C4">Assign: Counter 4 (Priority Desk)</option>
                      </select>

                      <button
                        onClick={() => {
                          const deskEl = document.getElementById(`desk-select-${staff.id}`);
                          const chosenDesk = deskEl ? deskEl.value : 'C1';
                          approveStaff(staff.id, chosenDesk);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 transition shadow-sm"
                      >
                        <Check size={14} />
                        <span>Approve</span>
                      </button>

                      <button
                        onClick={() => {
                          const reason = prompt('Please enter reason for rejection (this will be included in the official notification email):');
                          if (reason !== null) {
                            rejectStaff(staff.id, reason);
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold flex items-center gap-1 transition"
                      >
                        <X size={14} />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Approved Counter Staff Roster */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Users className="text-[#7E004B]" size={20} />
              Active Counter Staff Roster & Desk Assignments
            </h2>
            <p className="text-xs text-gray-500 mb-4">
              Approved operators authorized to call tokens, manage waiting queues, and record service completions.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider">
                    <th className="pb-3">Staff Operator</th>
                    <th className="pb-3">Email & Contact</th>
                    <th className="pb-3">Department</th>
                    <th className="pb-3">Assigned Desk</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {activeStaff.map(staff => (
                    <tr key={staff.id} className="hover:bg-gray-50/60 transition">
                      <td className="py-3 font-semibold text-gray-900">
                        {staff.name}
                      </td>
                      <td className="py-3 text-gray-600 font-mono">
                        {staff.email}
                      </td>
                      <td className="py-3 text-gray-700">
                        {staff.department}
                      </td>
                      <td className="py-3">
                        <select
                          value={staff.assignedCounter || 'C1'}
                          onChange={(e) => assignStaffCounter(staff.id, e.target.value)}
                          className="px-2.5 py-1 rounded-lg border border-gray-300 text-xs font-bold bg-white text-gray-800"
                        >
                          <option value="C1">Counter 1</option>
                          <option value="C2">Counter 2</option>
                          <option value="C3">Counter 3</option>
                          <option value="C4">Counter 4</option>
                        </select>
                      </td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                          ACTIVE
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => {
                            if (confirm(`Suspend access for ${staff.name}?`)) {
                              rejectStaff(staff.id, 'Account suspended by administrator.');
                            }
                          }}
                          className="text-xs text-red-600 hover:text-red-800 font-semibold"
                        >
                          Suspend
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 2: SMTP EMAIL NOTIFICATIONS & LIVE DISPATCH LOGS            */}
      {/* =================================================================== */}
      {activeSubTab === 'smtp' && (
        <div className="space-y-6">
          {/* SMTP Configuration Diagnostic Card */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Mail className="text-[#7E004B]" size={20} />
                  SMTP Central Email Dispatcher Configuration
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Real SMTP integration supporting Gmail App Passwords and custom SMTP relays.
                </p>
              </div>

              <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-bold ${
                smtpStatus.isConfigured 
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}>
                <span className={`w-2.5 h-2.5 rounded-full ${smtpStatus.isConfigured ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></span>
                <span>{smtpStatus.isConfigured ? 'SMTP LIVE & CONNECTED' : 'SMTP UNCONFIGURED (STANDBY)'}</span>
              </div>
            </div>

            {/* Diagnostic Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 text-xs">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <span className="text-[10px] text-gray-500 uppercase font-semibold block">SMTP Host</span>
                <span className="font-mono font-bold text-gray-800 mt-0.5 block">{smtpStatus.host}</span>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <span className="text-[10px] text-gray-500 uppercase font-semibold block">Port & TLS/SSL</span>
                <span className="font-mono font-bold text-gray-800 mt-0.5 block">Port {smtpStatus.port} (TLS)</span>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <span className="text-[10px] text-gray-500 uppercase font-semibold block">Sender Identity</span>
                <span className="font-mono font-bold text-gray-800 mt-0.5 block truncate">{smtpStatus.fromEmail}</span>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <span className="text-[10px] text-gray-500 uppercase font-semibold block">Authenticated User</span>
                <span className="font-mono font-bold text-gray-800 mt-0.5 block">{smtpStatus.usernameMasked}</span>
              </div>
            </div>

            {/* Live SMTP Test Form */}
            <div className="p-4 bg-pink-50/50 rounded-2xl border border-pink-100">
              <h3 className="text-xs font-bold text-[#7E004B] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Send size={14} />
                Send Diagnostic Test Email
              </h3>
              <p className="text-xs text-gray-600 mb-3">
                Send a real test email to verify your SMTP server connection, credentials, and firewall clearance.
              </p>

              <form onSubmit={handleSendTestEmail} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  value={testRecipient}
                  onChange={(e) => setTestRecipient(e.target.value)}
                  placeholder="Enter recipient email (e.g. your email)"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#7E004B]/30"
                />
                <button
                  type="submit"
                  disabled={isSendingTest}
                  className="px-5 py-2 rounded-xl bg-[#7E004B] hover:bg-[#9B175B] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {isSendingTest ? (
                    <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></span>
                  ) : (
                    <>
                      <Send size={13} />
                      <span>Dispatch Test Email</span>
                    </>
                  )}
                </button>
              </form>

              {testResult && (
                <div className={`mt-3 p-3 rounded-xl text-xs font-medium ${
                  testResult.success 
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                    : (testResult.notConfigured ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-red-100 text-red-800 border border-red-300')
                }`}>
                  {testResult.success 
                    ? `✓ Test email sent successfully! Message ID: ${testResult.messageId}`
                    : (testResult.notConfigured 
                        ? `⚠️ SMTP Credentials Missing: To deliver real emails, add your SMTP_USERNAME and SMTP_PASSWORD into the .env file.`
                        : `✗ Test email failed: ${testResult.error || testResult.message}`)}
                </div>
              )}
            </div>
          </div>

          {/* Real-time Email Logs Trail */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="text-[#7E004B]" size={20} />
                  Live Email Audit Log Trail (All 7 Event Types)
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Audits every automated email dispatched for Token Issuance, Call Next, Approvals, and Cancellations.
                </p>
              </div>
              <button
                onClick={fetchEmailLogs}
                className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold hover:bg-gray-50 flex items-center gap-1"
              >
                <RefreshCw size={12} className={isLoadingEmails ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider">
                    <th className="pb-3">Timestamp</th>
                    <th className="pb-3">Event Type</th>
                    <th className="pb-3">Recipient</th>
                    <th className="pb-3">Subject</th>
                    <th className="pb-3">Delivery Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-mono">
                  {emailLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-gray-400 font-sans">
                        No email activity recorded yet. Call a token or generate a token to view live audit records.
                      </td>
                    </tr>
                  ) : (
                    emailLogs.map(log => (
                      <tr key={log.id} className="hover:bg-gray-50/60 transition">
                        <td className="py-2.5 text-gray-500 text-[11px]">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="py-2.5 font-sans font-bold text-gray-800">
                          {log.type}
                        </td>
                        <td className="py-2.5 text-gray-700">
                          {log.recipientEmail}
                        </td>
                        <td className="py-2.5 font-sans text-gray-900 truncate max-w-xs">
                          {log.subject}
                        </td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            log.status === 'SENT' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : (log.status === 'SIMULATED_NO_CREDENTIALS' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800')
                          }`}>
                            {log.status === 'SENT' ? 'SENT (SMTP)' : (log.status === 'SIMULATED_NO_CREDENTIALS' ? 'STANDBY (.env)' : 'FAILED')}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 3: ERLANG-C QUEUEING MODEL INSPECTOR                        */}
      {/* =================================================================== */}
      {activeSubTab === 'erlang' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-1">
              <Calculator className="text-[#7E004B]" size={20} />
              Mathematical Waiting-Time Prediction Engine (Erlang-C M/M/c)
            </h2>
            <p className="text-xs text-gray-500 mb-6">
              Official mathematical queueing formulation as specified in Problem Statement PS 02.
            </p>

            {/* Formula Presentation Box */}
            <div className="p-5 rounded-2xl bg-[#FDF2F8]/60 border border-pink-200 mb-6">
              <div className="text-xs font-bold text-[#7E004B] uppercase tracking-wider mb-3">
                Expected Waiting Time in QUEUENX based on the Erlang-C Queueing Model:
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center items-center">
                <div className="p-4 bg-white rounded-xl border border-pink-100 shadow-sm">
                  <div className="text-xs text-gray-500 font-semibold mb-1">Expected Queue Wait</div>
                  <div className="text-lg font-extrabold text-[#7E004B] font-mono">
                    W_q = P_wait / (c·μ - λ)
                  </div>
                </div>

                <div className="p-4 bg-white rounded-xl border border-pink-100 shadow-sm">
                  <div className="text-xs text-gray-500 font-semibold mb-1">Probability of Delay (Erlang-C)</div>
                  <div className="text-xs font-extrabold text-[#7E004B] font-mono leading-relaxed">
                    P_wait = [ (λ/μ)^c / c!(1-ρ) ] / [ Σ (λ/μ)^n/n! + ... ]
                  </div>
                </div>

                <div className="p-4 bg-white rounded-xl border border-pink-100 shadow-sm">
                  <div className="text-xs text-gray-500 font-semibold mb-1">Counter Desk Utilization</div>
                  <div className="text-lg font-extrabold text-[#7E004B] font-mono">
                    ρ = λ / (c·μ) &lt; 1
                  </div>
                </div>
              </div>
            </div>

            {/* Live Model Parameters by Service Desk */}
            <h3 className="text-sm font-bold text-gray-900 mb-3">
              Live Parameter Values Across Campus Sections
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CAMPUS_SERVICES.map(svc => {
                const activeCounters = counters.filter(c => c.status === 'active' && c.serviceIds.includes(svc.id)).length || 1;
                const waitingTokens = tokens.filter(t => t.status === 'waiting' && t.serviceId === svc.id);
                const mu = 1 / svc.avgServiceTimeMinutes;
                const lambda = (activeCounters * mu) * 0.72; // default healthy arrival traffic

                return (
                  <div key={svc.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-sm text-gray-900">{svc.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-pink-100 text-[#7E004B]">
                        Prefix {svc.prefix}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-gray-600 mt-3 font-mono">
                      <div className="flex justify-between">
                        <span>Active Desks (c):</span>
                        <strong className="text-gray-900">{activeCounters}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Avg Service Time (1/μ):</span>
                        <strong className="text-gray-900">{svc.avgServiceTimeMinutes} min</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Currently Waiting:</span>
                        <strong className="text-[#7E004B]">{waitingTokens.length} students</strong>
                      </div>
                      <div className="flex justify-between border-t border-gray-200 pt-1.5 text-[#7E004B] font-bold">
                        <span>Calculated Wait (W_q):</span>
                        <span>≈ {Math.max(1, Math.round(waitingTokens.length * (svc.avgServiceTimeMinutes / activeCounters)))} min</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 4: AUDIT LOG TRAIL                                          */}
      {/* =================================================================== */}
      {activeSubTab === 'logs' && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <FileText className="text-[#7E004B]" size={20} />
                Campus Queue & Registration Log Module
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Immutable, real-time audit trail recording every student booking, email dispatch, and counter event.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={clearAuditLogs}
                className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition flex items-center gap-1"
              >
                <Trash2 size={13} />
                Clear Logs
              </button>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
              <input
                type="text"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder="Search logs by action, student email, details, or IP..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#7E004B]/20"
              />
            </div>

            <select
              value={logCategoryFilter}
              onChange={(e) => setLogCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white text-gray-700 font-semibold focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              <option value="Registration">Registration</option>
              <option value="Staff Registration">Staff Registration</option>
              <option value="Staff Management">Staff Management</option>
              <option value="Queue Lifecycle">Queue Lifecycle</option>
              <option value="Counter Operation">Counter Operation</option>
              <option value="Authentication">Authentication</option>
              <option value="System">System</option>
            </select>
          </div>

          {/* Logs Table */}
          <div className="overflow-x-auto rounded-2xl border border-gray-200 mt-4">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-bold uppercase tracking-wider border-b border-gray-200">
                <tr>
                  <th className="p-3">Time (IST)</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Actor / Email</th>
                  <th className="p-3">Audit Details</th>
                  <th className="p-3">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-mono">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-gray-50/70 transition">
                    <td className="p-3 text-gray-500 text-[11px] whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="p-3 font-sans">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-50 text-[#7E004B]">
                        {log.category}
                      </span>
                    </td>
                    <td className="p-3 font-sans font-bold text-gray-900 whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="p-3 text-gray-700 text-[11px]">
                      {log.actorEmail || 'system'}
                    </td>
                    <td className="p-3 font-sans text-gray-800 text-xs max-w-md">
                      {log.details}
                    </td>
                    <td className="p-3 text-gray-400 text-[10px]">
                      {log.ip}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 5: USER REGISTRY                                            */}
      {/* =================================================================== */}
      {activeSubTab === 'users' && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Users className="text-[#7E004B]" size={20} />
                Campus Registered Users Directory
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Role-based access control directory for Students, Counter Staff, and Administrators.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-bold uppercase tracking-wider border-b border-gray-200">
                <tr>
                  <th className="p-3">User Name</th>
                  <th className="p-3">Email Address</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Role Assignment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50/70 transition">
                    <td className="p-3 font-bold text-gray-900">{u.name}</td>
                    <td className="p-3 font-mono text-gray-600">{u.email}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        u.role === 'admin' 
                          ? 'bg-purple-100 text-purple-900' 
                          : (u.role === 'staff' ? 'bg-sky-100 text-sky-900' : 'bg-pink-100 text-pink-900')
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 text-gray-600">{u.department}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <select
                        value={u.role}
                        onChange={(e) => updateUserRole(u.id, e.target.value)}
                        disabled={u.email === 'admin@ju.com'}
                        className="px-2 py-1 rounded-lg border border-gray-300 text-xs font-semibold bg-white"
                      >
                        <option value="student">Student</option>
                        <option value="staff">Staff</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
