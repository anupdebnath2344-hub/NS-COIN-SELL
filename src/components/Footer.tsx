import React from 'react';
import { Coins, ShieldCheck, Zap, Heart, ExternalLink, HelpCircle } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface FooterProps {
  settings: WebsiteSettings | null;
  setActiveTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, setActiveTab }) => {
  return (
    <footer className="bg-[#050505] border-t border-white/10 text-slate-400 pt-16 pb-12 relative overflow-hidden">
      {/* Subtle glowing ambient gradient */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-gradient-to-t from-blue-500/10 via-amber-500/5 to-transparent blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
                <Coins className="w-6 h-6" />
              </div>
              <span className="text-xl font-black text-white tracking-tight">
                {settings?.websiteName || 'NS Coin Sell'}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              The #1 trusted platform for selling your NS Coins with guaranteed instant bKash disbursements. Over 50 Million coins successfully processed and verified by our automated escrow system.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Live Escrow Status: Online
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-4 font-mono">
              Quick Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => setActiveTab('home')} className="hover:text-amber-400 transition-colors flex items-center gap-2">
                  <span>→</span> Home & Live Rates
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('sell')} className="hover:text-amber-400 transition-colors flex items-center gap-2 text-amber-300 font-semibold">
                  <span>→</span> Sell NS Coin (Instant bKash)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('leaderboard')} className="hover:text-amber-400 transition-colors flex items-center gap-2">
                  <span>→</span> Seller Leaderboard & Rewards
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('ai-support')} className="hover:text-amber-400 transition-colors flex items-center gap-2">
                  <span>→</span> 24/7 AI Support Agent
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('faq')} className="hover:text-amber-400 transition-colors flex items-center gap-2">
                  <span>→</span> Frequently Asked Questions
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Security */}
          <div>
            <h4 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-4 font-mono">
              Legal & Verification
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => setActiveTab('privacy')} className="hover:text-amber-400 transition-colors">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('terms')} className="hover:text-amber-400 transition-colors">
                  Terms & Conditions
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('about')} className="hover:text-amber-400 transition-colors">
                  About NS Coin Sell
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('sitemap')} className="hover:text-amber-400 transition-colors">
                  Sitemap & SEO Structure
                </button>
              </li>
              <li className="pt-2">
                <div className="flex items-center gap-2 text-xs text-slate-400 bg-white/5 p-2 rounded-lg border border-white/10">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>256-Bit SSL Encrypted Escrow Verification</span>
                </div>
              </li>
            </ul>
          </div>

          {/* Payment & Contact */}
          <div>
            <h4 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-4 font-mono">
              Verified Payout Method
            </h4>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-950/40 via-black to-slate-950 border border-white/10 mb-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-rose-400 text-lg tracking-wide">✔ bKash Personal</span>
                <span className="text-[10px] bg-rose-500 text-white font-bold px-2 py-0.5 rounded">INSTANT</span>
              </div>
              <p className="text-xs text-slate-300">
                Official Send Username: <span className="font-mono font-bold text-amber-300 select-all">{settings?.bkashUsername || 'onlineanupexpert'}</span>
              </p>
            </div>

            <div className="space-y-1 text-xs text-slate-400">
              <p>Support Email: <span className="text-slate-200">{settings?.contactEmail || 'support@nscoinsell.com'}</span></p>
              <p>Direct Hotline: <span className="text-slate-200">{settings?.contactPhone || '+880 1711-223344'}</span></p>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {settings?.websiteName || 'NS Coin Sell'}. All rights reserved. Production Ready Full-Stack Engine.</p>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-slate-400">
              Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for NS Coin Traders
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
