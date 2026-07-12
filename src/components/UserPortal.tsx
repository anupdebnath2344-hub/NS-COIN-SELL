import React, { useState, useEffect } from 'react';
import { User as UserIcon, Coins, History, Bell, ShieldCheck, Edit2, Check, X, Eye, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { fetchMySellRequests } from '../lib/api';
import { SellRequest } from '../types';

interface UserPortalProps {
  onNavigateToSell: () => void;
}

export const UserPortal: React.FC<UserPortalProps> = ({ onNavigateToSell }) => {
  const { user, updateUser, token } = useAuth();
  const { showToast } = useTheme();

  const [activeSubTab, setActiveSubTab] = useState<'history' | 'profile' | 'notifications'>('history');
  const [requests, setRequests] = useState<SellRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewScreenshotModal, setViewScreenshotModal] = useState<string | null>(null);

  // Profile Edit State
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editBkash, setEditBkash] = useState(user?.bkashNumber || '');

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetchMySellRequests()
      .then(data => setRequests(data))
      .finally(() => setLoading(false));
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: editName, phone: editPhone, bkashNumber: editBkash })
      });
      if (!res.ok) throw new Error('Failed to update profile');
      const data = await res.json();
      updateUser(data.user);
      setEditingProfile(false);
      showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Error updating profile', 'error');
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <UserIcon className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white">Please log in to view your profile</h2>
        <p className="text-sm text-slate-400">You must be logged in to view your sell history, notifications, and rank.</p>
      </div>
    );
  }

  // Simulated notifications based on requests
  const notifications = requests.map(req => ({
    id: req.id,
    title: `Order #${req.id} ${req.status}`,
    message: req.status === 'Approved'
      ? `Your sale of ${req.coinAmount} NS Coins has been approved and ৳${req.payoutAmountBDT} BDT sent to bKash!`
      : req.status === 'Rejected'
      ? `Your order was rejected: ${req.adminNote || 'Invalid verification details'}`
      : `Your order for ${req.coinAmount} Coins is currently under review by escrow admins.`,
    time: req.updatedAt || req.createdAt,
    type: req.status
  }));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* Top Banner Overview */}
      <div className="rounded-3xl bg-[#0a0a0a] border border-white/10 p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 backdrop-blur-md">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-blue-500 via-amber-400 to-amber-600 flex items-center justify-center font-black text-3xl text-black shadow-lg shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-white">{user.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold text-xs">
                Verified Seller
              </span>
            </div>
            <p className="text-sm text-slate-400 font-mono">@{user.username} | {user.email}</p>
            <p className="text-xs text-slate-500 mt-1">Default bKash: <span className="font-mono text-amber-300 font-bold">{user.bkashNumber || user.phone}</span></p>
          </div>
        </div>

        {/* Rank & Stats Badges */}
        <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 shrink-0">
          <div className="text-center px-4 border-r border-white/10">
            <span className="text-xs font-bold text-slate-400 uppercase">Leaderboard Rank</span>
            <p className="text-2xl font-black text-amber-400 font-mono">
              {user.totalSoldCoins > 20000 ? '🥇 Top 3' : user.totalSoldCoins > 5000 ? '⭐ Top 10' : '🌱 Rising'}
            </p>
          </div>
          <div className="text-center px-4">
            <span className="text-xs font-bold text-slate-400 uppercase">Total Coins Sold</span>
            <p className="text-2xl font-black text-white font-mono">{(user.totalSoldCoins || 0).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex border-b border-slate-800 gap-6">
        <button
          onClick={() => setActiveSubTab('history')}
          className={`pb-3 font-bold text-sm flex items-center gap-2 border-b-2 transition-all ${
            activeSubTab === 'history' ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Sell History ({requests.length})</span>
        </button>
        <button
          onClick={() => setActiveSubTab('notifications')}
          className={`pb-3 font-bold text-sm flex items-center gap-2 border-b-2 transition-all ${
            activeSubTab === 'notifications' ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Notifications ({notifications.length})</span>
        </button>
        <button
          onClick={() => setActiveSubTab('profile')}
          className={`pb-3 font-bold text-sm flex items-center gap-2 border-b-2 transition-all ${
            activeSubTab === 'profile' ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>Profile Settings</span>
        </button>
      </div>

      {/* Tab 1: Sell History */}
      {activeSubTab === 'history' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-lg">My Transaction History</h3>
            <button
              onClick={onNavigateToSell}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs shadow-md"
            >
              + New Sell Order
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400">Loading your history...</div>
          ) : requests.length === 0 ? (
            <div className="p-12 rounded-3xl bg-[#0a0a0a] border border-white/10 text-center space-y-3 backdrop-blur-md">
              <Coins className="w-10 h-10 text-slate-600 mx-auto" />
              <h4 className="font-bold text-white">No sell requests found</h4>
              <p className="text-xs text-slate-400">You haven't submitted any NS Coin sell orders yet.</p>
              <button
                onClick={onNavigateToSell}
                className="px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm"
              >
                Sell Coins Now
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#0a0a0a] border border-white/10 overflow-hidden shadow-xl backdrop-blur-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-white/5">
                      <th className="py-3.5 px-5">Order ID / Date</th>
                      <th className="py-3.5 px-5">Coins</th>
                      <th className="py-3.5 px-5">Payout Amount</th>
                      <th className="py-3.5 px-5">Method</th>
                      <th className="py-3.5 px-5">Screenshot</th>
                      <th className="py-3.5 px-5">Status / Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-sm">
                    {requests.map(req => (
                      <tr key={req.id} className="hover:bg-white/5">
                        <td className="py-4 px-5 font-mono">
                          <p className="font-bold text-white">{req.id}</p>
                          <p className="text-xs text-slate-500">{new Date(req.createdAt).toLocaleDateString()}</p>
                        </td>
                        <td className="py-4 px-5 font-mono font-bold text-amber-400">
                          {req.coinAmount.toLocaleString()} NS
                        </td>
                        <td className="py-4 px-5 font-mono font-black text-white">
                          ৳{req.payoutAmountBDT} BDT
                        </td>
                        <td className="py-4 px-5">
                          <span className="text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-1 rounded border border-rose-500/30">
                            ✔ bKash ({req.phone})
                          </span>
                        </td>
                        <td className="py-4 px-5">
                          <button
                            onClick={() => setViewScreenshotModal(req.screenshotUrl)}
                            className="flex items-center gap-1.5 text-xs text-amber-400 hover:underline font-bold"
                          >
                            <Eye className="w-4 h-4" /> View Receipt
                          </button>
                        </td>
                        <td className="py-4 px-5">
                          <div className="space-y-1">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              req.status === 'Approved'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : req.status === 'Rejected'
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            }`}>
                              {req.status === 'Approved' && <CheckCircle2 className="w-3.5 h-3.5" />}
                              {req.status === 'Rejected' && <XCircle className="w-3.5 h-3.5" />}
                              {req.status === 'Pending' && <Clock className="w-3.5 h-3.5" />}
                              {req.status}
                            </span>
                            {req.adminNote && (
                              <p className="text-[11px] text-slate-400 max-w-xs">{req.adminNote}</p>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Notifications */}
      {activeSubTab === 'notifications' && (
        <div className="space-y-4 max-w-3xl">
          <h3 className="font-bold text-white text-lg">Order & System Notifications</h3>
          <div className="space-y-3">
            {notifications.map(notif => (
              <div
                key={notif.id}
                className="p-4 rounded-2xl bg-[#0a0a0a] border border-white/10 flex items-start gap-4 backdrop-blur-md shadow-md"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  notif.type === 'Approved' ? 'bg-emerald-500/20 text-emerald-400' : notif.type === 'Rejected' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                }`}>
                  <Bell className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-white text-sm">{notif.title}</h4>
                    <span className="text-[11px] text-slate-500">{new Date(notif.time).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{notif.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Profile Settings */}
      {activeSubTab === 'profile' && (
        <div className="max-w-2xl rounded-3xl bg-[#0a0a0a] border border-white/10 p-8 space-y-6 backdrop-blur-md shadow-2xl">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-lg">Personal Information</h3>
            {!editingProfile && (
              <button
                onClick={() => setEditingProfile(true)}
                className="flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:underline"
              >
                <Edit2 className="w-4 h-4" /> Edit Profile
              </button>
            )}
          </div>

          {editingProfile ? (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Phone Number</label>
                <input
                  type="text"
                  required
                  value={editPhone}
                  onChange={e => setEditPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Default bKash Number</label>
                <input
                  type="text"
                  value={editBkash}
                  onChange={e => setEditBkash(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="px-6 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 text-sm divide-y divide-white/10">
              <div className="pt-3 flex justify-between">
                <span className="text-slate-400">Full Name</span>
                <span className="font-bold text-white">{user.name}</span>
              </div>
              <div className="pt-3 flex justify-between">
                <span className="text-slate-400">Email Address</span>
                <span className="font-mono text-white">{user.email}</span>
              </div>
              <div className="pt-3 flex justify-between">
                <span className="text-slate-400">Username</span>
                <span className="font-mono text-amber-400">@{user.username}</span>
              </div>
              <div className="pt-3 flex justify-between">
                <span className="text-slate-400">Phone Number</span>
                <span className="font-mono text-white">{user.phone}</span>
              </div>
              <div className="pt-3 flex justify-between">
                <span className="text-slate-400">Default bKash Number</span>
                <span className="font-mono text-rose-400 font-bold">{user.bkashNumber || user.phone}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Full Screen Screenshot Zoom Modal */}
      {viewScreenshotModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-700 rounded-3xl p-4 overflow-auto">
            <button
              onClick={() => setViewScreenshotModal(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-white hover:bg-rose-600 transition-colors"
            >
              ✕
            </button>
            <h4 className="text-sm font-bold text-slate-300 mb-3 px-2">Transfer Receipt Verification</h4>
            <img src={viewScreenshotModal} alt="Full Receipt" className="max-h-[75vh] mx-auto rounded-xl" />
          </div>
        </div>
      )}

    </div>
  );
};
