import React, { useState, useEffect } from 'react';
import { Trophy, Award, Medal, Coins, Flame, Star, Sparkles } from 'lucide-react';
import { fetchLeaderboard } from '../lib/api';

export const LeaderboardView: React.FC = () => {
  const [period, setPeriod] = useState<'Daily' | 'Weekly' | 'Monthly' | 'All Time'>('All Time');
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchLeaderboard(period)
      .then(data => {
        // Adjust simulated daily/weekly/monthly scaling for realistic demo view if needed
        const scaled = data.map((item: any, i: number) => {
          let multiplier = 1;
          if (period === 'Daily') multiplier = 0.15;
          if (period === 'Weekly') multiplier = 0.45;
          if (period === 'Monthly') multiplier = 0.8;
          return {
            ...item,
            coinsSold: Math.round(item.coinsSold * multiplier) || (20 - i) * 500
          };
        }).sort((a: any, b: any) => b.coinsSold - a.coinsSold);

        // Re-assign ranks
        setLeaderboard(scaled.map((s: any, idx: number) => ({
          ...s,
          rank: idx + 1,
          badge: idx === 0 ? 'Gold' : idx === 1 ? 'Silver' : idx === 2 ? 'Bronze' : null
        })));
      })
      .finally(() => setLoading(false));
  }, [period]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-10">
      
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider">
          <Trophy className="w-4 h-4" />
          <span>Top Gold Badge Hall of Fame</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">Seller Leaderboard</h1>
        <p className="text-slate-400 max-w-xl mx-auto text-sm">
          Ranked automatically by total verified NS Coins sold. Top 3 Gold, Silver, and Bronze badge holders receive monthly cash bonuses!
        </p>
      </div>

      {/* Categories Tabs */}
      <div className="flex justify-center">
        <div className="inline-flex p-1.5 rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-xl backdrop-blur-md">
          {(['Daily', 'Weekly', 'Monthly', 'All Time'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setPeriod(tab)}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
                period === tab
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md scale-105'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Podium */}
      {!loading && leaderboard.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-6 pb-4">
          
          {/* 2nd Place Silver */}
          <div className="order-2 md:order-1 bg-[#0a0a0a] border border-white/15 rounded-3xl p-6 text-center space-y-4 shadow-xl relative transform md:-translate-y-4 backdrop-blur-md">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-slate-300 to-slate-400 text-black font-black text-xs px-4 py-1 rounded-full uppercase shadow">
              🥈 2nd Place Silver
            </div>
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-tr from-slate-300 to-slate-400 flex items-center justify-center font-black text-3xl text-black shadow-lg mt-2">
              {leaderboard[1].name.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-white text-lg truncate">{leaderboard[1].name}</h3>
              <p className="text-xs font-mono text-slate-400">@{leaderboard[1].username}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <span className="text-xl font-black text-slate-300 font-mono">{leaderboard[1].coinsSold.toLocaleString()}</span>
              <span className="block text-[10px] text-slate-400 uppercase font-bold">NS Coins Sold</span>
            </div>
          </div>

          {/* 1st Place Gold */}
          <div className="order-1 md:order-2 bg-gradient-to-b from-blue-950/40 via-[#0a0a0a] to-[#0a0a0a] border-2 border-amber-400 rounded-3xl p-8 text-center space-y-5 shadow-2xl shadow-amber-500/20 relative transform scale-105 z-10 backdrop-blur-md">
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 text-black font-black text-sm px-5 py-1.5 rounded-full uppercase tracking-wider shadow-lg flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 fill-black" />
              <span>🥇 Top 3 Gold Badge</span>
            </div>
            <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-tr from-amber-400 via-amber-300 to-amber-600 flex items-center justify-center font-black text-4xl text-black shadow-xl shadow-amber-500/30 mt-4">
              {leaderboard[0].name.charAt(0)}
            </div>
            <div>
              <h3 className="font-black text-amber-300 text-xl truncate">{leaderboard[0].name}</h3>
              <p className="text-sm font-mono text-amber-400/80">@{leaderboard[0].username}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-3xl font-black text-amber-400 font-mono">{leaderboard[0].coinsSold.toLocaleString()}</span>
              <span className="block text-xs text-amber-400 uppercase font-extrabold mt-0.5">NS Coins Sold</span>
            </div>
          </div>

          {/* 3rd Place Bronze */}
          <div className="order-3 bg-[#0a0a0a] border border-white/15 rounded-3xl p-6 text-center space-y-4 shadow-xl relative transform md:-translate-y-6 backdrop-blur-md">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-700 to-amber-600 text-amber-100 font-black text-xs px-4 py-1 rounded-full uppercase shadow">
              🥉 3rd Place Bronze
            </div>
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-tr from-amber-700 to-amber-600 flex items-center justify-center font-black text-3xl text-amber-100 shadow-lg mt-2">
              {leaderboard[2].name.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-white text-lg truncate">{leaderboard[2].name}</h3>
              <p className="text-xs font-mono text-slate-400">@{leaderboard[2].username}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <span className="text-xl font-black text-amber-500 font-mono">{leaderboard[2].coinsSold.toLocaleString()}</span>
              <span className="block text-[10px] text-slate-400 uppercase font-bold">NS Coins Sold</span>
            </div>
          </div>

        </div>
      )}

      {/* Leaderboard Table List */}
      <div className="rounded-3xl bg-[#0a0a0a] border border-white/10 shadow-2xl overflow-hidden backdrop-blur-md">
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <h3 className="font-bold text-white text-base">Full Rankings Table ({period})</h3>
          <span className="text-xs text-slate-400 font-mono">Updated Real-time</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 animate-pulse">Calculating rankings...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Rank</th>
                  <th className="py-4 px-6">Seller Profile</th>
                  <th className="py-4 px-6">Username</th>
                  <th className="py-4 px-6 text-right">Coins Sold</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {leaderboard.map(item => (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-4 px-6 font-mono font-bold">
                      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-xl font-black ${
                        item.rank === 1
                          ? 'bg-amber-400 text-slate-950 shadow-md'
                          : item.rank === 2
                          ? 'bg-slate-300 text-slate-950'
                          : item.rank === 3
                          ? 'bg-amber-700 text-amber-100'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        #{item.rank}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500/20 to-blue-500/20 border border-slate-700 flex items-center justify-center font-bold text-amber-400">
                          {item.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-white flex items-center gap-2">
                            {item.name}
                            {item.badge && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold uppercase">
                                {item.badge} Badge
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-400">@{item.username}</td>
                    <td className="py-4 px-6 text-right">
                      <span className="font-mono font-black text-amber-400 text-base">
                        {item.coinsSold.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-500 ml-1 font-semibold">Coins</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
