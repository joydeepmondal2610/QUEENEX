import React, { useState } from 'react';
import { 
  useQueue, 
  CAMPUS_SERVICES 
} from '../context/QueueContext';
import { 
  Tv, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Minimize2, 
  ArrowRight, 
  Clock, 
  Sparkles, 
  BellRing,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export function TVDisplayBoard() {
  const { 
    tokens, 
    counters, 
    audioEnabled, 
    setAudioEnabled,
    speechEnabled,
    setSpeechEnabled,
    recallToken
  } = useQueue();

  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Up next waiting tokens across all counters
  const upcomingTokens = tokens
    .filter(t => t.status === 'waiting')
    .sort((a, b) => {
      if (a.isPriority && !b.isPriority) return -1;
      if (!a.isPriority && b.isPriority) return 1;
      return new Date(a.createdAt) - new Date(b.createdAt);
    })
    .slice(0, 8);

  return (
    <div className={`space-y-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-[#0A0D14] p-8 overflow-y-auto' : 'max-w-6xl mx-auto pb-12'}`}>
      
      {/* TV Header Bar */}
      <div className="bg-[#121622] text-white p-5 rounded-3xl border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-burgundy to-brand-magenta flex items-center justify-center text-white shadow-brand-glow">
            <Tv className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-mono font-bold tracking-widest text-pink-400 uppercase bg-pink-950/60 px-2 py-0.5 rounded border border-pink-800/60">
                PUBLIC DISPLAY BOARD
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-emerald-400 font-bold flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>LIVE SYNC</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-black text-white tracking-tight">
              Campus Main Lobby & Counter Hall
            </h2>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
              audioEnabled ? 'bg-pink-950/80 text-pink-300 border border-pink-700' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{audioEnabled ? 'Chime Active' : 'Muted'}</span>
          </button>

          <button
            onClick={() => setSpeechEnabled(!speechEnabled)}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
              speechEnabled ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-700' : 'bg-slate-800 text-slate-400'
            }`}
          >
            <span>{speechEnabled ? 'Voice Callout ON' : 'Voice OFF'}</span>
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition border border-slate-700"
            title="Toggle TV Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Grid of All Counters (Now Serving Big Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {counters.map((c) => {
          const currentT = tokens.find(t => t.id === c.currentTokenId);
          const isCalled = currentT && currentT.status === 'called';
          const isServing = currentT && currentT.status === 'serving';

          return (
            <div 
              key={c.id}
              className={`rounded-3xl p-5 border transition-all duration-300 flex flex-col justify-between ${
                isCalled
                  ? 'bg-gradient-to-b from-brand-burgundy to-[#4A002C] text-white border-pink-500 shadow-brand-glow animate-pulse-fast ring-2 ring-pink-400'
                  : isServing
                    ? 'bg-[#161B2A] text-white border-slate-700 shadow-xl'
                    : 'bg-[#111420] text-slate-300 border-slate-800/80'
              }`}
            >
              {/* Counter Header */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-display font-black text-xl text-white tracking-wider">
                    {c.name}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    c.status === 'active' 
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}>
                    {c.status}
                  </span>
                </div>
                <div className="text-xs text-slate-400 font-medium truncate">
                  {c.label}
                </div>
              </div>

              {/* Giant Token Number */}
              <div className="my-6 text-center py-4 bg-black/30 rounded-2xl border border-white/5">
                <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase block mb-1">
                  {isCalled ? '🔔 NOW CALLING' : isServing ? 'NOW SERVING' : 'NEXT TOKEN READY'}
                </span>
                <span className={`font-display font-black tracking-tight block ${
                  currentT 
                    ? 'text-5xl text-white' 
                    : 'text-3xl text-slate-500'
                }`}>
                  {currentT ? currentT.id : '---'}
                </span>
                {currentT && currentT.isPriority && (
                  <span className="inline-block mt-2 text-[9px] font-bold px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/40">
                    ⭐ Priority Lane
                  </span>
                )}
              </div>

              {/* Counter Footer Details */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                <span className="truncate max-w-[130px]">{c.staffName}</span>
                <span className="font-mono text-[10px] text-emerald-400 font-bold">
                  {c.totalServedToday || 0} served
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Up Next Queue Marquee Strip */}
      <div className="bg-[#121622] rounded-3xl p-5 border border-slate-800 shadow-xl space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-pink-400" />
            <span>UPCOMING TOKENS IN QUEUE</span>
          </div>
          <span className="text-slate-400 font-normal">
            Please be seated in the hall until called
          </span>
        </div>

        {upcomingTokens.length === 0 ? (
          <div className="text-xs text-slate-500 py-3 text-center">
            No waiting tokens in queue.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {upcomingTokens.map((t, idx) => (
              <div 
                key={t.id}
                className="bg-[#181E30] p-3 rounded-2xl border border-slate-700/80 text-center space-y-1 hover:border-pink-500/50 transition"
              >
                <div className="text-[10px] font-mono text-slate-400 font-bold">
                  #{idx + 1}
                </div>
                <div className="font-display font-extrabold text-base text-white">
                  {t.id}
                </div>
                <div className="text-[10px] text-pink-300 truncate font-medium">
                  {t.serviceId}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Campus Notice Ticker Tape */}
      <div className="bg-brand-burgundy/90 text-white px-4 py-2.5 rounded-2xl flex items-center space-x-3 overflow-hidden text-xs font-medium">
        <span className="font-bold text-pink-200 uppercase whitespace-nowrap flex items-center space-x-1">
          <BellRing className="w-3.5 h-3.5 text-amber-300" />
          <span>CAMPUS NOTICE:</span>
        </span>
        <div className="whitespace-nowrap truncate text-pink-100">
          Please keep original documents ready for Admission verification · Medical card renewal at Counter 2 · Cafeteria tokens valid until 3:00 PM · Priority tokens automatically prioritized under Little's Law optimization.
        </div>
      </div>

    </div>
  );
}

export default TVDisplayBoard;
