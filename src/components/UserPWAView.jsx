import React, { useState, useEffect } from 'react';
import { 
  CAMPUS_SERVICES, 
  useQueue 
} from '../context/QueueContext';
import { useAuth } from '../context/AuthContext';
import { 
  QrCode, 
  Clock, 
  Users, 
  Bell, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  MapPin, 
  RotateCcw, 
  Star, 
  ChevronRight, 
  Smartphone,
  Info,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  CreditCard,
  BookOpen,
  Utensils,
  Wifi,
  Mail,
  Calculator,
  XCircle
} from 'lucide-react';

const ICON_MAP = {
  GraduationCap,
  HeartPulse,
  CreditCard,
  BookOpen,
  Utensils,
  Wifi
};

export default function UserPWAView() {
  const { 
    tokens, 
    counters, 
    myTokenId, 
    setMyTokenId, 
    getQueuePosition, 
    getNowServingToken,
    calculateErlangCWaitETA,
    getErlangCBreakdown,
    joinQueue, 
    rejoinQueue,
    startServingToken,
    cancelToken,
    submitFeedback
  } = useQueue();

  const { currentUser, addAuditLog } = useAuth();

  // State for booking a new token
  const [selectedServiceId, setSelectedServiceId] = useState('ADM');
  const [studentName, setStudentName] = useState(currentUser?.name || '');
  const [studentEmail, setStudentEmail] = useState(currentUser?.email || '');
  const [studentPhone, setStudentPhone] = useState(currentUser?.phone || '');
  const [isPriority, setIsPriority] = useState(false);
  const [priorityReason, setPriorityReason] = useState('Differently-Abled / Mobility Need');
  const [isBookingMode, setIsBookingMode] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showErlangModal, setShowErlangModal] = useState(false);

  // Post-service feedback
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Grace timer countdown for called token
  const [graceRemainingSeconds, setGraceRemainingSeconds] = useState(120);

  // Current active user token object
  const currentToken = tokens.find(t => t.id === myTokenId);
  const activeService = currentToken 
    ? CAMPUS_SERVICES.find(s => s.id === currentToken.serviceId) 
    : CAMPUS_SERVICES.find(s => s.id === selectedServiceId);

  // Queue analytics for current token
  const { position, totalWaiting, isNext, isNear } = getQueuePosition(myTokenId);
  const nowServingId = currentToken ? getNowServingToken(currentToken.serviceId) : 'A-039';
  const assignedCounter = currentToken && currentToken.counterId 
    ? counters.find(c => c.id === currentToken.counterId) 
    : null;

  // Real-time Erlang-C ETA calculation
  const dynamicWaitMinutes = currentToken 
    ? calculateErlangCWaitETA(currentToken.id, tokens, counters) 
    : 6;

  const erlangBreakdown = currentToken ? getErlangCBreakdown(currentToken.id) : null;

  // Grace timer countdown effect when called
  useEffect(() => {
    if (currentToken && currentToken.status === 'called' && currentToken.gracePeriodExpiresAt) {
      const interval = setInterval(() => {
        const remaining = Math.max(
          0,
          Math.floor((new Date(currentToken.gracePeriodExpiresAt).getTime() - Date.now()) / 1000)
        );
        setGraceRemainingSeconds(remaining);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [currentToken]);

  const handleJoinQueue = async (e) => {
    e.preventDefault();
    const studentDisplayName = studentName.trim() || currentUser?.name || 'Joydeep Roy';
    const emailToUse = studentEmail.trim() || currentUser?.email || 'student@jgec.ac.in';

    const token = await joinQueue({
      serviceId: selectedServiceId,
      studentName: studentDisplayName,
      studentEmail: emailToUse,
      phone: studentPhone.trim() || undefined,
      isPriority,
      priorityReason: isPriority ? priorityReason : ''
    });

    if (addAuditLog) {
      addAuditLog(
        'TOKEN_ISSUED',
        `Virtual Token ${token?.id || 'new'} issued to ${studentDisplayName} (${emailToUse}) for ${selectedServiceId} (Priority: ${isPriority ? 'YES' : 'NO'}). Confirmation email sent via SMTP.`,
        'Queue Lifecycle'
      );
    }

    setIsBookingMode(false);
  };

  const handleCancelMyToken = async () => {
    if (!currentToken) return;
    if (confirm(`Are you sure you want to cancel Token ${currentToken.id}? You will receive an official cancellation confirmation email.`)) {
      await cancelToken(currentToken.id);
      setIsBookingMode(true);
    }
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (currentToken) {
      submitFeedback(currentToken.id, rating, feedbackComment);
      setFeedbackSubmitted(true);
      setTimeout(() => setFeedbackSubmitted(false), 3000);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-5 animate-slide-up pb-12">

      {/* PWA Phone Header Simulation Banner */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-[#7E004B] font-bold text-xs">
            📱
          </div>
          <div>
            <h3 className="text-xs font-bold text-gray-800">QUEUENX Student PWA</h3>
            <p className="text-[11px] text-gray-500">Virtual Tokens · Erlang-C Waiting Time · SMTP Alerts</p>
          </div>
        </div>

        <button
          onClick={() => setIsBookingMode(!isBookingMode)}
          className="text-xs font-semibold px-3 py-1.5 rounded-full bg-pink-50 text-[#7E004B] border border-pink-200 hover:bg-pink-100 transition"
        >
          {isBookingMode ? 'View Active Token' : '+ Issue Token'}
        </button>
      </div>

      {/* =================================================================== */}
      {/* CASE A: BOOKING FORM (Select Service, Priority Lane, Generate Token) */}
      {/* =================================================================== */}
      {isBookingMode || !currentToken ? (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 space-y-6">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-[#9B175B] uppercase bg-pink-50 px-2.5 py-0.5 rounded-full border border-pink-200">
              Virtual Queue Ticket
            </span>
            <h2 className="text-xl font-extrabold text-[#7E004B] mt-1">
              Select Campus Section
            </h2>
            <p className="text-xs text-gray-500">
              Join the virtual queue with instant Erlang-C mathematical wait estimation and SMTP email updates.
            </p>
          </div>

          <form onSubmit={handleJoinQueue} className="space-y-4">
            {/* Service Selection Cards */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 block">
                Choose Department / Counter
              </label>
              <div className="grid grid-cols-1 gap-2">
                {CAMPUS_SERVICES.map((s) => {
                  const Icon = ICON_MAP[s.icon] || GraduationCap;
                  const waitingCount = tokens.filter(t => t.status === 'waiting' && t.serviceId === s.id).length;
                  const isSelected = selectedServiceId === s.id;

                  return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => setSelectedServiceId(s.id)}
                      className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between ${
                        isSelected
                          ? 'border-[#7E004B] bg-pink-50/60 shadow-sm ring-1 ring-[#7E004B]'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: s.bgColor, color: s.color }}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-gray-800">{s.name}</div>
                          <div className="text-[11px] text-gray-500">{s.department} · ~{s.avgServiceTimeMinutes}m / student</div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 block">
                          {waitingCount} waiting
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Student Info Inputs */}
            <div className="space-y-3 pt-2 border-t border-gray-100">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Student Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Joydeep Roy"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#7E004B]/20 focus:border-[#7E004B]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 flex items-center justify-between mb-1">
                  <span>Student Email (for Instant Turn & Call Notifications) *</span>
                  <span className="text-[10px] text-pink-700 font-semibold flex items-center gap-1">
                    <Mail className="w-3 h-3 text-[#7E004B]" />
                    <span>Real SMTP</span>
                  </span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. student@jgec.ac.in"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#7E004B]/20 focus:border-[#7E004B]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 flex items-center justify-between mb-1">
                  <span>Mobile Phone Number</span>
                  <span className="text-[10px] text-gray-400 font-normal flex items-center space-x-0.5">
                    <ShieldCheck className="w-3 h-3 text-emerald-500" />
                    <span>Hashed for privacy</span>
                  </span>
                </label>
                <input
                  type="tel"
                  placeholder="+91-9876543210"
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#7E004B]/20 focus:border-[#7E004B] font-mono"
                />
              </div>

              {/* Priority Lane Toggle */}
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                <label className="flex items-start space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPriority}
                    onChange={(e) => setIsPriority(e.target.checked)}
                    className="mt-0.5 rounded text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-amber-900 block">
                      Priority Lane Access (Elderly / Medical / Differently-Abled)
                    </span>
                    <span className="text-[11px] text-amber-800/80 leading-tight block">
                      Expedited routing to Counter 4 under Inclusive Campus guidelines.
                    </span>
                  </div>
                </label>

                {isPriority && (
                  <select
                    value={priorityReason}
                    onChange={(e) => setPriorityReason(e.target.value)}
                    className="w-full text-xs p-2 rounded-xl bg-white border border-amber-300 text-gray-800"
                  >
                    <option value="Differently-Abled / Mobility Need">Differently-Abled / Mobility Need</option>
                    <option value="Senior Citizen / Guardian">Senior Citizen / Guardian</option>
                    <option value="Campus Clinic Acute Emergency">Campus Health Clinic Urgent</option>
                    <option value="Faculty / Official Delegation">Faculty & Official Clearance</option>
                  </select>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#7E004B] to-[#9B175B] text-white font-bold text-sm shadow hover:opacity-95 transition flex items-center justify-center space-x-2"
            >
              <span>Generate Virtual Token & Dispatch Email</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (

        /* =================================================================== */
        /* CASE B: EXACT LIVE STATUS TOKEN CARD FROM SLIDE 3 & SLIDE 7         */
        /* =================================================================== */
        <div className="space-y-4">

          {/* Dynamic Status Alert Banner */}
          {currentToken.status === 'called' ? (
            <div className="p-4 rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg space-y-2 animate-pulse">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-white animate-ping" />
                <h4 className="font-extrabold text-lg tracking-wide">
                  YOUR TURN HAS ARRIVED!
                </h4>
              </div>
              <p className="text-xs text-teal-100 font-medium">
                Proceed immediately to <strong className="text-white underline">{assignedCounter ? assignedCounter.name : 'Counter 1'}</strong>.
              </p>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-white/20">
                <span>Grace Period Countdown:</span>
                <span className="font-mono font-bold bg-white/20 px-2 py-0.5 rounded">
                  {Math.floor(graceRemainingSeconds / 60)}:{(graceRemainingSeconds % 60).toString().padStart(2, '0')}
                </span>
              </div>
              <button
                onClick={() => startServingToken(currentToken.id)}
                className="w-full py-2 rounded-xl bg-white text-emerald-800 font-bold text-xs hover:bg-teal-50 transition shadow-sm mt-1"
              >
                I Have Reached The Counter
              </button>
            </div>
          ) : currentToken.status === 'serving' ? (
            <div className="p-4 rounded-3xl bg-blue-600 text-white shadow space-y-1">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-cyan-300 animate-spin" />
                <h4 className="font-bold text-sm">Now Being Served</h4>
              </div>
              <p className="text-xs text-blue-100">
                You are currently at <strong className="text-white">{assignedCounter ? assignedCounter.name : 'Counter'}</strong>. Have your documents ready.
              </p>
            </div>
          ) : isNear ? (
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-amber-200" />
                <span className="text-xs font-bold tracking-wide">
                  Your turn is near! (Within 3 positions)
                </span>
              </div>
              <span className="text-[11px] font-mono bg-white/20 px-2 py-0.5 rounded-full font-bold">
                Get Ready
              </span>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Relax remotely. We will dispatch an email when your turn is called.</span>
              </div>
            </div>
          )}

          {/* Master Virtual Token Card (Exact Style from Slide 3 & Slide 7) */}
          <div className="bg-white rounded-3xl shadow-md overflow-hidden border border-gray-200">
            {/* Card Header Strip */}
            <div className="bg-[#7E004B] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-pink-200 font-bold block">
                  QUEUENX • JGEC SMART CAMPUS
                </span>
                <span className="font-extrabold text-base text-white">
                  {activeService ? activeService.name : 'Campus Desk'}
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-pink-200">
                <Bell className="w-4 h-4" />
              </div>
            </div>

            {/* Token Body Content */}
            <div className="p-6 space-y-6">
              
              {/* Giant Token Identifier Display */}
              <div className="text-center bg-gradient-to-b from-pink-50/50 to-white p-5 rounded-3xl border border-pink-100 shadow-inner">
                <div className="text-xs font-mono font-bold text-[#9B175B] uppercase tracking-wider mb-1">
                  YOUR VIRTUAL TOKEN
                </div>
                <div className="font-black text-5xl sm:text-6xl text-[#7E004B] tracking-tight">
                  {currentToken.id}
                </div>
                <div className="mt-2 text-xs text-gray-500 font-medium">
                  {currentToken.studentName} · {currentToken.phoneHashed || currentToken.phone || '+91-98****5520'}
                </div>
                {currentToken.isPriority && (
                  <span className="inline-block mt-2 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                    ⭐ Priority Lane: {currentToken.priorityReason || 'Special Category'}
                  </span>
                )}
              </div>

              {/* 3 Metrics Row: Position, Est. Wait (Erlang-C), Now Serving */}
              <div className="grid grid-cols-3 gap-2 text-center">
                {/* 1. Position in queue */}
                <div className="bg-pink-50/80 p-3 rounded-2xl border border-pink-200/80">
                  <span className="text-[10px] font-semibold text-gray-500 block">Position in queue</span>
                  <span className="font-extrabold text-xl text-[#7E004B]">
                    {position > 0 ? (
                      position === 1 ? '1st (Next!)' : position === 2 ? '2nd' : position === 3 ? '3rd' : `${position}th`
                    ) : (
                      currentToken.status === 'serving' ? 'At Desk' : 'Called'
                    )}
                  </span>
                </div>

                {/* 2. Estimated wait (Erlang-C) */}
                <div 
                  onClick={() => setShowErlangModal(true)}
                  className="bg-pink-50/80 p-3 rounded-2xl border border-pink-200/80 cursor-pointer hover:bg-pink-100/70 transition"
                  title="Click to view Erlang-C mathematical formula breakdown"
                >
                  <span className="text-[10px] font-semibold text-gray-500 block flex items-center justify-center gap-0.5">
                    <span>Est. wait</span>
                    <Info size={11} className="text-[#7E004B]" />
                  </span>
                  <span className="font-extrabold text-xl text-[#7E004B]">
                    {currentToken.status === 'serving' ? '0 min' : `≈ ${dynamicWaitMinutes} min`}
                  </span>
                  <span className="text-[9px] text-[#9B175B] font-mono block">Erlang-C M/M/c</span>
                </div>

                {/* 3. Now serving */}
                <div className="bg-pink-50/80 p-3 rounded-2xl border border-pink-200/80">
                  <span className="text-[10px] font-semibold text-gray-500 block">Now serving</span>
                  <span className="font-extrabold text-xl text-gray-800">
                    {nowServingId}
                  </span>
                </div>
              </div>

              {/* Email Notification Assurance Pill */}
              <div className="p-3 bg-purple-50 rounded-2xl border border-purple-100 text-xs text-purple-900 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-purple-700 flex-shrink-0" />
                  <span className="text-[11px] leading-tight">
                    Alerts dispatched to: <strong>{currentToken.studentEmail || currentUser?.email || 'Registered Email'}</strong>
                  </span>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  SMTP Live
                </span>
              </div>

              {/* Live Progress Bar to Front of Queue */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-medium text-gray-500">
                  <span>Queue Progress</span>
                  <span>
                    {position > 0 ? `${totalWaiting - position + 1} of ${totalWaiting} ahead` : 'Active Turn'}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                  <div 
                    className="h-full bg-gradient-to-r from-[#7E004B] to-[#9B175B] transition-all duration-500 rounded-full"
                    style={{ 
                      width: position > 0 
                        ? `${Math.max(10, Math.min(100, ((totalWaiting - position + 1) / Math.max(1, totalWaiting)) * 100))}%` 
                        : '100%' 
                    }}
                  />
                </div>
              </div>

              {/* QR Code Graphic & Toggle */}
              <div className="border-t border-dashed border-gray-200 pt-5 text-center space-y-3">
                <div className="flex justify-center">
                  <div className="h-10 flex items-center space-x-1 opacity-80">
                    {[3,1,2,4,1,3,2,1,4,2,3,1,2,4,1,3,2,1,4,2,3,1,2].map((w, i) => (
                      <div 
                        key={i} 
                        className="bg-gray-900 h-full" 
                        style={{ width: `${w * 2}px` }} 
                      />
                    ))}
                  </div>
                </div>
                <div className="text-[10px] font-mono tracking-widest text-gray-400">
                  *QUEUENX-{currentToken.id}-JGEC*
                </div>

                <div className="flex justify-center space-x-2 pt-1">
                  <button
                    onClick={() => setShowQRModal(!showQRModal)}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition flex items-center space-x-1"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>{showQRModal ? 'Hide QR Code' : 'Show Verification QR'}</span>
                  </button>

                  <button
                    onClick={() => setShowErlangModal(true)}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full bg-pink-50 hover:bg-pink-100 text-[#7E004B] transition flex items-center space-x-1 border border-pink-200"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    <span>Erlang-C Math</span>
                  </button>
                </div>

                {/* QR Code expansion */}
                {showQRModal && (
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 flex flex-col items-center space-y-2 animate-slide-up">
                    <div className="w-36 h-36 bg-white p-2 rounded-xl shadow-sm border flex items-center justify-center">
                      <div className="grid grid-cols-6 gap-1 w-full h-full p-2">
                        {Array.from({ length: 36 }).map((_, i) => (
                          <div 
                            key={i} 
                            className={`rounded-sm ${
                              (i % 2 === 0 || i % 7 === 0 || i < 6 || i > 30) ? 'bg-gray-900' : 'bg-transparent'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-gray-500">
                      Scan at counter terminal to verify
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons for User */}
              <div className="pt-2 flex flex-col sm:flex-row gap-2">
                {currentToken.status === 'skipped' ? (
                  <button
                    onClick={() => rejoinQueue(currentToken.id)}
                    className="w-full py-2.5 rounded-xl bg-amber-500 text-white font-bold text-xs hover:bg-amber-600 transition flex items-center justify-center space-x-1.5 shadow-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Rejoin Queue (No-Show Grace)</span>
                  </button>
                ) : null}

                {/* Cancel Token Button */}
                {currentToken.status === 'waiting' && (
                  <button
                    onClick={handleCancelMyToken}
                    className="w-full py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs transition border border-red-200 flex items-center justify-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4 text-red-500" />
                    <span>Cancel Token & Send Notification</span>
                  </button>
                )}

                <button
                  onClick={() => setIsBookingMode(true)}
                  className="w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs transition"
                >
                  Book Another Campus Desk
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* ERLANG-C MATHEMATICAL BREAKDOWN MODAL                                */}
      {/* =================================================================== */}
      {showErlangModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-pink-100 text-[#7E004B] flex items-center justify-center font-bold">
                  <Calculator size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900">Erlang-C Queue Model</h3>
                  <p className="text-[11px] text-gray-500">Wait-time derivation for Token {currentToken?.id}</p>
                </div>
              </div>
              <button
                onClick={() => setShowErlangModal(false)}
                className="text-gray-400 hover:text-gray-600 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-pink-50/60 rounded-2xl border border-pink-100 text-xs text-gray-700 font-mono space-y-1.5">
              <div className="font-bold text-[#7E004B] text-[11px] uppercase">Mathematical Formulation:</div>
              <div>W_q = P_wait / (c·μ - λ)</div>
              <div>P_wait = [ (λ/μ)^c / c!(1-ρ) ] / [ Σ (λ/μ)^n/n! + ... ]</div>
              <div>ρ = λ / (c·μ) &lt; 1</div>
            </div>

            {erlangBreakdown && (
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-gray-100">
                  <span className="text-gray-500">Queue Position:</span>
                  <span className="font-bold text-gray-800">#{erlangBreakdown.breakdown.position} ({erlangBreakdown.breakdown.peopleAhead} ahead)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-100">
                  <span className="text-gray-500">Active Counters (c):</span>
                  <span className="font-bold text-gray-800">{erlangBreakdown.breakdown.activeCounters} desk(s)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-100">
                  <span className="text-gray-500">Counter Desk Utilization (ρ):</span>
                  <span className="font-bold text-gray-800">{erlangBreakdown.breakdown.utilizationPercent}%</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-100">
                  <span className="text-gray-500">Probability of Wait (P_wait):</span>
                  <span className="font-bold text-gray-800">{erlangBreakdown.breakdown.probabilityWaitPercent}%</span>
                </div>
                <div className="flex justify-between py-1 font-bold text-sm text-[#7E004B]">
                  <span>Total Expected Wait:</span>
                  <span>≈ {erlangBreakdown.minutes} minutes</span>
                </div>
              </div>
            )}

            <button
              onClick={() => setShowErlangModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#7E004B] text-white font-bold text-xs"
            >
              Close Mathematical Derivation
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
