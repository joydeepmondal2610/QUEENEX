import React, { useState } from 'react';
import { 
  CAMPUS_SERVICES, 
  useQueue 
} from '../context/QueueContext';
import { 
  Printer, 
  CheckCircle2, 
  ArrowRight, 
  QrCode, 
  Sparkles, 
  Clock, 
  Users, 
  GraduationCap, 
  HeartPulse, 
  CreditCard, 
  BookOpen, 
  Utensils, 
  Wifi,
  RotateCcw
} from 'lucide-react';

const ICON_MAP = {
  GraduationCap,
  HeartPulse,
  CreditCard,
  BookOpen,
  Utensils,
  Wifi
};

export function WalkInKioskView() {
  const { joinQueue, tokens } = useQueue();

  const [selectedService, setSelectedService] = useState(CAMPUS_SERVICES[0]);
  const [isPriority, setIsPriority] = useState(false);
  const [issuedSlip, setIssuedSlip] = useState(null);

  const handleIssueToken = (service) => {
    const token = joinQueue({
      serviceId: service.id,
      studentName: 'Walk-in Student Slip',
      isPriority,
      priorityReason: isPriority ? 'Kiosk Priority Request' : ''
    });

    setIssuedSlip({
      ...token,
      serviceName: service.name,
      department: service.department,
      avgServiceTime: service.avgServiceTimeMinutes
    });
  };

  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-slide-up pb-12">
      
      {/* Kiosk Mode Top Terminal Banner */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold tracking-widest text-brand-magenta uppercase bg-pink-100 px-2 py-0.5 rounded-full border border-pink-200">
            Self-Service Touchscreen Kiosk
          </span>
          <h2 className="text-xl sm:text-2xl font-display font-extrabold text-brand-burgundy mt-1">
            Walk-in Token Dispenser
          </h2>
          <p className="text-xs text-slate-500">
            For students & visitors without smartphones. Touch a department below to print a paper slip.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <label className="flex items-center space-x-2 bg-amber-50 border border-amber-200 p-2.5 rounded-2xl cursor-pointer">
            <input
              type="checkbox"
              checked={isPriority}
              onChange={(e) => setIsPriority(e.target.checked)}
              className="rounded text-amber-600 focus:ring-amber-500"
            />
            <span className="text-xs font-bold text-amber-900">
              Senior / Differently-Abled Lane
            </span>
          </label>
        </div>
      </div>

      {/* Main Kiosk Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Department Selection Touch Buttons */}
        <div className="md:col-span-2 space-y-3">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Select Your Destination (Touch to Print)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CAMPUS_SERVICES.map((s) => {
              const Icon = ICON_MAP[s.icon] || GraduationCap;
              const waitingCount = tokens.filter(t => t.status === 'waiting' && t.serviceId === s.id).length;

              return (
                <button
                  key={s.id}
                  onClick={() => handleIssueToken(s)}
                  className="p-4 rounded-3xl bg-white border border-slate-200/80 hover:border-brand-burgundy hover:shadow-brand transition-all text-left flex flex-col justify-between space-y-3 group"
                >
                  <div className="flex items-start justify-between">
                    <div 
                      className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105"
                      style={{ backgroundColor: s.bgColor, color: s.color }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {waitingCount} in line
                    </span>
                  </div>

                  <div>
                    <h4 className="font-display font-extrabold text-sm text-slate-900 group-hover:text-brand-burgundy transition">
                      {s.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {s.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-brand-magenta">
                    <span>Touch to Dispense</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Thermal Paper Slip Dispenser Preview */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
            <Printer className="w-4 h-4 text-brand-burgundy" />
            <span>Thermal Slip Output</span>
          </h3>

          {issuedSlip ? (
            <div className="space-y-4">
              {/* Paper Slip Design */}
              <div 
                id="printable-slip"
                className="bg-white p-6 rounded-2xl shadow-xl border border-slate-300 font-mono text-center text-slate-800 space-y-3 relative overflow-hidden"
              >
                {/* Jagged tear-off pattern simulation */}
                <div className="border-b-2 border-dashed border-slate-400 pb-3">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-brand-burgundy">
                    PARADIGM SHIFT 2026
                  </div>
                  <div className="text-xs font-black">
                    JALPAIGURI GOVT. ENGG. COLLEGE
                  </div>
                  <div className="text-[9px] text-slate-500">
                    IEEE Student Branch · SRISTI 2K26
                  </div>
                </div>

                <div className="py-2">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">
                    YOUR QUEUE TOKEN
                  </div>
                  <div className="font-display font-black text-5xl text-brand-burgundy tracking-tight my-1">
                    {issuedSlip.id}
                  </div>
                  {issuedSlip.isPriority && (
                    <span className="inline-block text-[9px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                      ⭐ INCLUSIVE PRIORITY LANE
                    </span>
                  )}
                </div>

                <div className="border-t border-b border-dashed border-slate-300 py-2.5 text-left text-[11px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Service:</span>
                    <span className="font-bold truncate max-w-[140px]">{issuedSlip.serviceName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date & Time:</span>
                    <span className="font-bold">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Est. Waiting Time:</span>
                    <span className="font-bold text-brand-burgundy">≈ {issuedSlip.estimatedWaitMinutes || 6} Mins</span>
                  </div>
                </div>

                {/* Barcode & QR */}
                <div className="pt-2 flex flex-col items-center space-y-1">
                  <div className="h-8 flex items-center space-x-1 opacity-80">
                    {[2,1,3,1,2,4,1,2,3,1,4,2,1,3,2,1,4].map((w, i) => (
                      <div key={i} className="bg-slate-900 h-full" style={{ width: `${w * 2}px` }} />
                    ))}
                  </div>
                  <div className="text-[9px] tracking-widest text-slate-400">
                    *TOKENFLOW-{issuedSlip.id}*
                  </div>
                </div>

                <p className="text-[9px] text-slate-500 pt-1 leading-tight">
                  Please watch the wall TV Display. Your token will be chimed and announced when called.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <button
                  onClick={handlePrintSlip}
                  className="w-full py-3 rounded-2xl bg-brand-burgundy hover:bg-brand-magenta text-white font-bold text-xs transition flex items-center justify-center space-x-2 shadow-brand"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Slip / Receipt</span>
                </button>

                <button
                  onClick={() => setIssuedSlip(null)}
                  className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
                >
                  Clear & Print Next
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-8 rounded-3xl text-center text-slate-400 space-y-2">
              <Printer className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-xs">
                Select a department on the left. The thermal token slip will dispense here.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

export default WalkInKioskView;
