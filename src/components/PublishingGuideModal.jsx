import React, { useState } from 'react';
import { 
  X, 
  Globe, 
  UploadCloud, 
  Github, 
  Wifi, 
  CheckCircle, 
  Copy, 
  ExternalLink,
  Smartphone,
  Terminal,
  FolderOpen,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export default function PublishingGuideModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('vercel'); // 'vercel' | 'github' | 'netlify' | 'lan'
  const [copiedIndex, setCopiedIndex] = useState(null);

  if (!isOpen) return null;

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#7E004B] to-[#9B175B] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/10 backdrop-blur-md">
              <Globe size={20} className="text-pink-200" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Publish TokenFlow through Vercel & GitHub</h2>
              <p className="text-xs text-pink-100/80">Step-by-step repository setup & free global HTTPS deployment</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab selection */}
        <div className="flex border-b border-gray-200 bg-gray-50/70 p-2 gap-1.5 overflow-x-auto text-xs font-semibold">
          <button
            onClick={() => setActiveTab('vercel')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition shrink-0 ${
              activeTab === 'vercel' 
                ? 'bg-white text-[#7E004B] shadow-sm border border-gray-200 font-bold' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Globe size={15} />
            Step-by-Step Vercel Guide (Recommended)
          </button>

          <button
            onClick={() => setActiveTab('netlify')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition shrink-0 ${
              activeTab === 'netlify' 
                ? 'bg-white text-[#7E004B] shadow-sm border border-gray-200 font-bold' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <UploadCloud size={15} />
            Netlify Drag & Drop (Instant)
          </button>

          <button
            onClick={() => setActiveTab('lan')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition shrink-0 ${
              activeTab === 'lan' 
                ? 'bg-white text-[#7E004B] shadow-sm border border-gray-200 font-bold' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Wifi size={15} />
            Mobile Wi-Fi Testing
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 text-sm text-gray-700 max-h-[70vh] overflow-y-auto space-y-4">
          
          {/* TAB 1: Complete Vercel Step-by-Step */}
          {activeTab === 'vercel' && (
            <div className="space-y-4">
              <div className="bg-purple-50 p-4 rounded-2xl border border-purple-200 text-xs text-purple-900">
                <strong className="block text-sm font-bold text-[#7E004B] mb-1">
                  Why Vercel is the Best Choice for Hackathons:
                </strong>
                Free forever, automatic SSL/HTTPS, instant live reload on updates, and global CDN delivery.
                Your <code className="bg-purple-100 px-1 py-0.5 rounded font-mono">vercel.json</code> is already configured and ready!
              </div>

              {/* Step 1: Create GitHub Repo */}
              <div className="flex gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-200">
                <div className="w-7 h-7 rounded-full bg-[#7E004B] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  1
                </div>
                <div className="space-y-1.5 flex-1">
                  <h4 className="font-bold text-gray-900 text-sm">Create a New GitHub Repository</h4>
                  <p className="text-xs text-gray-600">
                    1. Go to <a href="https://github.com/new" target="_blank" rel="noreferrer" className="text-[#7E004B] font-bold underline">github.com/new</a> (sign in or create a free account).
                  </p>
                  <p className="text-xs text-gray-600">
                    2. Set <strong>Repository name</strong> to: <code className="bg-gray-200 px-1.5 py-0.5 rounded text-gray-800 font-mono">tokenflow-smart-queue</code>.
                  </p>
                  <p className="text-xs text-gray-600">
                    3. Leave it set to <strong>Public</strong>, and click <strong>"Create repository"</strong>.
                  </p>
                </div>
              </div>

              {/* Step 2: Add Files to GitHub */}
              <div className="flex gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-200">
                <div className="w-7 h-7 rounded-full bg-[#7E004B] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  2
                </div>
                <div className="space-y-2 flex-1">
                  <h4 className="font-bold text-gray-900 text-sm">Add TokenFlow Files to the Repository</h4>
                  
                  <div className="p-3 bg-white rounded-xl border border-gray-200 text-xs space-y-1">
                    <strong className="text-emerald-700 block">Method A: Upload directly via Browser (No Git installation needed!)</strong>
                    <p className="text-gray-600">
                      On your new empty GitHub repository page, click the link: <strong>"uploading an existing file"</strong>.
                    </p>
                    <p className="text-gray-600">
                      Drag and drop all files from <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-[11px]">TokenFlow</code> into the GitHub page (Note: Do <strong>not</strong> drag the <code className="bg-gray-100 px-1 rounded">node_modules</code> folder).
                    </p>
                    <p className="text-gray-600">
                      Click the green <strong>"Commit changes"</strong> button at the bottom.
                    </p>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-gray-200 text-xs space-y-1.5">
                    <strong className="text-purple-700 block">Method B: If you use Git CLI or GitHub Desktop</strong>
                    <div className="flex items-center justify-between bg-slate-900 text-slate-100 p-2.5 rounded-lg font-mono text-[11px]">
                      <span>git init && git add . && git commit -m "TokenFlow PS02"</span>
                      <button 
                        onClick={() => copyToClipboard('git init\ngit add .\ngit commit -m "TokenFlow PS02"\ngit branch -M main', 1)}
                        className="text-xs text-pink-300 hover:text-white flex items-center gap-1 ml-2 shrink-0"
                      >
                        {copiedIndex === 1 ? <CheckCircle size={14} className="text-green-400" /> : <Copy size={14} />}
                        {copiedIndex === 1 ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 3: Deploy to Vercel */}
              <div className="flex gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-200">
                <div className="w-7 h-7 rounded-full bg-[#7E004B] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  3
                </div>
                <div className="space-y-1.5 flex-1">
                  <h4 className="font-bold text-gray-900 text-sm">Deploy on Vercel</h4>
                  <p className="text-xs text-gray-600">
                    1. Open <a href="https://vercel.com/signup" target="_blank" rel="noreferrer" className="text-[#7E004B] font-bold underline">vercel.com</a> and click <strong>"Continue with GitHub"</strong>.
                  </p>
                  <p className="text-xs text-gray-600">
                    2. On your Vercel Dashboard, click the blue <strong>"Add New..."</strong> button &rarr; select <strong>"Project"</strong>.
                  </p>
                  <p className="text-xs text-gray-600">
                    3. Find your <code className="bg-gray-100 px-1 rounded font-mono font-bold">tokenflow-smart-queue</code> repository and click <strong>"Import"</strong>.
                  </p>
                  <p className="text-xs text-gray-600">
                    4. Vercel automatically detects Vite settings:
                  </p>
                  <ul className="text-xs text-gray-600 pl-4 list-disc space-y-0.5">
                    <li>Framework Preset: <strong>Vite</strong></li>
                    <li>Build Command: <code className="bg-gray-100 px-1 rounded">npm run build</code></li>
                    <li>Output Directory: <code className="bg-gray-100 px-1 rounded">dist</code></li>
                  </ul>
                  <p className="text-xs text-gray-600 pt-1">
                    5. Click the big black <strong>"Deploy"</strong> button.
                  </p>
                </div>
              </div>

              {/* Step 4: Finished */}
              <div className="flex gap-3 p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  <h4 className="font-bold text-emerald-950 text-sm">Live Worldwide in ~30 Seconds!</h4>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Vercel will celebrate with confetti and give you your official public URL, e.g.:
                  </p>
                  <code className="text-xs font-bold font-mono text-emerald-900 bg-emerald-100/80 px-2 py-1 rounded block mt-1">
                    https://tokenflow-smart-queue.vercel.app
                  </code>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Netlify Drag & Drop */}
          {activeTab === 'netlify' && (
            <div className="space-y-4">
              <div className="bg-teal-50 p-4 rounded-xl border border-teal-200 text-xs text-teal-900">
                <strong className="block text-sm font-bold mb-1">Instant Drag-and-Drop (Zero Git & Zero Config!)</strong>
                If you need a live public URL in under 20 seconds right now:
              </div>

              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#7E004B] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                  <div>
                    <h4 className="font-bold text-gray-900">Open Netlify Drop</h4>
                    <p className="text-xs text-gray-600">Open <a href="https://app.netlify.com/drop" target="_blank" rel="noreferrer" className="text-teal-700 underline font-semibold">app.netlify.com/drop</a> in your browser.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#7E004B] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                  <div>
                    <h4 className="font-bold text-gray-900">Drop the pre-built "dist" folder</h4>
                    <p className="text-xs text-gray-600">We have already generated the production static bundle in:</p>
                    <code className="text-xs bg-gray-100 p-2 rounded block font-mono text-gray-800 mt-1 break-all">
                      C:\Users\JOYDEEP\.gemini\antigravity\scratch\TokenFlow\dist
                    </code>
                    <p className="text-xs text-gray-600 mt-1">Simply drag that <code className="bg-gray-100 px-1 rounded">dist</code> folder into the Netlify browser window.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#7E004B] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
                  <div>
                    <h4 className="font-bold text-gray-900">Instant Public URL</h4>
                    <p className="text-xs text-gray-600">Netlify will generate your public HTTPS URL immediately.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LAN Mobile Test */}
          {activeTab === 'lan' && (
            <div className="space-y-4">
              <div className="bg-pink-50 p-4 rounded-xl border border-pink-200 text-xs text-[#7E004B]">
                <strong className="block text-sm font-bold mb-1">Live Mobile PWA on your actual smartphone:</strong>
                Vite is already running with <code className="bg-pink-100 px-1 py-0.5 rounded font-mono">--host</code>, meaning any device connected to your same Wi-Fi router can access TokenFlow immediately.
              </div>

              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#7E004B] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                  <div>
                    <h4 className="font-bold text-gray-900">Find your computer's local IP address</h4>
                    <p className="text-xs text-gray-600">In Command Prompt or PowerShell, type <code className="bg-gray-100 px-1 rounded font-mono">ipconfig</code>.</p>
                    <p className="text-[11px] text-gray-600 mt-1">Look for <strong>IPv4 Address</strong> (e.g. <code className="bg-gray-100 px-1 rounded">192.168.1.X</code>).</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#7E004B] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                  <div>
                    <h4 className="font-bold text-gray-900">Open on phone</h4>
                    <p className="text-xs text-gray-600">On your mobile browser, open: <code className="bg-slate-900 text-emerald-400 px-2 py-1 rounded font-mono text-xs">http://YOUR_LOCAL_IP:5173</code></p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-4 border-t border-gray-100 flex items-center justify-between">
          <span className="text-xs text-gray-600">
            TokenFlow: <code className="font-mono text-[11px] bg-gray-200 px-1.5 py-0.5 rounded text-gray-800">vercel.json & .gitignore ready</code>
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#7E004B] text-white rounded-xl text-xs font-bold hover:bg-[#9B175B] transition shadow-md shadow-pink-900/10"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
}
