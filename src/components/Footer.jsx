import React from 'react';
import { Award, Heart, Shield, Sparkles, UploadCloud, Github } from 'lucide-react';

export default function Footer({ onOpenPublishModal, onSelectTab }) {
  return (
    <footer className="mt-16 bg-white border-t border-gray-200 text-gray-600 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#9B175B] text-white flex items-center justify-center font-black text-base shadow-sm">
                T
              </div>
              <div>
                <span className="font-extrabold text-gray-900 tracking-tight text-base">TokenFlow</span>
                <span className="text-[10px] block text-[#9B175B] font-bold uppercase tracking-wider">Smart Campus Queue</span>
              </div>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed max-w-sm">
              An intelligent, responsive queue management system built for the Paradigm Shift Hackathon 2026. Designed to eliminate physical waiting lines in colleges, administrative counters, and campus health centers using Little's Law predictive ETAs.
            </p>
            <div className="inline-flex items-center gap-2 text-[11px] text-[#9B175B] font-semibold bg-pink-50 px-3 py-1 rounded-full border border-pink-200">
              <Award size={13} />
              Problem Statement PS 02 • Smart Campus & Digital Services
            </div>
          </div>

          {/* Quick Views */}
          <div className="space-y-2 text-xs">
            <span className="font-bold text-gray-900 uppercase tracking-wider block text-[11px]">System Views</span>
            <ul className="space-y-1.5 text-gray-600">
              <li>
                <button onClick={() => onSelectTab('user')} className="hover:text-[#9B175B] transition">
                  • Student Mobile PWA (Token A-042)
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('admin')} className="hover:text-[#9B175B] transition">
                  • Staff Admin & Counter Console
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('tv')} className="hover:text-[#9B175B] transition">
                  • Wall TV Digital Signage Display
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('kiosk')} className="hover:text-[#9B175B] transition">
                  • Walk-In Kiosk & Slip Printer
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('analytics')} className="hover:text-[#9B175B] transition">
                  • Little's Law Simulator & Analytics
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('head_admin')} className="hover:text-[#9B175B] transition font-bold text-purple-700">
                  • Head Admin & Audit Logs (New)
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('deck')} className="hover:text-[#9B175B] transition">
                  • Official 8-Slide Pitch Deck
                </button>
              </li>
            </ul>
          </div>

          {/* Hackathon Accreditation */}
          <div className="space-y-2 text-xs">
            <span className="font-bold text-gray-900 uppercase tracking-wider block text-[11px]">Submission Accreditation</span>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1 text-[11px]">
              <div>
                <span className="text-gray-600 block">Team Name:</span>
                <span className="font-bold text-gray-900">Blue Butterfly</span>
              </div>
              <div>
                <span className="text-gray-600 block">Team ID:</span>
                <span className="font-mono text-[10px] text-gray-700 font-semibold">6affebc413c93b68c35c9b8c</span>
              </div>
              <div className="pt-1 border-t border-gray-200">
                <span className="text-gray-600 block">Host Event:</span>
                <span className="font-medium text-gray-800">IEEE SB JGEC • SRISTI 2K26</span>
              </div>
            </div>

            <button
              onClick={onOpenPublishModal}
              className="w-full mt-2 py-2 px-3 bg-gradient-to-r from-[#7E004B] to-[#9B175B] text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 transition"
            >
              <UploadCloud size={14} />
              Publish / Deploy Guide
            </button>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-600 gap-3">
          <div className="flex items-center gap-1">
            <span>Built with</span>
            <Heart size={13} className="text-rose-500 fill-rose-500" />
            <span>for IEEE Student Branch JGEC Paradigm Shift 2026</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[11px] font-mono bg-gray-100 px-2 py-1 rounded text-gray-600">
              Zero-Server Realtime Sync • BroadcastChannel
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
