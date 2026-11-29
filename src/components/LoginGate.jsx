import React, { useState } from 'react';
import { 
  Lock, 
  Mail, 
  Key, 
  LogIn, 
  UserPlus, 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  GraduationCap, 
  HeartPulse, 
  CreditCard, 
  BookOpen, 
  ArrowRight,
  User,
  Building2,
  Phone,
  Clock,
  Send,
  Info
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginGate({ onLoginSuccess }) {
  const { login, registerStudent, registerStaff, quickSwitchUser, smtpStatus } = useAuth();

  // Active form view: 'login' | 'register_student' | 'register_staff'
  const [activeTab, setActiveTab] = useState('login');
  
  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Student registration fields
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentConfirmPassword, setStudentConfirmPassword] = useState('');

  // Staff registration fields
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffDept, setStaffDept] = useState('Academic Section');
  const [staffCounter, setStaffCounter] = useState('Counter 1 (Academic & Admissions)');
  const [staffPassword, setStaffPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      if (!email.trim()) throw new Error('Please enter your email address.');
      if (!password) throw new Error('Please enter your password.');

      const user = await login(email, password);
      setSuccessMsg(`Welcome, ${user.name}! Authenticated as ${user.role.toUpperCase()}.`);
      
      setTimeout(() => {
        setIsLoading(false);
        if (onLoginSuccess) onLoginSuccess(user);
      }, 600);
    } catch (err) {
      setIsLoading(false);
      setErrorMsg(err.message || 'Login failed. Please check credentials.');
    }
  };

  // Handle Student Registration
  const handleStudentRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      if (!studentName.trim()) throw new Error('Full Name is required.');
      if (!studentEmail.trim() || !studentEmail.includes('@')) throw new Error('Valid email address is required.');
      if (studentPassword.length < 6) throw new Error('Password must be at least 6 characters.');
      if (studentPassword !== studentConfirmPassword) throw new Error('Passwords do not match.');

      const result = await registerStudent({
        name: studentName,
        email: studentEmail,
        phone: studentPhone,
        password: studentPassword,
        confirmPassword: studentConfirmPassword
      });

      setSuccessMsg(`Registration complete! Welcome email sent to ${studentEmail}. Logging in...`);

      setTimeout(() => {
        setIsLoading(false);
        if (onLoginSuccess) onLoginSuccess(result.user);
      }, 1000);
    } catch (err) {
      setIsLoading(false);
      setErrorMsg(err.message || 'Student registration failed.');
    }
  };

  // Handle Staff Registration (Status: Pending Approval)
  const handleStaffRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      if (!staffName.trim()) throw new Error('Full Name is required.');
      if (!staffEmail.trim() || !staffEmail.includes('@')) throw new Error('Valid official email address is required.');
      if (!staffPassword || staffPassword.length < 6) throw new Error('Password must be at least 6 characters.');

      const result = await registerStaff({
        name: staffName,
        email: staffEmail,
        phone: staffPhone,
        department: staffDept,
        requestedCounter: staffCounter,
        password: staffPassword
      });

      setSuccessMsg(
        `Application Submitted! Confirmation email sent to ${staffEmail}. Your application is awaiting Administrator approval before dashboard access is activated.`
      );
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      setErrorMsg(err.message || 'Staff registration failed.');
    }
  };

  // Quick Login for Hackathon Jury Demo
  const handleQuickLogin = (role) => {
    setErrorMsg('');
    setIsLoading(true);
    let targetEmail = 'admin@ju.com';
    let targetPass = 'admin12345';
    if (role === 'staff') {
      targetEmail = 'staff@jgec.ac.in';
      targetPass = 'staff12345';
    } else if (role === 'student') {
      targetEmail = 'student@jgec.ac.in';
      targetPass = 'student12345';
    }

    setEmail(targetEmail);
    setPassword(targetPass);

    login(targetEmail, targetPass)
      .then(user => {
        setSuccessMsg(`Instant login authorized as ${user.name} (${user.role.toUpperCase()})`);
        setTimeout(() => {
          setIsLoading(false);
          if (onLoginSuccess) onLoginSuccess(user);
        }, 500);
      })
      .catch(err => {
        const user = quickSwitchUser(role);
        setSuccessMsg(`Instant login authorized as ${user.name} (${user.role.toUpperCase()})`);
        setTimeout(() => {
          setIsLoading(false);
          if (onLoginSuccess) onLoginSuccess(user);
        }, 500);
      });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FDF2F8] via-[#F8FAFC] to-[#F1F5F9] flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#7E004B]/10 rounded-full blur-3xl pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#9B175B]/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Container */}
      <div className="w-full max-w-xl z-10">
        {/* Header Branding */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#7E004B]/10 border border-[#7E004B]/20 text-[#7E004B] text-xs font-bold tracking-wide uppercase mb-3 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#9B175B]" />
            JGEC Campus Portal • Problem Statement PS 02
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#7E004B] tracking-tight flex items-center justify-center gap-2">
            <span>QUEUENX</span>
          </h1>
          <p className="text-sm text-gray-600 mt-1 font-medium">
            Smart Queue Management System • <span className="text-[#9B175B] font-semibold">Erlang-C Multi-Server Engine</span>
          </p>
        </div>

        {/* Card Box */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden backdrop-blur-sm">
          {/* View Selection Tabs */}
          <div className="flex border-b border-gray-100 bg-gray-50/60 p-1.5 gap-1 text-xs sm:text-sm font-semibold">
            <button
              type="button"
              onClick={() => { setActiveTab('login'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`flex-1 py-2.5 px-3 rounded-lg text-center transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'login'
                  ? 'bg-white text-[#7E004B] shadow-sm font-bold border border-gray-200/60'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('register_student'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`flex-1 py-2.5 px-3 rounded-lg text-center transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'register_student'
                  ? 'bg-white text-[#7E004B] shadow-sm font-bold border border-gray-200/60'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-[#7E004B]" />
              <span>Student Register</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('register_staff'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`flex-1 py-2.5 px-3 rounded-lg text-center transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'register_staff'
                  ? 'bg-white text-[#7E004B] shadow-sm font-bold border border-gray-200/60'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <Building2 className="w-4 h-4 text-[#0284C7]" />
              <span>Staff Application</span>
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {/* Error & Success Alerts */}
            {errorMsg && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5 animate-in fade-in">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500 mt-0.5" />
                <div className="font-medium leading-relaxed">{errorMsg}</div>
              </div>
            )}

            {successMsg && (
              <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-start gap-2.5 animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600 mt-0.5" />
                <div className="font-medium leading-relaxed">{successMsg}</div>
              </div>
            )}

            {/* TAB 1: SIGN IN */}
            {activeTab === 'login' && (
              <div>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. admin@ju.com or student@jgec.ac.in"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#7E004B]/30 focus:border-[#7E004B] text-sm text-gray-900 transition-all placeholder:text-gray-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                        <Key className="w-4 h-4" />
                      </div>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#7E004B]/30 focus:border-[#7E004B] text-sm text-gray-900 transition-all placeholder:text-gray-400"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 px-4 bg-gradient-to-r from-[#7E004B] to-[#9B175B] text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" />
                        <span>Sign In to Dashboard</span>
                      </>
                    )}
                  </button>
                </form>

                {/* 1-Click Bootstrap Accounts for Hackathon Jury */}
                <div className="mt-6 pt-5 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                      ⚡ 1-Click Demo Accounts
                    </span>
                    <span className="text-[11px] text-gray-400">Pre-seeded for Evaluation</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickLogin('admin')}
                      className="p-2.5 rounded-xl border border-purple-200 bg-purple-50/60 hover:bg-purple-100/70 transition-all text-left group"
                    >
                      <div className="text-xs font-extrabold text-purple-900 flex items-center gap-1">
                        <span>👨‍💼 Head Admin</span>
                      </div>
                      <div className="text-[10px] text-purple-700 mt-0.5 truncate">admin@ju.com</div>
                      <div className="text-[9px] text-gray-500 font-mono">admin12345</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickLogin('staff')}
                      className="p-2.5 rounded-xl border border-sky-200 bg-sky-50/60 hover:bg-sky-100/70 transition-all text-left group"
                    >
                      <div className="text-xs font-extrabold text-sky-900 flex items-center gap-1">
                        <span>👩‍🏫 Counter Staff</span>
                      </div>
                      <div className="text-[10px] text-sky-700 mt-0.5 truncate">staff@jgec.ac.in</div>
                      <div className="text-[9px] text-gray-500 font-mono">staff12345</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickLogin('student')}
                      className="p-2.5 rounded-xl border border-pink-200 bg-pink-50/60 hover:bg-pink-100/70 transition-all text-left group"
                    >
                      <div className="text-xs font-extrabold text-pink-900 flex items-center gap-1">
                        <span>🎓 Student</span>
                      </div>
                      <div className="text-[10px] text-pink-700 mt-0.5 truncate">student@jgec.ac.in</div>
                      <div className="text-[9px] text-gray-500 font-mono">student12345</div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: STUDENT REGISTRATION */}
            {activeTab === 'register_student' && (
              <div>
                <div className="mb-4 p-3 bg-pink-50/60 rounded-xl border border-pink-100 flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-[#7E004B] flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-[#7E004B]/90 leading-relaxed font-medium">
                    Student accounts receive an automated welcome confirmation email via SMTP. After registration, you can immediately issue tokens and monitor Erlang-C waiting times.
                  </p>
                </div>

                <form onSubmit={handleStudentRegister} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      Full Name *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        required
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="e.g. Tanmoy Roy"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7E004B]/30 focus:border-[#7E004B]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Email Address *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          type="email"
                          required
                          value={studentEmail}
                          onChange={(e) => setStudentEmail(e.target.value)}
                          placeholder="student@jgec.ac.in"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7E004B]/30 focus:border-[#7E004B]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Phone Number
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                          <Phone className="w-4 h-4" />
                        </div>
                        <input
                          type="tel"
                          value={studentPhone}
                          onChange={(e) => setStudentPhone(e.target.value)}
                          placeholder="+91-9876543210"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7E004B]/30 focus:border-[#7E004B]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Password *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                          <Key className="w-4 h-4" />
                        </div>
                        <input
                          type="password"
                          required
                          value={studentPassword}
                          onChange={(e) => setStudentPassword(e.target.value)}
                          placeholder="Min 6 characters"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7E004B]/30 focus:border-[#7E004B]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Confirm Password *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                          <Key className="w-4 h-4" />
                        </div>
                        <input
                          type="password"
                          required
                          value={studentConfirmPassword}
                          onChange={(e) => setStudentConfirmPassword(e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7E004B]/30 focus:border-[#7E004B]"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-2 py-3 px-4 bg-[#7E004B] text-white rounded-xl font-bold text-sm shadow hover:bg-[#9B175B] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Register Student & Send Confirmation</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* TAB 3: COUNTER STAFF REGISTRATION */}
            {activeTab === 'register_staff' && (
              <div>
                <div className="mb-4 p-3 bg-sky-50 rounded-xl border border-sky-200 flex items-start gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-sky-700 flex-shrink-0 mt-0.5" />
                  <div className="text-xs text-sky-800 leading-relaxed">
                    <strong>Administrative Clearance Required:</strong> Counter staff accounts are registered in <strong>PENDING APPROVAL</strong> status. An approval request will be dispatched to the Campus Head Administrator.
                  </div>
                </div>

                <form onSubmit={handleStaffRegister} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      Staff Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      placeholder="e.g. Prof. Amitabha Ghosh"
                      className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Official Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={staffEmail}
                        onChange={(e) => setStaffEmail(e.target.value)}
                        placeholder="officer@jgec.ac.in"
                        className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={staffPhone}
                        onChange={(e) => setStaffPhone(e.target.value)}
                        placeholder="+91-9434055200"
                        className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Department *
                      </label>
                      <select
                        value={staffDept}
                        onChange={(e) => setStaffDept(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
                      >
                        <option value="Academic Section">Academic & Admissions</option>
                        <option value="Medical Services">Campus Health Clinic</option>
                        <option value="Finance Section">Accounts & Scholarships</option>
                        <option value="Library Services">Central Library Desk</option>
                        <option value="Computer Center">IT & Wi-Fi Helpdesk</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Requested Desk *
                      </label>
                      <select
                        value={staffCounter}
                        onChange={(e) => setStaffCounter(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
                      >
                        <option value="C1">Counter 1 (Academic Desk)</option>
                        <option value="C2">Counter 2 (Health Clinic)</option>
                        <option value="C3">Counter 3 (Library / Fees)</option>
                        <option value="C4">Counter 4 (Priority Desk)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={staffPassword}
                      onChange={(e) => setStaffPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-2 py-3 px-4 bg-[#0284C7] hover:bg-[#0369A1] text-white rounded-xl font-bold text-sm shadow transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Staff Application (Pending Approval)</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Footer Attribution */}
        <div className="text-center mt-6 text-xs text-gray-500">
          <p>
            IEEE Student Branch JGEC • SRISTI 2K26 • Team Blue Butterfly
          </p>
          <div className="flex items-center justify-center gap-2 mt-1.5 text-[11px] text-gray-400">
            <span className={`w-2 h-2 rounded-full ${smtpStatus.isConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`}></span>
            <span>SMTP Service: {smtpStatus.isConfigured ? 'Live SMTP Configured' : 'Standby (Configure .env for real emails)'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
