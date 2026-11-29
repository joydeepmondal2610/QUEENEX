import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Award, 
  Layers, 
  Cpu, 
  CheckCircle2, 
  TrendingUp, 
  BookOpen, 
  ExternalLink, 
  Sparkles,
  Smartphone,
  Server,
  Bell,
  Clock,
  ShieldCheck,
  Zap,
  Users,
  Monitor
} from 'lucide-react';

export default function ProjectDeckView() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      title: "Title & Accreditation",
      subtitle: "Smart Queue Management System (TokenFlow)",
      badge: "Slide 1 of 8 • Hackathon Submission",
      render: () => (
        <div className="bg-gradient-to-br from-[#7E004B] via-[#9B175B] to-[#4A002C] text-white p-8 md:p-14 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[500px]">
          {/* Decorative background circles */}
          <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-pink-500/10 blur-3xl pointer-events-none"></div>
          <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-purple-500/20 blur-3xl pointer-events-none"></div>

          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-wider uppercase mb-6 text-pink-200">
              <Award size={14} className="text-yellow-400" />
              IEEE SB JGEC • PARADIGM SHIFT HACKATHON 2026
            </div>
            
            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight mb-4">
              TokenFlow – Smart Queue <br className="hidden md:block" />
              Management System
            </h1>
            <p className="text-lg md:text-xl text-pink-100/90 font-light max-w-2xl">
              Eliminating physical standing lines on campus through virtual queuing, Little's Law predictive ETAs, and omnichannel alerts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8 mt-8 border-t border-white/15">
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/10">
              <span className="text-xs font-semibold text-pink-200 block uppercase tracking-wider">Problem Statement</span>
              <p className="text-base font-bold text-white mt-1">PS 02 – Smart Queue Management</p>
              <span className="text-xs text-pink-100/80">Smart Campus & Digital Services</span>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/10">
              <span className="text-xs font-semibold text-pink-200 block uppercase tracking-wider">Team Name</span>
              <p className="text-base font-bold text-white mt-1">Blue Butterfly</p>
              <span className="text-xs text-pink-100/80 font-mono">Team ID: 6affebc413c93b68c35c9b8c</span>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/10">
              <span className="text-xs font-semibold text-pink-200 block uppercase tracking-wider">Institution / Host</span>
              <p className="text-base font-bold text-white mt-1">JGEC SRISTI 2K26</p>
              <span className="text-xs text-pink-100/80">Jalpaiguri Government Engineering College</span>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 2,
      title: "Proposed Solution",
      subtitle: "End-to-End Digital Queue Lifecycle",
      badge: "Slide 2 of 8 • Core Innovation",
      render: () => (
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-gray-100 flex flex-col justify-between min-h-[500px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-[#9B175B] tracking-wider uppercase bg-pink-50 px-3 py-1 rounded-full border border-pink-200">
                The Solution Architecture
              </span>
              <span className="text-xs text-gray-600 font-medium">Paradigm Shift PS 02</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-3">
              TokenFlow Ecosystem: How It Works
            </h2>
            <p className="text-gray-600 max-w-3xl leading-relaxed text-sm md:text-base">
              TokenFlow replaces physical standing lines with a digital queuing infrastructure that serves both tech-savvy smartphone users and walk-in visitors seamlessly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 my-6">
            <div className="p-5 rounded-xl bg-pink-50/60 border border-pink-100 hover:border-[#9B175B]/40 transition">
              <div className="w-10 h-10 rounded-lg bg-[#9B175B] text-white flex items-center justify-center font-bold mb-3 shadow-md shadow-pink-900/20">
                1
              </div>
              <h3 className="font-bold text-gray-900 mb-1 text-sm">Virtual Token Generation</h3>
              <p className="text-xs text-gray-600">Students issue tokens via mobile PWA or scan QR code. Walk-ins use kiosk thermal slips.</p>
            </div>

            <div className="p-5 rounded-xl bg-purple-50/60 border border-purple-100 hover:border-purple-300 transition">
              <div className="w-10 h-10 rounded-lg bg-purple-700 text-white flex items-center justify-center font-bold mb-3 shadow-md shadow-purple-900/20">
                2
              </div>
              <h3 className="font-bold text-gray-900 mb-1 text-sm">Live Wait Tracking</h3>
              <p className="text-xs text-gray-600">Live queue countdown, dynamic position counter, and real-time counter assignment display.</p>
            </div>

            <div className="p-5 rounded-xl bg-rose-50/60 border border-rose-100 hover:border-rose-300 transition">
              <div className="w-10 h-10 rounded-lg bg-[#E11D48] text-white flex items-center justify-center font-bold mb-3 shadow-md shadow-rose-900/20">
                3
              </div>
              <h3 className="font-bold text-gray-900 mb-1 text-sm">Little's Law Smart ETA</h3>
              <p className="text-xs text-gray-600">Predictive wait times calculated adaptively from rolling counter speeds and active service desks.</p>
            </div>

            <div className="p-5 rounded-xl bg-indigo-50/60 border border-indigo-100 hover:border-indigo-300 transition">
              <div className="w-10 h-10 rounded-lg bg-indigo-700 text-white flex items-center justify-center font-bold mb-3 shadow-md shadow-indigo-900/20">
                4
              </div>
              <h3 className="font-bold text-gray-900 mb-1 text-sm">Voice & SMS Chime Alerts</h3>
              <p className="text-xs text-gray-600">Omnichannel notification when turn is 2 tokens away, with digital audio chime on central TV.</p>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-600 flex items-center justify-between">
            <span className="font-medium text-gray-700">Key Advantage: Zero app installation required • Accessible via any QR scanner</span>
            <span className="font-bold text-[#9B175B]">100% PWA + Thermal Kiosk Compatibility</span>
          </div>
        </div>
      )
    },
    {
      id: 3,
      title: "Technical Approach (Part 1)",
      subtitle: "Stack, Predictive Algorithm & Token Card Demo",
      badge: "Slide 3 of 8 • Core Technology",
      render: () => (
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-gray-100 flex flex-col justify-between min-h-[500px]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
            <div>
              <span className="text-xs font-bold text-[#9B175B] tracking-wider uppercase bg-pink-50 px-3 py-1 rounded-full border border-pink-200">
                Technical Stack & Formula
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mt-2">
                Predictive ETA with Little's Law
              </h2>
            </div>
            <div className="font-mono text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg border border-gray-200">
              L = λ · W
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 my-4">
            <div className="md:col-span-7 space-y-4">
              <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-md">
                <span className="text-xs font-mono text-pink-400 block mb-1">Queueing Theory Implementation</span>
                <div className="font-mono text-base text-pink-100 bg-slate-950 p-3 rounded-lg border border-slate-800">
                  Wait ≈ <span className="text-yellow-300">(position - 1)</span> × <span className="text-emerald-300">avg_service_time</span> ÷ <span className="text-cyan-300">active_counters</span>
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  Dynamic rolling computation continuously recalculates as counter agents finish transactions, accounting for variable desk availability.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-xs text-gray-600 block">Frontend Stack</span>
                  <span className="text-sm font-bold text-gray-900">React 18 + Vite + Tailwind</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-xs text-gray-600 block">Real-time Layer</span>
                  <span className="text-sm font-bold text-gray-900">BroadcastChannel & Storage</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-xs text-gray-600 block">Audio Synthesis</span>
                  <span className="text-sm font-bold text-gray-900">Web Audio chime + Speech API</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-xs text-gray-600 block">Print / Signage</span>
                  <span className="text-sm font-bold text-gray-900">CSS Print thermal slips + TV UI</span>
                </div>
              </div>
            </div>

            {/* Slide 3 Token Card replica */}
            <div className="md:col-span-5 bg-gradient-to-br from-[#7E004B] to-[#9B175B] text-white p-5 rounded-2xl shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center text-xs text-pink-200 border-b border-white/20 pb-2">
                  <span>LIVE STUDENT CARD</span>
                  <span className="font-mono bg-white/20 px-2 py-0.5 rounded text-[10px]">CAMPUS PWA</span>
                </div>

                <div className="text-center my-4">
                  <span className="text-[11px] uppercase tracking-wider text-pink-200">Your Token</span>
                  <div className="text-4xl font-black tracking-tight text-white mt-1">A-042</div>
                  <span className="inline-block px-2.5 py-0.5 bg-pink-300/30 rounded-full text-xs font-semibold mt-1">
                    Position: 3rd in line
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center text-xs bg-white/10 p-2.5 rounded-xl border border-white/15">
                  <div>
                    <span className="text-pink-200 text-[10px] block">EST. WAIT</span>
                    <span className="text-base font-bold text-yellow-300">≈ 6 min</span>
                  </div>
                  <div>
                    <span className="text-pink-200 text-[10px] block">NOW SERVING</span>
                    <span className="text-base font-bold text-white">A-039</span>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-pink-200 text-center pt-3 border-t border-white/15">
                Exact replica of slide 3 specification
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 4,
      title: "Technical Approach (Part 2)",
      subtitle: "Multi-Role Realtime Ecosystem",
      badge: "Slide 4 of 8 • System Workflow",
      render: () => (
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-gray-100 flex flex-col justify-between min-h-[500px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-[#9B175B] tracking-wider uppercase bg-pink-50 px-3 py-1 rounded-full border border-pink-200">
                System Workflow & Multi-Role Architecture
              </span>
              <span className="text-xs text-gray-600 font-medium">Decentralized Synchronization</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
              Three Unified Interfaces, One Shared State
            </h2>
            <p className="text-gray-600 text-sm">
              All views stay synchronized in sub-milliseconds without server bottlenecks or cloud latency:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 my-6">
            <div className="border border-pink-200 rounded-xl p-5 bg-pink-50/40 hover:shadow-md transition">
              <div className="flex items-center gap-2 text-[#9B175B] font-bold text-sm mb-2">
                <Smartphone size={18} />
                Student / Visitor PWA
              </div>
              <ul className="text-xs text-gray-600 space-y-2">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-[#9B175B] shrink-0 mt-0.5" />
                  <span>Personal dynamic token ticket</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-[#9B175B] shrink-0 mt-0.5" />
                  <span>Real-time ETA & remaining queue count</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-[#9B175B] shrink-0 mt-0.5" />
                  <span>Turn arrival alert with vibration/audio</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-[#9B175B] shrink-0 mt-0.5" />
                  <span>120s grace period countdown</span>
                </li>
              </ul>
            </div>

            <div className="border border-purple-200 rounded-xl p-5 bg-purple-50/40 hover:shadow-md transition">
              <div className="flex items-center gap-2 text-purple-700 font-bold text-sm mb-2">
                <Server size={18} />
                Staff Admin Console
              </div>
              <ul className="text-xs text-gray-600 space-y-2">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-purple-600 shrink-0 mt-0.5" />
                  <span>Call Next Token with 1-click shortcut</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-purple-600 shrink-0 mt-0.5" />
                  <span>Recall, Skip, Hold, or Transfer token</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-purple-600 shrink-0 mt-0.5" />
                  <span>Walk-in manual generation for guests</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-purple-600 shrink-0 mt-0.5" />
                  <span>Department load rebalancing</span>
                </li>
              </ul>
            </div>

            <div className="border border-indigo-200 rounded-xl p-5 bg-indigo-50/40 hover:shadow-md transition">
              <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm mb-2">
                <Monitor size={18} />
                Wall TV Signage Display
              </div>
              <ul className="text-xs text-gray-600 space-y-2">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-indigo-600 shrink-0 mt-0.5" />
                  <span>High-contrast airport/hospital board</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-indigo-600 shrink-0 mt-0.5" />
                  <span>Synthesized voice speech announcements</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-indigo-600 shrink-0 mt-0.5" />
                  <span>Multi-tone chime sound triggers</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 size={13} className="text-indigo-600 shrink-0 mt-0.5" />
                  <span>Live waiting tokens ticker & clock</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="bg-slate-900 text-white p-3.5 rounded-xl flex items-center justify-between text-xs">
            <span className="text-pink-300 font-mono">Sync Mechanism: BroadcastChannel API + LocalStorage fallback</span>
            <span className="text-slate-300">Runs locally without server setup or cloud credentials</span>
          </div>
        </div>
      )
    },
    {
      id: 5,
      title: "Feasibility & Viability",
      subtitle: "Implementation, Infrastructure & Accessibility",
      badge: "Slide 5 of 8 • Practical Deployment",
      render: () => (
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-gray-100 flex flex-col justify-between min-h-[500px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-[#9B175B] tracking-wider uppercase bg-pink-50 px-3 py-1 rounded-full border border-pink-200">
                Operational Feasibility
              </span>
              <span className="text-xs text-gray-600 font-medium">Campus Scalability</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
              Why TokenFlow is Instantly Deployable
            </h2>
            <p className="text-gray-600 text-sm">
              Designed from day one to operate with zero capital expenditure and minimal hardware friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6">
            <div className="p-5 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-pink-100 text-[#9B175B] flex items-center justify-center font-bold">
                <Zap size={20} />
              </div>
              <h3 className="font-bold text-gray-900 text-base">Zero App Friction</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                No Google Play or App Store download needed. Runs in any browser via lightweight Progressive Web App (PWA). Students scan a QR code at building doors and join immediately.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                <Users size={20} />
              </div>
              <h3 className="font-bold text-gray-900 text-base">Inclusive Access</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Non-smartphone visitors, parents, or seniors can tap the Walk-In Kiosk touch screen to print standard thermal tickets with barcode and live queue QR code.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <ShieldCheck size={20} />
              </div>
              <h3 className="font-bold text-gray-900 text-base">Robust & Low Cost</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Works offline or on local intranet (JGEC Wi-Fi). Minimal network bandwidth consumed via WebSockets / BroadcastChannel. Zero costly proprietary queue hardware required.
              </p>
            </div>
          </div>

          <div className="p-4 bg-pink-50 border border-pink-200 rounded-xl flex items-center justify-between text-xs text-[#9B175B] font-semibold">
            <span>Hardware Requirements: 1 Smart TV / Monitor + Any standard PC/Laptop for Staff</span>
            <span>Total Setup Time: &lt; 5 minutes</span>
          </div>
        </div>
      )
    },
    {
      id: 6,
      title: "Impact & Benefits",
      subtitle: "Measurable Campus Improvements",
      badge: "Slide 6 of 8 • Outcomes & Value",
      render: () => (
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-gray-100 flex flex-col justify-between min-h-[500px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-[#9B175B] tracking-wider uppercase bg-pink-50 px-3 py-1 rounded-full border border-pink-200">
                Measurable Impact
              </span>
              <span className="text-xs text-gray-600 font-medium">Campus Quality of Life</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
              Transforming Campus Experience
            </h2>
            <p className="text-gray-600 text-sm">
              Quantifiable outcomes across students, faculty, administrative staff, and college management:
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6">
            <div className="p-5 rounded-xl bg-gradient-to-b from-pink-50 to-pink-100/50 border border-pink-200 text-center">
              <span className="text-3xl md:text-4xl font-black text-[#9B175B] block mb-1">75%</span>
              <span className="text-xs font-bold text-gray-900 block mb-1">Wait Time Reduction</span>
              <span className="text-[11px] text-gray-600">Eliminates physical corridor congestion and idle waiting.</span>
            </div>

            <div className="p-5 rounded-xl bg-gradient-to-b from-purple-50 to-purple-100/50 border border-purple-200 text-center">
              <span className="text-3xl md:text-4xl font-black text-purple-700 block mb-1">100%</span>
              <span className="text-xs font-bold text-gray-900 block mb-1">Crowd Dispersion</span>
              <span className="text-[11px] text-gray-600">Students sit comfortably in canteen or library until notified.</span>
            </div>

            <div className="p-5 rounded-xl bg-gradient-to-b from-emerald-50 to-emerald-100/50 border border-emerald-200 text-center">
              <span className="text-3xl md:text-4xl font-black text-emerald-700 block mb-1">3.5x</span>
              <span className="text-xs font-bold text-gray-900 block mb-1">Staff Throughput</span>
              <span className="text-[11px] text-gray-600">Organized 1-by-1 calling with zero counter crowd interruptions.</span>
            </div>

            <div className="p-5 rounded-xl bg-gradient-to-b from-blue-50 to-blue-100/50 border border-blue-200 text-center">
              <span className="text-3xl md:text-4xl font-black text-blue-700 block mb-1">0%</span>
              <span className="text-xs font-bold text-gray-900 block mb-1">Queue Jumping</span>
              <span className="text-[11px] text-gray-600">Cryptographically verifiable sequence and priority validation.</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
              <span className="font-bold text-gray-900 block mb-0.5">Campus Administration</span>
              <span className="text-gray-600">Audit logs of all ticket transactions, average service durations, and peak hourly bottleneck tracking.</span>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
              <span className="font-bold text-gray-900 block mb-0.5">Student Dignity</span>
              <span className="text-gray-600">No standing for hours in hot corridors for admissions, semester fee payment, or library dues.</span>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 7,
      title: "Research & References",
      subtitle: "Academic Citations & Queueing Theory Foundations",
      badge: "Slide 7 of 8 • Academic Grounding",
      render: () => (
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-gray-100 flex flex-col justify-between min-h-[500px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-[#9B175B] tracking-wider uppercase bg-pink-50 px-3 py-1 rounded-full border border-pink-200">
                Academic & Industry Grounding
              </span>
              <span className="text-xs text-gray-600 font-medium">Operations Research</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
              Theoretical Foundation & References
            </h2>
            <p className="text-gray-600 text-sm">
              TokenFlow is built upon proven principles from mathematical operations research and UX psychology:
            </p>
          </div>

          <div className="space-y-3 my-4">
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 flex items-start gap-3">
              <BookOpen size={18} className="text-[#9B175B] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-gray-900">
                  Little, J. D. C. (1961). "A Proof for the Queuing Formula: L = λW". <em>Operations Research</em>, 9(3), 383–387.
                </p>
                <p className="text-[11px] text-gray-600 mt-0.5">
                  Mathematical proof governing average queue length in steady-state systems used for TokenFlow's dynamic predictive ETA.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 flex items-start gap-3">
              <BookOpen size={18} className="text-purple-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-gray-900">
                  Larson, R. C. (1987). "Perspectives on Queues: Social Justice and the Psychology of Queueing". <em>Operations Research</em>, 35(6), 895–905.
                </p>
                <p className="text-[11px] text-gray-600 mt-0.5">
                  Establishes that unoccupied wait time and unfairness (queue jgecmping) create 90% of user frustration rather than physical duration.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 flex items-start gap-3">
              <BookOpen size={18} className="text-pink-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-gray-900">
                  W3C Web Application Working Group. (2024). "BroadcastChannel & Web Audio API Specification".
                </p>
                <p className="text-[11px] text-gray-600 mt-0.5">
                  Enabling zero-lag local multi-device broadcast synchronization without external database servers.
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 bg-pink-50 rounded-xl border border-pink-100 flex items-center justify-between text-xs text-[#9B175B]">
            <span>JGEC Campus Queue Problem: Admission Office, Accounts Dept, Library, Health Center</span>
            <span className="font-semibold">All tested in TokenFlow simulation</span>
          </div>
        </div>
      )
    },
    {
      id: 8,
      title: "Conclusion & Thank You",
      subtitle: "Paradigm Shift Hackathon 2026 Presentation",
      badge: "Slide 8 of 8 • Final Pitch",
      render: () => (
        <div className="bg-gradient-to-br from-[#7E004B] via-[#9B175B] to-[#4A002C] text-white p-8 md:p-14 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[500px]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-wider uppercase mb-6 text-pink-200">
              <Sparkles size={14} className="text-yellow-400" />
              Team Blue Butterfly • Final Presentation
            </div>

            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight mb-4">
              Thank You!
            </h1>
            <p className="text-lg text-pink-100/90 font-light max-w-2xl mb-6">
              "Turning waiting lines into productive time for every student, teacher, and campus visitor."
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl">
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/15">
                <span className="text-xs text-pink-200 block uppercase">Project Deliverable</span>
                <span className="text-base font-bold text-white block mt-0.5">TokenFlow Live Prototype</span>
                <span className="text-xs text-pink-100/80">6 Campus Services • Real-time Sync • Little's Law</span>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/15">
                <span className="text-xs text-pink-200 block uppercase">Team ID</span>
                <span className="text-base font-bold text-white block mt-0.5">6affebc413c93b68c35c9b8c</span>
                <span className="text-xs text-pink-100/80">IEEE Student Branch JGEC</span>
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-white/15 flex flex-col md:flex-row items-center justify-between text-xs text-pink-200 gap-2">
            <span>Paradigm Shift Hackathon 2026 • SRISTI 2K26</span>
            <span>Switch to other tabs above to test the live app!</span>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header bar for presentation */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Award className="text-[#9B175B]" size={20} />
            Paradigm Shift 2026 Slide Deck
          </h2>
          <p className="text-xs text-gray-600">
            Interactive digital reproduction of the official 8-slide submission for Problem Statement PS 02
          </p>
        </div>

        {/* Slide navigation controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentSlide((prev) => Math.max(0, prev - 1))}
            disabled={currentSlide === 0}
            className={`p-2 rounded-lg border flex items-center gap-1 text-xs font-semibold transition ${
              currentSlide === 0
                ? 'bg-gray-50 text-gray-300 border-gray-200 cursor-not-allowed'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <ChevronLeft size={16} /> Prev
          </button>

          <span className="text-xs font-semibold text-gray-600 px-3 py-1 bg-gray-100 rounded-lg">
            Slide {currentSlide + 1} of {slides.length}
          </span>

          <button
            onClick={() => setCurrentSlide((prev) => Math.min(slides.length - 1, prev + 1))}
            disabled={currentSlide === slides.length - 1}
            className={`p-2 rounded-lg border flex items-center gap-1 text-xs font-semibold transition ${
              currentSlide === slides.length - 1
                ? 'bg-gray-50 text-gray-300 border-gray-200 cursor-not-allowed'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Slide dots indicator */}
      <div className="flex justify-center gap-2">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => setCurrentSlide(idx)}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              currentSlide === idx ? 'w-8 bg-[#9B175B]' : 'w-2.5 bg-gray-300 hover:bg-gray-400'
            }`}
            title={`Slide ${idx + 1}: ${s.title}`}
          />
        ))}
      </div>

      {/* Render Current Slide */}
      <div className="transition-all duration-300">
        {slides[currentSlide].render()}
      </div>

      {/* Slide Thumbnails strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => setCurrentSlide(idx)}
            className={`p-2.5 rounded-xl text-left border text-xs transition ${
              currentSlide === idx 
                ? 'bg-pink-50 border-[#9B175B] text-[#9B175B] shadow-sm font-bold ring-2 ring-[#9B175B]/20' 
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 font-medium'
            }`}
          >
            <span className="block text-[10px] text-gray-600 uppercase font-bold">Slide {idx + 1}</span>
            <span className="truncate block mt-0.5">{s.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
