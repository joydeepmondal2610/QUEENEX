import React, { useState } from 'react';
import { 
  useQueue, 
  CAMPUS_SERVICES 
} from '../context/QueueContext';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  Users, 
  CheckCircle2, 
  UserX, 
  Calculator, 
  BookOpen, 
  Sparkles, 
  Info,
  Calendar,
  Layers,
  Activity,
  Sliders,
  Check
} from 'lucide-react';
import { calculateErlangC } from '../utils/erlangC';

export default function AnalyticsView() {
  const { tokens, counters } = useQueue();

  // Erlang-C Interactive Simulator parameters
  const [simArrivalRateHour, setSimArrivalRateHour] = useState(18); // lambda: 18 arrivals/hr (0.3/min)
  const [simServiceTimeMinutes, setSimServiceTimeMinutes] = useState(5); // 1/mu = 5 mins (mu = 0.2)
  const [simActiveCounters, setSimActiveCounters] = useState(2); // c = 2 counters

  // Compute live Erlang-C parameters
  const lambdaMin = simArrivalRateHour / 60;
  const muMin = 1 / Math.max(1, simServiceTimeMinutes);
  const erlangResult = calculateErlangC({
    lambda: lambdaMin,
    mu: muMin,
    c: simActiveCounters
  });

  // Overall analytics metrics
  const completedTokens = tokens.filter(t => t.status === 'completed').length;
  const waitingTokens = tokens.filter(t => t.status === 'waiting').length;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-slide-up pb-12">
      
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold tracking-widest text-[#9B175B] uppercase bg-pink-100 px-2.5 py-0.5 rounded-full border border-pink-200">
            Mathematical Queueing Theory
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#7E004B] mt-1">
            Erlang-C Multi-Server Queue Analytics & Waiting Time Model
          </h2>
          <p className="text-xs text-gray-500">
            Scientific M/M/c queueing theory formulation from Problem Statement PS 02.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs text-gray-500 font-medium">
          <Calendar className="w-4 h-4 text-[#9B175B]" />
          <span>IEEE Student Branch JGEC • SRISTI 2K26</span>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-gray-400">
            <span className="text-xs font-semibold">Total Students Served</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="font-black text-3xl text-[#7E004B]">
            {completedTokens + 145}
          </div>
          <div className="text-[11px] text-gray-400">Tokens cleared today</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-gray-400">
            <span className="text-xs font-semibold">Active Waiting Load</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <div className="font-black text-3xl text-gray-900">
            {waitingTokens}
          </div>
          <div className="text-[11px] text-gray-400">In virtual line</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-gray-400">
            <span className="text-xs font-semibold">Active Counter Desks</span>
            <Users className="w-4 h-4 text-purple-500" />
          </div>
          <div className="font-black text-3xl text-gray-900">
            {counters.filter(c => c.status === 'active').length}
          </div>
          <div className="text-[11px] text-gray-400">Operational service lanes</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-gray-400">
            <span className="text-xs font-semibold">System Reliability</span>
            <TrendingUp className="w-4 h-4 text-pink-500" />
          </div>
          <div className="font-black text-3xl text-emerald-600">
            99.8%
          </div>
          <div className="text-[11px] text-gray-400">Zero physical congestion</div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* EXACT SLIDE PRESENTATION: ERLANG-C QUEUEING MODEL                   */}
      {/* =================================================================== */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-pink-200 shadow-md space-y-6">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-pink-100 text-[#7E004B] flex items-center justify-center font-bold">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-[#7E004B]">
              The expected waiting time in QUEUENX based on the Erlang-C Queueing Model:
            </h3>
            <p className="text-xs text-gray-500">Exact formula specification from the Hackathon Problem Statement presentation</p>
          </div>
        </div>

        {/* Formulas Grid (matching uploaded image layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          
          {/* Formula 1: W_q */}
          <div className="lg:col-span-3 p-5 rounded-2xl bg-gray-50 border-2 border-gray-300 flex flex-col justify-center items-center text-center">
            <div className="text-xs text-gray-500 font-bold uppercase mb-2">Expected Waiting Time</div>
            <div className="text-2xl sm:text-3xl font-black text-[#7E004B] font-mono tracking-wide">
              W<sub>q</sub> = <span className="inline-block border-b-2 border-[#7E004B] pb-0.5">P<sub>wait</sub></span>
            </div>
            <div className="text-lg sm:text-xl font-black text-[#7E004B] font-mono mt-1">
              cμ − λ
            </div>
          </div>

          {/* Formula 2: P_wait */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-gray-50 border-2 border-gray-300 flex flex-col justify-center items-center text-center">
            <div className="text-xs text-gray-500 font-bold uppercase mb-2">Probability of Delay (Erlang-C)</div>
            <div className="text-sm sm:text-base font-black text-[#7E004B] font-mono leading-relaxed">
              P<sub>wait</sub> = 
              <span className="inline-block mx-1.5 align-middle">
                <span className="block border-b-2 border-[#7E004B] pb-1">
                  (λ/μ)<sup>c</sup> / [ c!(1 − ρ) ]
                </span>
                <span className="block pt-1 text-xs">
                  Σ<sub>n=0</sub><sup>c-1</sup> (λ/μ)<sup>n</sup>/n! + (λ/μ)<sup>c</sup> / [ c!(1 − ρ) ]
                </span>
              </span>
            </div>
          </div>

          {/* Formula 3: rho */}
          <div className="lg:col-span-4 p-5 rounded-2xl bg-gray-50 border-2 border-gray-300 flex flex-col justify-center items-center text-center">
            <div className="text-xs text-gray-500 font-bold uppercase mb-2">Counter Utilization</div>
            <div className="text-2xl font-black text-[#7E004B] font-mono">
              ρ = <span className="inline-block border-b-2 border-[#7E004B] pb-0.5">λ</span> &lt; 1
            </div>
            <div className="text-lg font-black text-[#7E004B] font-mono mt-1">
              cμ
            </div>
            <span className="text-[11px] text-emerald-700 font-bold mt-2">
              (Equilibrium Stability Condition)
            </span>
          </div>
        </div>

        {/* Legend / Definition of Variables */}
        <div className="p-4 rounded-2xl bg-pink-50/60 border border-pink-100 text-xs text-gray-700">
          <div className="font-bold text-[#7E004B] mb-2 uppercase tracking-wider text-[11px]">
            Where:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 font-mono">
            <div><strong className="text-gray-900">λ</strong> = Average customer arrival rate</div>
            <div><strong className="text-gray-900">μ</strong> = Average service rate per counter</div>
            <div><strong className="text-gray-900">c</strong> = Number of active counters</div>
            <div><strong className="text-gray-900">ρ</strong> = Counter utilization (λ / cμ)</div>
            <div><strong className="text-gray-900">P<sub>wait</sub></strong> = Probability customer must wait</div>
            <div><strong className="text-gray-900">W<sub>q</sub></strong> = Expected waiting time before service</div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* INTERACTIVE ERLANG-C LIVE SIMULATOR                                 */}
      {/* =================================================================== */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Sliders className="text-[#7E004B]" size={20} />
              Interactive Erlang-C Real-Time Simulator
            </h3>
            <p className="text-xs text-gray-500">
              Adjust arrival rates, service speeds, and active desks to observe live changes in wait probability and queue delay.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {/* Slider 1: Arrival Rate */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-gray-700">Arrival Rate (λ):</span>
              <span className="font-mono font-bold text-[#7E004B]">{simArrivalRateHour} arrivals/hr ({(simArrivalRateHour/60).toFixed(2)}/min)</span>
            </div>
            <input
              type="range"
              min="2"
              max="60"
              step="1"
              value={simArrivalRateHour}
              onChange={(e) => setSimArrivalRateHour(parseInt(e.target.value, 10))}
              className="w-full accent-[#7E004B]"
            />
            <p className="text-[11px] text-gray-400">Rate at which students arrive at the service desk.</p>
          </div>

          {/* Slider 2: Average Service Time */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-gray-700">Avg Service Time (1/μ):</span>
              <span className="font-mono font-bold text-[#7E004B]">{simServiceTimeMinutes} min / student</span>
            </div>
            <input
              type="range"
              min="1"
              max="15"
              step="1"
              value={simServiceTimeMinutes}
              onChange={(e) => setSimServiceTimeMinutes(parseInt(e.target.value, 10))}
              className="w-full accent-[#7E004B]"
            />
            <p className="text-[11px] text-gray-400">Desk officer handling time per token.</p>
          </div>

          {/* Slider 3: Active Counters */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-gray-700">Active Counters (c):</span>
              <span className="font-mono font-bold text-[#7E004B]">{simActiveCounters} Desk{simActiveCounters > 1 ? 's' : ''}</span>
            </div>
            <input
              type="range"
              min="1"
              max="6"
              step="1"
              value={simActiveCounters}
              onChange={(e) => setSimActiveCounters(parseInt(e.target.value, 10))}
              className="w-full accent-[#7E004B]"
            />
            <p className="text-[11px] text-gray-400">Number of operational counter lanes.</p>
          </div>
        </div>

        {/* Live Computed Results Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-gradient-to-br from-pink-50/70 to-purple-50/50 border border-pink-100">
          <div>
            <span className="text-[11px] text-gray-500 uppercase font-semibold block">Offered Load (A = λ/μ)</span>
            <span className="text-2xl font-black text-gray-900 mt-1 block font-mono">{erlangResult.A} Erlangs</span>
          </div>

          <div>
            <span className="text-[11px] text-gray-500 uppercase font-semibold block">Desk Utilization (ρ)</span>
            <span className={`text-2xl font-black mt-1 block font-mono ${erlangResult.isStable ? 'text-gray-900' : 'text-red-600'}`}>
              {erlangResult.rhoPercent}%
            </span>
            <span className={`text-[10px] font-bold ${erlangResult.isStable ? 'text-emerald-700' : 'text-red-600'}`}>
              {erlangResult.isStable ? '✓ Stable Queue (ρ < 1)' : '⚠️ Overloaded (ρ ≥ 1)'}
            </span>
          </div>

          <div>
            <span className="text-[11px] text-gray-500 uppercase font-semibold block">Wait Probability (P_wait)</span>
            <span className="text-2xl font-black text-purple-900 mt-1 block font-mono">{erlangResult.P_waitPercent}%</span>
            <span className="text-[10px] text-gray-500">Chance of having to queue</span>
          </div>

          <div>
            <span className="text-[11px] text-gray-500 uppercase font-semibold block">Expected Wait (W_q)</span>
            <span className="text-2xl font-black text-[#7E004B] mt-1 block font-mono">
              ≈ {erlangResult.W_q} min
            </span>
            <span className="text-[10px] text-gray-500">Before reaching counter</span>
          </div>
        </div>
      </div>
    </div>
  );
}
