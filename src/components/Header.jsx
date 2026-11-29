import React from 'react';
import { 
  Users, 
  Tv, 
  Printer, 
  BarChart3, 
  FileText, 
  Share2, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  RotateCcw,
  PlusCircle,
  ShieldCheck,
  CheckCircle2,
  SlidersHorizontal,
  Flame,
  LogIn,
  UserCheck,
  Shield,
  ChevronDown,
  Mail,
  Calculator
} from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import { useAuth } from '../context/AuthContext';

export default function Header({ activeTab, setActiveTab, onOpenPublishModal, onOpenAuthModal }) {
  const { 
    tokens, 
    counters, 
    audioEnabled, 
    setAudioEnabled, 
    speechEnabled, 
    setSpeechEnabled,
    resetQueue
  } = useQueue();

  const { currentUser, isHeadAdmin, logout, smtpStatus } = useAuth();

  const totalWaiting = tokens.filter(t => t.status === 'waiting').length;
  const totalServing = tokens.filter(t => t.status === 'serving' || t.status === 'called').length;

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
      {/* Top Hackathon & Accreditation Bar */}
      <div className="bg-gradient-to-r from-[#7E004B] via-[#9B175B] to-[#7E004B] text-white text-xs py-1.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="bg-white/20 font-bold px-2 py-0.5 rounded text-[10px] tracking-wider uppercase">
              PARADIGM SHIFT HACKATHON 2026
            </span>
            <span className="text-pink-200 hidden sm:inline">•</span>
            <span className="text-pink-100 hidden sm:inline">IEEE Student Branch JGEC (SRISTI 2K26)</span>
            <span className="text-pink-200">•</span>
            <span className="text-amber-300 font-semibold">PS 02 : Smart Queue Management System</span>
          </div>

          <div className="flex items-center space-x-3 text-[11px]">
            {/* SMTP Status Pill */}
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/25 text-[10px] font-semibold">
              <span className={`w-2 h-2 rounded-full ${smtpStatus?.isConfigured ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`}></span>
              <span>{smtpStatus?.isConfigured ? 'SMTP Online' : 'SMTP Ready (.env)'}</span>
            </div>

            {/* User Profile / Switch Trigger */}
            <button
              onClick={onOpenAuthModal}
              className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-2.5 py-0.5 rounded-full text-white transition border border-white/20 cursor-pointer"
              title="Click to switch account, register, or change roles"
            >
              <span className="text-xs">{currentUser ? currentUser.avatar || '👤' : '🔑'}</span>
              <span className="font-semibold text-[11px] truncate max-w-[130px]">
                {currentUser ? currentUser.name : 'Sign In'}
              </span>
              {currentUser && (
                <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                  currentUser.role === 'admin' 
                    ? 'bg-purple-900/60 text-purple-200' 
                    : currentUser.role === 'staff' 
                      ? 'bg-emerald-900/60 text-emerald-200' 
                      : 'bg-pink-900/60 text-pink-200'
                }`}>
                  {currentUser.role}
                </span>
              )}
              <ChevronDown size={11} className="text-pink-200" />
            </button>

            {/* Log Out Button */}
            {currentUser && (
              <button
                onClick={logout}
                className="flex items-center gap-1 bg-red-500/20 hover:bg-red-500/40 text-pink-100 hover:text-white px-2 py-0.5 rounded-full transition text-[10px] font-semibold border border-red-300/30"
                title="Lock session and return to login gate"
              >
                <span>Log Out</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between py-2.5 gap-2">
          
          {/* Logo & System Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#7E004B] to-[#9B175B] flex items-center justify-center text-white shadow-md">
                <span className="font-black text-xl tracking-tight">Q</span>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="font-black text-xl sm:text-2xl text-[#7E004B] tracking-tight">
                    QUEUENX
                  </h1>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-pink-100 text-[#9B175B] border border-pink-200">
                    Erlang-C & SMTP v2.0
                  </span>
                </div>
                <p className="text-xs text-gray-500 font-medium hidden sm:block">
                  JGEC Smart Campus · Real SMTP Dispatch · Multi-Server Queue Predictions
                </p>
              </div>
            </div>

            {/* Mobile Sound Controls & Actions */}
            <div className="flex items-center space-x-1 md:hidden">
              <button
                onClick={() => setAudioEnabled(!audioEnabled)}
                className={`p-1.5 rounded-lg border text-xs transition ${
                  audioEnabled ? 'bg-pink-50 border-pink-300 text-[#7E004B]' : 'bg-gray-100 border-gray-200 text-gray-400'
                }`}
                title="Toggle announcement chime"
              >
                {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                onClick={onOpenPublishModal}
                className="p-1.5 rounded-lg bg-[#7E004B] text-white text-xs font-semibold flex items-center space-x-1 shadow-sm"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Publish</span>
              </button>
            </div>
          </div>

          {/* Navigation Views Strip */}
          <div className="flex items-center space-x-1 overflow-x-auto py-1 scrollbar-none">
            
            {/* 1. Student PWA View */}
            <button
              onClick={() => setActiveTab('user')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center space-x-1.5 ${
                activeTab === 'user'
                  ? 'bg-[#7E004B] text-white shadow-sm'
                  : 'text-gray-600 hover:text-[#7E004B] hover:bg-pink-50'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Student PWA</span>
            </button>

            {/* 2. Counter Console */}
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center space-x-1.5 ${
                activeTab === 'admin'
                  ? 'bg-[#7E004B] text-white shadow-sm'
                  : 'text-gray-600 hover:text-[#7E004B] hover:bg-pink-50'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Counter Console</span>
              {totalWaiting > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  activeTab === 'admin' ? 'bg-white text-[#7E004B]' : 'bg-pink-100 text-[#7E004B]'
                }`}>
                  {totalWaiting}
                </span>
              )}
            </button>

            {/* 3. Head Admin & Staff Management */}
            <button
              onClick={() => setActiveTab('head_admin')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center space-x-1.5 ${
                activeTab === 'head_admin'
                  ? 'bg-[#7E004B] text-white shadow-sm ring-2 ring-purple-300'
                  : isHeadAdmin 
                    ? 'text-purple-700 bg-purple-50 hover:bg-purple-100 font-bold'
                    : 'text-gray-600 hover:text-[#7E004B] hover:bg-pink-50'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Head Admin</span>
            </button>

            {/* 4. Overhead TV Display */}
            <button
              onClick={() => setActiveTab('tv')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center space-x-1.5 ${
                activeTab === 'tv'
                  ? 'bg-[#7E004B] text-white shadow-sm'
                  : 'text-gray-600 hover:text-[#7E004B] hover:bg-pink-50'
              }`}
            >
              <Tv className="w-4 h-4" />
              <span>TV Signage</span>
              {totalServing > 0 && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              )}
            </button>

            {/* 5. Walk-in Touch Kiosk */}
            <button
              onClick={() => setActiveTab('kiosk')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center space-x-1.5 ${
                activeTab === 'kiosk'
                  ? 'bg-[#7E004B] text-white shadow-sm'
                  : 'text-gray-600 hover:text-[#7E004B] hover:bg-pink-50'
              }`}
            >
              <Printer className="w-4 h-4" />
              <span>Walk-in Kiosk</span>
            </button>

            {/* 6. Erlang-C Analytics & Simulator */}
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center space-x-1.5 ${
                activeTab === 'analytics'
                  ? 'bg-[#7E004B] text-white shadow-sm'
                  : 'text-gray-600 hover:text-[#7E004B] hover:bg-pink-50'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Erlang-C Model</span>
            </button>

            {/* 7. Pitch Deck */}
            <button
              onClick={() => setActiveTab('deck')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center space-x-1.5 ${
                activeTab === 'deck'
                  ? 'bg-[#7E004B] text-white shadow-sm'
                  : 'text-gray-600 hover:text-[#7E004B] hover:bg-pink-50'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Pitch Deck</span>
            </button>
          </div>

          {/* Desktop Controls (Sound, Reset, Share) */}
          <div className="hidden lg:flex items-center space-x-2">
            <button
              onClick={() => setAudioEnabled(!audioEnabled)}
              className={`p-2 rounded-xl border text-xs transition ${
                audioEnabled 
                  ? 'bg-pink-50 border-pink-200 text-[#7E004B]' 
                  : 'bg-gray-100 border-gray-200 text-gray-400'
              }`}
              title={audioEnabled ? 'Airport chimes active' : 'Audio muted'}
            >
              {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={() => {
                if (confirm('Reset entire queue to initial hackathon demo state?')) {
                  resetQueue();
                }
              }}
              className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:text-gray-800 hover:bg-gray-100 text-xs transition"
              title="Reset Demo Queue"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenPublishModal}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#7E004B] to-[#9B175B] text-white text-xs font-bold flex items-center space-x-1.5 shadow-sm hover:opacity-95 transition"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Deploy / Share</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
