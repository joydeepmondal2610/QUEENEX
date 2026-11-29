import React, { useState } from 'react';
import { 
  useQueue, 
  CAMPUS_SERVICES 
} from '../context/QueueContext';
import { useAuth } from '../context/AuthContext';
import { 
  Volume2, 
  CheckCircle2, 
  UserX, 
  ArrowRight, 
  Pause, 
  Play, 
  RotateCcw, 
  ArrowRightLeft, 
  PlusCircle, 
  Clock, 
  Users, 
  ShieldAlert, 
  SlidersHorizontal,
  Flame,
  Search,
  Check,
  Mail,
  Send,
  Sparkles
} from 'lucide-react';

export default function AdminConsoleView() {
  const { 
    tokens, 
    counters, 
    callNextToken, 
    recallToken, 
    startServingToken,
    completeToken, 
    skipToken, 
    transferToken,
    toggleCounterStatus,
    joinQueue 
  } = useQueue();

  const { currentUser, addAuditLog, smtpStatus } = useAuth();

  // Selected counter tab
  const [selectedCounterId, setSelectedCounterId] = useState('C1');
  const [searchQuery, setSearchQuery] = useState('');
  const [showManualAddModal, setShowManualAddModal] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualServiceId, setManualServiceId] = useState('ADM');
  const [manualIsPriority, setManualIsPriority] = useState(false);
  const [callSuccessBanner, setCallSuccessBanner] = useState('');

  const activeCounter = counters.find(c => c.id === selectedCounterId) || counters[0];

  // Tokens currently waiting for this counter's assigned services
  const waitingTokens = tokens.filter(
    t => t.status === 'waiting' && activeCounter.serviceIds.includes(t.serviceId)
  ).sort((a, b) => {
    if (a.isPriority && !b.isPriority) return -1;
    if (!a.isPriority && b.isPriority) return 1;
    return new Date(a.createdAt) - new Date(b.createdAt);
  });

  // Current active token at this counter
  const activeToken = tokens.find(
    t => t.counterId === activeCounter.id && (t.status === 'called' || t.status === 'serving')
  );

  // Recently completed or skipped tokens
  const historyTokens = tokens.filter(
    t => t.counterId === activeCounter.id && (t.status === 'completed' || t.status === 'skipped')
  ).slice(-6).reverse();

  const handleCallNext = async () => {
    const nextToken = await callNextToken(activeCounter.id);
    if (nextToken) {
      setCallSuccessBanner(`Token ${nextToken.id} Called! Live email notification dispatched via SMTP.`);
      setTimeout(() => setCallSuccessBanner(''), 4500);
    }
  };

  const handleComplete = (tokenId) => {
    completeToken(tokenId, activeCounter.id);
    if (addAuditLog) {
      addAuditLog(
        'TOKEN_SERVED',
        `Token ${tokenId} finished transaction at ${activeCounter.name}.`,
        'Queue Lifecycle'
      );
    }
  };

  const handleSkip = (tokenId) => {
    skipToken(tokenId, activeCounter.id);
    if (addAuditLog) {
      addAuditLog(
        'TOKEN_SKIPPED',
        `Token ${tokenId} skipped as No-Show at ${activeCounter.name}.`,
        'Queue Lifecycle'
      );
    }
  };

  const handleManualAddSubmit = async (e) => {
    e.preventDefault();
    await joinQueue({
      serviceId: manualServiceId,
      studentName: manualName || 'Walk-in Desk Student',
      studentEmail: manualEmail || undefined,
      phone: manualPhone || undefined,
      isPriority: manualIsPriority,
      priorityReason: manualIsPriority ? 'Operator Expedited' : ''
    });
    setManualName('');
    setManualEmail('');
    setManualPhone('');
    setManualIsPriority(false);
    setShowManualAddModal(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-slide-up pb-12">
      
      {/* Top Console Info Header */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-pink-100 text-[#7E004B] border border-pink-200">
              Counter Staff Console
            </span>
            <span className="text-xs text-gray-400">|</span>
            <span className="text-xs text-gray-600 font-medium">QUEUENX Smart Campus Desk</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#7E004B] mt-1">
            Service Desk Command Center
          </h2>
        </div>

        {/* Counter Switching Tabs */}
        <div className="flex items-center space-x-1.5 overflow-x-auto p-1 bg-gray-100 rounded-2xl">
          {counters.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCounterId(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 whitespace-nowrap ${
                selectedCounterId === c.id
                  ? 'bg-white text-[#7E004B] shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${c.status === 'active' ? 'bg-emerald-500' : 'bg-amber-400'}`} />
              <span>{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Instant Notification Banner when Call Next is triggered */}
      {callSuccessBanner && (
        <div className="p-3.5 rounded-2xl bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center justify-between shadow-md animate-in fade-in">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-emerald-200" />
            <span>{callSuccessBanner}</span>
          </div>
          <button onClick={() => setCallSuccessBanner('')} className="text-white text-xs opacity-80 hover:opacity-100">✕</button>
        </div>
      )}

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT 2 COLUMNS: ACTIVE COUNTER CONTROLS & CURRENT TOKEN */}
        <div className="lg:col-span-2 space-y-6">

          {/* Active Counter Header Card */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="font-black text-2xl text-gray-900">
                    {activeCounter.name} · {activeCounter.label}
                  </h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    activeCounter.status === 'active' 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}>
                    {activeCounter.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Operator: <strong className="text-gray-800">{activeCounter.staffName}</strong> · Desks: {activeCounter.serviceIds.join(', ')}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleCounterStatus(activeCounter.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center space-x-1.5 ${
                    activeCounter.status === 'active'
                      ? 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  {activeCounter.status === 'active' ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause Desk</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Resume Desk</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Currently Called / Serving Token Section */}
            {activeToken ? (
              <div className="bg-gradient-to-br from-pink-50/50 to-white p-6 rounded-3xl border border-pink-100 shadow space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-xs font-mono font-bold text-[#9B175B] uppercase tracking-wider">
                      {activeToken.status === 'called' ? 'TOKEN CALLED — WAITING FOR STUDENT ARRIVAL' : 'CURRENTLY SERVING AT COUNTER'}
                    </span>
                  </div>

                  {activeToken.isPriority && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                      ⭐ Priority Case
                    </span>
                  )}
                </div>

                {/* Big Token Number & Student Info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="font-black text-6xl text-[#7E004B] tracking-tight">
                      {activeToken.id}
                    </div>
                    <div className="text-sm font-bold text-gray-900 mt-1">
                      {activeToken.studentName}
                    </div>
                    <div className="text-xs text-gray-500 font-mono">
                      {activeToken.studentEmail ? `📧 ${activeToken.studentEmail} · ` : ''}{activeToken.phoneHashed || activeToken.phone || ''} · Service: {activeToken.serviceId}
                    </div>
                  </div>

                  {/* Actions for Current Token */}
                  <div className="flex flex-wrap sm:flex-col gap-2">
                    <button
                      onClick={() => recallToken(activeToken.id, activeCounter.id)}
                      className="px-4 py-2.5 rounded-xl bg-pink-100 text-[#7E004B] hover:bg-pink-200 text-xs font-bold transition flex items-center space-x-1.5 border border-pink-200"
                      title="Play airport chime and re-announce token on public display"
                    >
                      <Volume2 className="w-4 h-4 text-[#9B175B]" />
                      <span>Recall & Announce</span>
                    </button>

                    {activeToken.status === 'called' ? (
                      <button
                        onClick={() => startServingToken(activeToken.id)}
                        className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center space-x-1.5 shadow-sm"
                      >
                        <Check className="w-4 h-4" />
                        <span>Start Service</span>
                      </button>
                    ) : null}
                  </div>
                </div>

                {/* Primary Finish / Skip / Transfer Bar */}
                <div className="pt-4 border-t border-pink-100 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => handleComplete(activeToken.id)}
                    className="py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-white font-bold text-xs transition flex items-center justify-center space-x-1.5 shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Complete & Next</span>
                  </button>

                  <button
                    onClick={() => handleSkip(activeToken.id)}
                    className="py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition flex items-center justify-center space-x-1.5 shadow-sm"
                  >
                    <UserX className="w-4 h-4" />
                    <span>Skip (No-Show)</span>
                  </button>

                  {/* Transfer to another counter */}
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        transferToken(activeToken.id, e.target.value);
                      }
                    }}
                    defaultValue=""
                    className="py-3 px-3 rounded-2xl bg-white border border-gray-300 text-gray-700 font-semibold text-xs transition focus:outline-none"
                  >
                    <option value="" disabled>Transfer Desk ➔</option>
                    {counters.filter(c => c.id !== activeCounter.id).map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.label})
                      </option>
                    ))}
                  </select>
                </div>

              </div>
            ) : (
              /* Empty state: Call Next Button */
              <div className="bg-gray-50 border-2 border-dashed border-gray-200 p-8 rounded-3xl text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-pink-100 flex items-center justify-center text-[#7E004B] mx-auto">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-base">Counter is Currently Idle</h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {waitingTokens.length} students currently waiting for this counter's services.
                  </p>
                </div>

                <button
                  onClick={handleCallNext}
                  disabled={waitingTokens.length === 0 || activeCounter.status !== 'active'}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#7E004B] to-[#9B175B] text-white font-bold text-sm shadow hover:opacity-95 transition flex items-center space-x-2 mx-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                  <span>Call Next Token (Dispatches Email)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Quick Actions Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center space-x-2 text-xs text-gray-500">
                <span>Total Served Today at {activeCounter.name}:</span>
                <strong className="text-[#7E004B] text-sm font-bold">{activeCounter.totalServedToday || 0}</strong>
              </div>

              <button
                onClick={() => setShowManualAddModal(true)}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition flex items-center space-x-1"
              >
                <PlusCircle className="w-3.5 h-3.5 text-[#7E004B]" />
                <span>+ Issue Walk-in Token</span>
              </button>
            </div>
          </div>

          {/* History / Recent Completed at this counter */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-200 space-y-3">
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
              Recently Processed at {activeCounter.name}
            </h4>

            {historyTokens.length === 0 ? (
              <p className="text-xs text-gray-400 py-2">No completed tokens for this counter today yet.</p>
            ) : (
              <div className="space-y-2">
                {historyTokens.map(t => (
                  <div key={t.id} className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-[#7E004B]">{t.id}</span>
                      <span className="text-gray-700">{t.studentName}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      t.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: WAITING QUEUE LIST */}
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-gray-900">
                  Waiting Queue
                </h4>
                <p className="text-[11px] text-gray-500">
                  {waitingTokens.length} student{waitingTokens.length !== 1 ? 's' : ''} in line
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-pink-50 text-[#7E004B] text-xs font-extrabold border border-pink-200">
                {waitingTokens.length}
              </span>
            </div>

            {waitingTokens.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-xs">
                No students currently waiting for this counter.
              </div>
            ) : (
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {waitingTokens.map((t, idx) => (
                  <div
                    key={t.id}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                      idx === 0 
                        ? 'border-[#7E004B] bg-pink-50/50 shadow-sm' 
                        : t.isPriority 
                          ? 'border-amber-200 bg-amber-50/40' 
                          : 'border-gray-100 bg-white hover:border-gray-200'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        idx === 0 ? 'bg-[#7E004B] text-white' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {idx + 1}
                      </span>
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-extrabold text-sm text-gray-900">{t.id}</span>
                          {t.isPriority && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-200 text-amber-900">
                              PRIORITY
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-gray-500 block truncate max-w-[130px]">
                          {t.studentName}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-mono font-bold text-gray-600 block">
                        ≈ {t.estimatedWaitMinutes || (idx + 1) * 3} min
                      </span>
                      {idx === 0 && (
                        <span className="text-[9px] font-bold text-[#9B175B] block">
                          Next in Line
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Call Button on Top of List */}
            {waitingTokens.length > 0 && !activeToken && (
              <button
                onClick={handleCallNext}
                className="w-full py-2.5 rounded-xl bg-[#7E004B] hover:bg-[#9B175B] text-white font-bold text-xs transition shadow-sm flex items-center justify-center gap-1.5"
              >
                <Send size={13} />
                <span>Call Next: {waitingTokens[0].id}</span>
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Manual Add Walk-in Modal */}
      {showManualAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-slide-up">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl border border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base text-[#7E004B]">Issue Walk-in Token</h3>
              <button 
                onClick={() => setShowManualAddModal(false)}
                className="text-gray-400 hover:text-gray-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleManualAddSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Student / Visitor Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Chandra"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#7E004B]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Student Email (for SMTP Notification)</label>
                <input
                  type="email"
                  placeholder="e.g. ramesh@jgec.ac.in"
                  value={manualEmail}
                  onChange={(e) => setManualEmail(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#7E004B]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Service Desk</label>
                <select
                  value={manualServiceId}
                  onChange={(e) => setManualServiceId(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#7E004B] bg-white"
                >
                  {CAMPUS_SERVICES.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.id})</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="manualPriority"
                  checked={manualIsPriority}
                  onChange={(e) => setManualIsPriority(e.target.checked)}
                  className="rounded text-[#7E004B] focus:ring-[#7E004B]"
                />
                <label htmlFor="manualPriority" className="text-xs text-gray-700 font-semibold cursor-pointer">
                  Mark as Priority Case (Medical / Senior)
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#7E004B] text-white font-bold text-xs hover:bg-[#9B175B] transition shadow-sm mt-2"
              >
                Issue Token & Dispatch Email
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
