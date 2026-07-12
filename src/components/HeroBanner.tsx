import React from 'react';
import { Coins, ArrowRight, ShieldCheck, Zap, Trophy, Bell, CheckCircle2, ChevronRight, HelpCircle, Flame, Star, Sparkles } from 'lucide-react';
import { CoinRateTier, Notice, WebsiteSettings } from '../types';

interface HeroBannerProps {
  rates: CoinRateTier[];
  notices: Notice[];
  settings: WebsiteSettings | null;
  onNavigateToSell: (prefilledAmount?: number) => void;
  setActiveTab: (tab: string) => void;
  leaderboardPreview: any[];
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  rates,
  notices,
  settings,
  onNavigateToSell,
  setActiveTab,
  leaderboardPreview
}) => {
  const latestNotice = notices.length > 0 ? notices[0] : null;

  const faqs = [
    {
      q: 'How fast do I receive my bKash payment?',
      a: 'Once you transfer your NS Coins to our official username onlineanupexpert and upload your screenshot, our 24/7 automated escrow system dispatches your payment within 5 to 15 minutes.'
    },
    {
      q: 'What is the verified bKash send username?',
      a: 'Our verified and only NS Coin transfer username is onlineanupexpert. Always ensure you are sending to this exact username before submitting your screenshot.'
    },
    {
      q: 'Are there any extra bKash cashout charges?',
      a: 'No! We disburse payments with transparent rates. What you see on our Live Rate Table is exactly what arrives in your bKash wallet.'
    },
    {
      q: 'What if my screenshot fails or shows pending?',
      a: 'If your transaction shows pending for over 15 minutes, simply chat with our 24/7 AI Assistant or check your live status under your Profile > Sell History tab.'
    }
  ];

  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  return (
    <div className="space-y-20 pb-16">
      
      {/* Latest Notice Ticker Banner */}
      {latestNotice && (
        <div className="bg-gradient-to-r from-amber-500/20 via-blue-500/10 to-amber-500/20 border-b border-amber-500/30 py-3 px-4 backdrop-blur-md shadow-md animate-in fade-in duration-500">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shrink-0 animate-bounce">
                <Bell className="w-3 h-3 fill-slate-950" />
                {latestNotice.priority} NOTICE
              </span>
              <p className="text-sm font-semibold text-amber-200">
                <span className="font-bold text-white mr-1">{latestNotice.title}:</span>
                {latestNotice.content}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('sell')}
              className="hidden sm:flex items-center gap-1 text-xs font-bold text-amber-400 hover:text-white transition-colors shrink-0"
            >
              Sell Now <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative pt-8 pb-12 overflow-hidden">
        {/* Background Decorative Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-blue-600/15 via-amber-500/10 to-transparent rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 text-center relative z-10 space-y-8">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-amber-400 text-xs font-bold uppercase tracking-widest shadow-lg shadow-black/50 backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span>Official #1 NS Coin Trading Hub</span>
            <span className="text-slate-500">|</span>
            <span className="text-blue-400">bKash Instant Escrow</span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight text-white leading-tight">
            Sell your <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 bg-clip-text text-transparent drop-shadow-sm">NS Coin</span> safely & receive payment quickly.
          </h1>

          <p className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-300 font-normal leading-relaxed">
            Transfer coins to verified username <span className="font-mono font-bold text-amber-400 bg-slate-900 px-2 py-0.5 rounded border border-amber-500/30">onlineanupexpert</span> and get cash disbursed directly to your bKash account within minutes.
          </p>

          {/* Call to Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onNavigateToSell()}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-slate-950 font-black text-lg shadow-xl shadow-amber-500/30 hover:scale-105 hover:brightness-110 transition-all duration-300 flex items-center justify-center gap-3 group"
            >
              <Coins className="w-6 h-6 text-slate-950 group-hover:rotate-12 transition-transform" />
              <span>Large Sell Now Button</span>
              <ArrowRight className="w-5 h-5 text-slate-950 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => setActiveTab('leaderboard')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 text-slate-200 font-bold text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2 backdrop-blur-md"
            >
              <Trophy className="w-5 h-5 text-amber-400" />
              <span>View Leaderboard</span>
            </button>
          </div>

          {/* Quick trust metrics */}
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto pt-8 border-t border-white/10">
            <div>
              <p className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">5 - 15m</p>
              <p className="text-xs text-slate-400 font-medium">Average Payout Time</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-blue-400 font-mono">50M+</p>
              <p className="text-xs text-slate-400 font-medium">Coins Processed</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">100%</p>
              <p className="text-xs text-slate-400 font-medium">Escrow Protected</p>
            </div>
          </div>

        </div>
      </section>

      {/* Live Coin Rate Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5" />
            <span>Live Admin Verified Rates</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            Current Live Coin Rate Table
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Updated in real-time by our admin panel. Select a tier below to jump directly to the checkout form with pre-calculated bKash amounts.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {rates.map(tier => (
            <div
              key={tier.id}
              onClick={() => onNavigateToSell(tier.coins)}
              className={`relative rounded-3xl p-6 cursor-pointer transition-all duration-300 group backdrop-blur-md ${
                tier.popular
                  ? 'bg-gradient-to-b from-blue-950/30 via-[#0a0a0a] to-amber-950/30 border-2 border-amber-400/80 shadow-2xl shadow-amber-500/10 scale-105'
                  : 'bg-[#0a0a0a] border border-white/10 hover:border-white/20 hover:bg-white/5 shadow-lg'
              }`}
            >
              {tier.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-black font-black text-[11px] px-3 py-1 rounded-full uppercase tracking-wider shadow">
                  🔥 Most Popular
                </div>
              )}

              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                  <Coins className="w-6 h-6" />
                </div>
                <span className="text-xs font-mono font-semibold text-slate-300 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10">
                  Instant bKash
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-2xl font-black text-white">
                  {tier.coins.toLocaleString()} <span className="text-amber-400 text-sm font-bold">NS Coin</span>
                </h3>
                <div className="flex items-baseline gap-2 pt-2">
                  <span className="text-3xl font-black text-amber-400 font-mono">৳{tier.priceBDT}</span>
                  <span className="text-xs font-semibold text-slate-400">BDT</span>
                  <span className="text-xs text-slate-500 ml-auto">({'$' + tier.priceUSD})</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-bold text-slate-300 group-hover:text-amber-400 transition-colors">
                <span>Sell This Tier</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Leaderboard Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden backdrop-blur-md">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-amber-400" />
                <h2 className="text-2xl sm:text-3xl font-black text-white">Top Gold Sellers Leaderboard</h2>
              </div>
              <p className="text-sm text-slate-400">Recognizing our highest volume verified NS Coin traders</p>
            </div>
            <button
              onClick={() => setActiveTab('leaderboard')}
              className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-amber-400 font-bold text-sm hover:bg-white/10 hover:text-white transition-all flex items-center gap-2"
            >
              View Full Leaderboard <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {leaderboardPreview.slice(0, 3).map((seller, idx) => (
              <div
                key={seller.id}
                className={`p-6 rounded-2xl border flex items-center gap-4 transition-all ${
                  idx === 0
                    ? 'bg-gradient-to-br from-amber-950/30 via-[#0f0f0f] to-[#0a0a0a] border-amber-500/40 shadow-lg shadow-amber-500/10'
                    : idx === 1
                    ? 'bg-[#0a0a0a] border-white/15'
                    : 'bg-[#0a0a0a] border-white/10'
                }`}
              >
                <div className="relative">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl text-slate-950 ${
                    idx === 0
                      ? 'bg-gradient-to-tr from-amber-400 to-amber-200 shadow-md shadow-amber-500/30'
                      : idx === 1
                      ? 'bg-gradient-to-tr from-slate-300 to-slate-400'
                      : 'bg-gradient-to-tr from-amber-700 to-amber-600 text-amber-100'
                  }`}>
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-base truncate">{seller.name}</h4>
                    {idx === 0 && <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-black uppercase">Gold Badge</span>}
                  </div>
                  <p className="text-xs text-slate-400 font-mono">@{seller.username}</p>
                  <div className="flex items-center gap-1.5 mt-2 text-amber-400 font-mono font-bold text-sm">
                    <Coins className="w-4 h-4" />
                    <span>{seller.coinsSold.toLocaleString()} Coins Sold</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-3xl sm:text-4xl font-black text-white">Why Choose NS Coin Sell?</h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            We built this platform with speed, transparency, and top-tier security at the core.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/10 hover:border-white/20 transition-all space-y-4 shadow-lg backdrop-blur-md">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Zap className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white">Lightning bKash Payout</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              No waiting for hours or days. Once our system checks your transfer to username onlineanupexpert, your bKash wallet is credited within 5-15 minutes.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/10 hover:border-white/20 transition-all space-y-4 shadow-lg backdrop-blur-md">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white">Guaranteed Escrow Safety</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Every coin transfer is verified against live screenshot records and transaction IDs, ensuring zero risk of fraud or lost coins.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/10 hover:border-white/20 transition-all space-y-4 shadow-lg backdrop-blur-md">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Star className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white">24/7 AI & Human Support</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Got a question or need urgent assistance? Talk instantly to our built-in NS Coin Assistant or reach our support team on WhatsApp and Telegram.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center space-y-3 mb-10">
          <h2 className="text-3xl font-black text-white">Frequently Asked Questions</h2>
          <p className="text-sm text-slate-400">Everything you need to know about selling NS Coins safely</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#0a0a0a] border border-white/10 overflow-hidden transition-all shadow-md backdrop-blur-md"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full p-6 text-left font-bold text-slate-100 flex items-center justify-between gap-4 hover:text-amber-400 transition-colors"
              >
                <span className="text-base">{faq.q}</span>
                <span className="text-amber-400 text-xl font-mono">{openFaq === idx ? '−' : '+'}</span>
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-6 pt-0 text-sm text-slate-300 border-t border-white/10 leading-relaxed">
                  <p className="pt-4">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
