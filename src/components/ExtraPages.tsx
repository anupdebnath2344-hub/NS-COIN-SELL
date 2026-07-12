import React from 'react';
import { ShieldCheck, HelpCircle, FileText, Lock, Globe, Server, Terminal, CheckCircle2, AlertCircle } from 'lucide-react';
import { WebsiteSettings } from '../types';

export const ExtraPages: React.FC<{ page: string; settings: WebsiteSettings | null; setActiveTab: (t: string) => void }> = ({ page, settings, setActiveTab }) => {
  
  if (page === 'faq') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="text-center space-y-3">
          <HelpCircle className="w-12 h-12 text-amber-400 mx-auto" />
          <h1 className="text-3xl sm:text-4xl font-black text-white">Frequently Asked Questions</h1>
          <p className="text-slate-400 text-sm">Everything you need to know about selling NS Coins safely via bKash</p>
        </div>

        <div className="space-y-4">
          {[
            { q: 'How fast do I receive my bKash payment?', a: 'Once you send your NS Coins to our official username onlineanupexpert and upload your screenshot, our automated system dispatches your bKash payment within 5 to 15 minutes.' },
            { q: 'What is the verified bKash send username?', a: 'Our verified and only NS Coin transfer username is onlineanupexpert. Always double-check this username before making any in-game transfer.' },
            { q: 'Can I sell less than 1000 Coins?', a: 'Our minimum accepted sale amount is 500 NS Coins. You can enter any custom coin amount above 500 on our Sell Page.' },
            { q: 'What image formats are supported for screenshot upload?', a: 'We accept high-resolution JPG, PNG, and WEBP image files up to 5MB.' },
            { q: 'Is there an AI assistant to help me 24/7?', a: 'Yes! Click the floating AI icon or go to our AI Assistant tab to get instant guidance on payment status, coin rates, and transfer rules.' }
          ].map((item, i) => (
            <div key={i} className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-2 backdrop-blur-md">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <span className="text-amber-400 font-mono">Q{i+1}:</span> {item.q}
              </h3>
              <p className="text-sm text-slate-300 pl-7 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (page === 'about') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="text-center space-y-3">
          <Globe className="w-12 h-12 text-blue-400 mx-auto" />
          <h1 className="text-3xl sm:text-4xl font-black text-white">About {settings?.websiteName || 'NS Coin Sell'}</h1>
          <p className="text-slate-400 text-sm">The leading escrow trading engine for virtual currency liquidation</p>
        </div>

        <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/10 space-y-6 text-sm text-slate-300 leading-relaxed backdrop-blur-md shadow-2xl">
          <p>
            Founded with the mission to eliminate peer-to-peer trading scams, **{settings?.websiteName || 'NS Coin Sell'}** provides instant, automated, and secure escrow services for NS Coin holders across Bangladesh and beyond.
          </p>
          <p>
            By integrating directly with **bKash Personal & Merchant** payment networks, we have processed over 50 Million coins with an average settlement latency of just 8.4 minutes.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
              <span className="block text-2xl font-black text-amber-400 font-mono">99.9%</span>
              <span className="text-xs text-slate-400">Escrow Success Rate</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
              <span className="block text-2xl font-black text-blue-400 font-mono">5 - 15m</span>
              <span className="text-xs text-slate-400">bKash Dispersal Speed</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
              <span className="block text-2xl font-black text-emerald-400 font-mono">24/7</span>
              <span className="text-xs text-slate-400">Automated AI Monitoring</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (page === 'privacy' || page === 'terms') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <div className="text-center space-y-3">
          <Lock className="w-12 h-12 text-emerald-400 mx-auto" />
          <h1 className="text-3xl sm:text-4xl font-black text-white">{page === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}</h1>
          <p className="text-slate-400 text-xs font-mono">Effective Date: {new Date().toLocaleDateString()}</p>
        </div>

        <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/10 space-y-6 text-sm text-slate-300 leading-relaxed backdrop-blur-md shadow-2xl">
          {page === 'privacy' ? (
            <>
              <h3 className="text-lg font-bold text-white">1. Data Collection & Escrow Safety</h3>
              <p>We collect your bKash phone number, full name, NS Coin username, and transaction screenshots exclusively for verifying and processing your sell orders.</p>
              <h3 className="text-lg font-bold text-white">2. Encryption & Storage</h3>
              <p>All sensitive authentication credentials are hashed using standard bcrypt cryptographic algorithms. Transaction screenshots are securely archived and accessible only by verified compliance officers.</p>
            </>
          ) : (
            <>
              <h3 className="text-lg font-bold text-white">1. Transfer Verification</h3>
              <p>Users must transfer NS Coins exclusively to our verified username <code className="text-amber-400 bg-slate-950 px-2 py-0.5 rounded">{settings?.bkashUsername || 'onlineanupexpert'}</code>. Submitting fake screenshots or duplicate transaction IDs will result in permanent account suspension.</p>
              <h3 className="text-lg font-bold text-white">2. Payout Latency</h3>
              <p>While standard payouts complete within 5 to 15 minutes, network maintenance by mobile financial services (bKash) may occasionally cause minor delays up to 60 minutes.</p>
            </>
          )}
        </div>
      </div>
    );
  }

  if (page === 'sitemap') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="text-center space-y-3">
          <FileText className="w-12 h-12 text-purple-400 mx-auto" />
          <h1 className="text-3xl font-black text-white">Sitemap & SEO Structure</h1>
          <p className="text-slate-400 text-sm">Full hierarchical index of {settings?.websiteName || 'NS Coin Sell'}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { title: 'Core Application Pages', links: [ { id: 'home', l: 'Home & Live Rates' }, { id: 'sell', l: 'Sell NS Coin Checkout' }, { id: 'leaderboard', l: 'Seller Leaderboard' }, { id: 'ai-support', l: 'AI Assistant Support' } ] },
            { title: 'User & Administration', links: [ { id: 'profile', l: 'User Portal & History' }, { id: 'admin', l: 'Admin Panel Dashboard' }, { id: 'faq', l: 'FAQ' }, { id: 'about', l: 'About Us' } ] }
          ].map((sec, idx) => (
            <div key={idx} className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-3 backdrop-blur-md shadow-xl">
              <h3 className="font-bold text-amber-400 text-base border-b border-slate-800 pb-2">{sec.title}</h3>
              <ul className="space-y-2 text-sm">
                {sec.links.map(l => (
                  <li key={l.id}>
                    <button onClick={() => setActiveTab(l.id)} className="text-slate-300 hover:text-amber-400 font-medium">
                      • {l.l} (/page/{l.id})
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (page === 'deployment') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="text-center space-y-3">
          <Server className="w-12 h-12 text-emerald-400 mx-auto" />
          <h1 className="text-3xl sm:text-4xl font-black text-white">Production Deployment Guide</h1>
          <p className="text-slate-400 text-sm">Complete DevOps setup for deploying NS Coin Sell Full Stack engine</p>
        </div>

        <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/10 space-y-6 text-sm text-slate-300 backdrop-blur-md shadow-2xl">
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Terminal className="w-5 h-5 text-amber-400" /> 1. Environment Variables (.env)
            </h3>
            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-400 overflow-x-auto">
{`PORT=3000
NODE_ENV=production
GEMINI_API_KEY="AI_STUDIO_INJECTED_SECRET"
JWT_SECRET="nscoin_secret_jwt_key_2026"
MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/nscoin"`}
            </pre>
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-bold text-white">2. Build & Production Start</h3>
            <p>Our build pipeline bundles the Express server and Vite static client into a standalone package:</p>
            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-amber-300">
{`npm run build
npm run start`}
            </pre>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/30 flex items-center gap-3 text-xs text-emerald-300">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>Cloud Run container ingress pre-configured to bind 0.0.0.0:3000 with zero downtime.</span>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
