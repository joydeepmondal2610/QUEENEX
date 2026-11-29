import React, { useState } from 'react';
import { 
  X, 
  LogIn, 
  UserPlus, 
  Mail, 
  Lock, 
  User, 
  ShieldCheck, 
  Building2, 
  GraduationCap, 
  CheckCircle2, 
  AlertCircle,
  Sparkles,
  ArrowRight,
  BadgeCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ isOpen, onClose, initialTab = 'login' }) {
  const { login, register, quickSwitchUser } = useAuth();
  
  const [tab, setTab] = useState(initialTab); // 'login' | 'register'
  
  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Register State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('student'); // 'student' | 'admin' | 'staff'
  const [regIdNumber, setRegIdNumber] = useState('');
  const [regDept, setRegDept] = useState('Computer Science & Engineering');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      if (!loginEmail) throw new Error('Please enter your email address.');
      const user = login(loginEmail, loginPassword);
      setSuccessMsg(`Welcome back, ${user.name}!`);
      setTimeout(() => {
        onClose();
        setSuccessMsg('');
      }, 1000);
    } catch (err) {
      setErrorMsg(err.message || 'Login failed.');
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      if (!regName.trim()) throw new Error('Please enter your full name.');
      if (!regEmail.trim()) throw new Error('Please enter a valid email address.');
      if (!regEmail.includes('@')) throw new Error('Email must contain @.');

      const newUser = register({
        name: regName,
        email: regEmail,
        password: regPassword || 'pass123',
        role: regRole,
        studentId: regIdNumber,
        department: regDept
      });

      setSuccessMsg(`Registration successful! Logged in as ${newUser.name} (${newUser.role.toUpperCase()}).`);
      setTimeout(() => {
        onClose();
        setSuccessMsg('');
      }, 1200);
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed.');
    }
  };

  const handleQuickSelect = (role) => {
    setErrorMsg('');
    const user = quickSwitchUser(role);
    setSuccessMsg(`Switched to ${user.name} (${user.role.toUpperCase()})`);
    setTimeout(() => {
      onClose();
      setSuccessMsg('');
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Top Header */}
        <div className="bg-gradient-to-r from-[#7E004B] via-[#9B175B] to-[#7E004B] text-white p-6 relative">
          <button 
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X size={18} />
          </button>
          
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-white/20 text-pink-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              TokenFlow Access Control
            </span>
          </div>

          <h2 className="text-2xl font-black tracking-tight text-white">
            {tab === 'login' ? 'Sign In to TokenFlow' : 'Register Campus Account'}
          </h2>
          <p className="text-xs text-pink-100/90 mt-1">
            {tab === 'login' 
              ? 'Access your personal virtual token history and campus queue alerts' 
              : 'Join the smart queue network as a Student, Staff, or Campus Head'}
          </p>
        </div>

        {/* 1-Click Quick Demo Login Switcher */}
        <div className="bg-pink-50/70 p-3.5 border-b border-pink-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#7E004B] flex items-center gap-1">
              <Sparkles size={12} className="text-amber-500 fill-amber-500" />
              1-Click Demo Accounts (Fast Testing):
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickSelect('admin')}
              className="p-2 rounded-xl bg-white border border-pink-200 hover:border-[#7E004B] hover:shadow-sm text-left transition flex flex-col group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-purple-700 uppercase">Head Admin</span>
                <span>👨‍💼</span>
              </div>
              <span className="text-xs font-bold text-gray-900 group-hover:text-[#7E004B] truncate mt-0.5">Prof. Mukherjee</span>
              <span className="text-[9px] text-gray-600 font-mono truncate">admin@jgec.ac.in</span>
            </button>

            <button
              onClick={() => handleQuickSelect('staff')}
              className="p-2 rounded-xl bg-white border border-pink-200 hover:border-[#7E004B] hover:shadow-sm text-left transition flex flex-col group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-emerald-700 uppercase">Staff / Agent</span>
                <span>👩‍🏫</span>
              </div>
              <span className="text-xs font-bold text-gray-900 group-hover:text-[#7E004B] truncate mt-0.5">Dr. P. Sen</span>
              <span className="text-[9px] text-gray-600 font-mono truncate">staff@jgec.ac.in</span>
            </button>

            <button
              onClick={() => handleQuickSelect('student')}
              className="p-2 rounded-xl bg-white border border-pink-200 hover:border-[#7E004B] hover:shadow-sm text-left transition flex flex-col group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-pink-700 uppercase">Student User</span>
                <span>🎓</span>
              </div>
              <span className="text-xs font-bold text-gray-900 group-hover:text-[#7E004B] truncate mt-0.5">Joydeep Roy</span>
              <span className="text-[9px] text-gray-600 font-mono truncate">student@jgec.ac.in</span>
            </button>
          </div>
        </div>

        {/* Tab Toggle */}
        <div className="flex border-b border-gray-200 bg-gray-50/50 p-2">
          <button
            onClick={() => { setTab('login'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${
              tab === 'login'
                ? 'bg-white text-[#7E004B] shadow-sm border border-gray-200'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <LogIn size={14} />
            Sign In with Email
          </button>
          <button
            onClick={() => { setTab('register'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${
              tab === 'register'
                ? 'bg-white text-[#7E004B] shadow-sm border border-gray-200'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <UserPlus size={14} />
            Register New Account
          </button>
        </div>

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="m-4 mb-0 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0 text-red-500" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="m-4 mb-0 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form Content */}
        <div className="p-6">
          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="student@jgec.ac.in or admin@jgec.ac.in"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#7E004B] focus:ring-2 focus:ring-[#7E004B]/20 text-xs text-gray-900 placeholder:text-gray-400 outline-none transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="•••••••• (e.g. student123 or admin123)"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#7E004B] focus:ring-2 focus:ring-[#7E004B]/20 text-xs text-gray-900 placeholder:text-gray-400 outline-none transition"
                  />
                </div>
                <div className="flex justify-between items-center mt-1 text-[11px] text-gray-600">
                  <span>Default passwords: <code className="bg-gray-100 px-1 py-0.5 rounded">student123</code> / <code className="bg-gray-100 px-1 py-0.5 rounded">admin123</code></span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#7E004B] to-[#9B175B] text-white font-bold text-xs hover:opacity-95 transition shadow-lg shadow-pink-900/10 flex items-center justify-center gap-1.5"
              >
                <LogIn size={15} />
                Sign In to Account
              </button>

              <div className="text-center pt-2">
                <span className="text-xs text-gray-600">Don't have a campus login? </span>
                <button
                  type="button"
                  onClick={() => { setTab('register'); setErrorMsg(''); }}
                  className="text-xs font-bold text-[#7E004B] hover:underline"
                >
                  Register Here
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Sourav Karmakar"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:border-[#7E004B] focus:ring-2 focus:ring-[#7E004B]/20 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Campus Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="e.g. sourav@jgec.ac.in"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:border-[#7E004B] focus:ring-2 focus:ring-[#7E004B]/20 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Assign Role
                  </label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:border-[#7E004B] outline-none bg-white font-medium"
                  >
                    <option value="student">🎓 Student / Visitor</option>
                    <option value="staff">👩‍🏫 Counter Staff</option>
                    <option value="admin">👨‍💼 Campus Head / Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Roll / ID Number
                  </label>
                  <input
                    type="text"
                    value={regIdNumber}
                    onChange={(e) => setRegIdNumber(e.target.value)}
                    placeholder="JGEC/2026/..."
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:border-[#7E004B] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Department / Section
                </label>
                <select
                  value={regDept}
                  onChange={(e) => setRegDept(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:border-[#7E004B] outline-none bg-white"
                >
                  <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Electronics & Communication Engg">Electronics & Communication Engg</option>
                  <option value="Electrical Engineering">Electrical Engineering</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="Civil Engineering">Civil Engineering</option>
                  <option value="Central Administration">Central Administration</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Create a password"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:border-[#7E004B] outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7E004B] to-[#9B175B] text-white font-bold text-xs hover:opacity-95 transition shadow-md shadow-pink-900/10 flex items-center justify-center gap-1.5 mt-2"
              >
                <UserPlus size={15} />
                Register Campus Account
              </button>

              <div className="text-center pt-1">
                <span className="text-xs text-gray-600">Already registered? </span>
                <button
                  type="button"
                  onClick={() => { setTab('login'); setErrorMsg(''); }}
                  className="text-xs font-bold text-[#7E004B] hover:underline"
                >
                  Sign In
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
