import React, { useState, useEffect } from 'react';
import {
  BarChart3, Users, Coins, Bell, Settings as SettingsIcon, ShieldAlert,
  CheckCircle2, XCircle, Trash2, Eye, Download, Upload, Search, Filter,
  TrendingUp, RefreshCw, AlertTriangle, FileSpreadsheet, Lock, UserCheck, UserX
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  fetchDashboardOverview, fetchAllSellRequests, updateSellRequestStatus, deleteSellRequest,
  fetchAllUsers, banUser, deleteUser, fetchRates, updateRates, fetchAllNotices,
  createNotice, updateNotice, deleteNotice, fetchSettings, updateSettings,
  fetchActivityLogs, fetchDatabaseBackup, restoreDatabaseBackup
} from '../lib/api';
import { SellRequest, User, CoinRateTier, Notice, WebsiteSettings, ActivityLog, DashboardOverview } from '../types';

export const AdminDashboard: React.FC<{ onRefreshHomepage: () => void }> = ({ onRefreshHomepage }) => {
  const { user, isAdmin } = useAuth();
  const { showToast } = useTheme();

  const [activeTab, setActiveTab] = useState<'overview' | 'requests' | 'users' | 'rates' | 'notices' | 'settings' | 'logs' | 'backup'>('overview');
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [requests, setRequests] = useState<SellRequest[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [rates, setRates] = useState<CoinRateTier[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [settings, setSettingsData] = useState<WebsiteSettings | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [reqSearch, setReqSearch] = useState('');
  const [reqFilterStatus, setReqFilterStatus] = useState<string>('All');
  const [userSearch, setUserSearch] = useState('');

  // Modals
  const [viewScreenshot, setViewScreenshot] = useState<string | null>(null);
  const [userHistoryModal, setUserHistoryModal] = useState<User | null>(null);
  const [rejectNoteModal, setRejectNoteModal] = useState<{ reqId: string } | null>(null);
  const [rejectNoteInput, setRejectNoteInput] = useState('');

  // New Notice form
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticePriority, setNoticePriority] = useState<'Urgent' | 'Info' | 'Promo'>('Info');

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [ov, reqList, userList, rateList, notList, setList, logList] = await Promise.all([
        fetchDashboardOverview(),
        fetchAllSellRequests(),
        fetchAllUsers(),
        fetchRates(),
        fetchAllNotices(),
        fetchSettings(),
        fetchActivityLogs()
      ]);
      setOverview(ov);
      setRequests(reqList);
      setUsers(userList);
      setRates(rateList);
      setNotices(notList);
      setSettingsData(setList);
      setLogs(logList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) loadAllData();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <ShieldAlert className="w-16 h-16 text-rose-500 mx-auto" />
        <h2 className="text-2xl font-bold text-white">Access Denied</h2>
        <p className="text-sm text-slate-400">You do not have administrator permissions to view this control panel.</p>
      </div>
    );
  }

  // Handle Request Actions
  const handleApprove = async (id: string) => {
    try {
      await updateSellRequestStatus(id, 'Approved', 'Verified and paid via bKash.');
      showToast('✔ Request Approved & Coins Credited!', 'success');
      loadAllData();
      onRefreshHomepage();
    } catch (err: any) {
      showToast(err.message || 'Error approving request', 'error');
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectNoteModal) return;
    try {
      await updateSellRequestStatus(rejectNoteModal.reqId, 'Rejected', rejectNoteInput || 'Verification failed.');
      showToast('Request Rejected.', 'info');
      setRejectNoteModal(null);
      setRejectNoteInput('');
      loadAllData();
    } catch (err: any) {
      showToast(err.message || 'Error rejecting request', 'error');
    }
  };

  const handleDeleteReq = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this request record?')) return;
    await deleteSellRequest(id);
    showToast('Record deleted.', 'info');
    loadAllData();
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Order ID,Date,Name,Email,Phone,NS Username,Coins,Payout BDT,Status,Admin Note'];
    const rows = requests.map(r =>
      `"${r.id}","${r.createdAt}","${r.userName}","${r.userEmail}","${r.phone}","${r.nsCoinUsername}",${r.coinAmount},${r.payoutAmountBDT},"${r.status}","${r.adminNote || ''}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `nscoin_sell_orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported CSV successfully!', 'success');
  };

  // User Ban Actions
  const handleToggleBan = async (u: User) => {
    await banUser(u.id, !u.isBanned);
    showToast(`User ${u.name} ${u.isBanned ? 'unbanned' : 'banned'}.`, 'success');
    loadAllData();
  };

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm('Delete this user completely?')) return;
    await deleteUser(id);
    showToast('User deleted.', 'info');
    loadAllData();
  };

  // Save Rates
  const handleSaveRates = async () => {
    try {
      await updateRates(rates);
      showToast('✔ Live Coin Rates Updated!', 'success');
      onRefreshHomepage();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Notice Actions
  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle || !noticeContent) return;
    await createNotice({ title: noticeTitle, content: noticeContent, priority: noticePriority, isActive: true });
    setNoticeTitle('');
    setNoticeContent('');
    showToast('Notice published live!', 'success');
    loadAllData();
    onRefreshHomepage();
  };

  const handleToggleNotice = async (not: Notice) => {
    await updateNotice(not.id, { isActive: !not.isActive });
    loadAllData();
    onRefreshHomepage();
  };

  const handleDeleteNotice = async (id: string) => {
    await deleteNotice(id);
    loadAllData();
    onRefreshHomepage();
  };

  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    await updateSettings(settings);
    showToast('Website configuration saved!', 'success');
    onRefreshHomepage();
  };

  // Backup & Restore
  const handleDownloadBackup = async () => {
    const data = await fetchDatabaseBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nscoin_database_backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    showToast('Database backup JSON exported.', 'success');
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const json = JSON.parse(ev.target?.result as string);
        const ok = await restoreDatabaseBackup(json);
        if (ok) {
          showToast('✔ Database restored successfully!', 'success');
          loadAllData();
          onRefreshHomepage();
        } else {
          showToast('Invalid backup file structure.', 'error');
        }
      } catch {
        showToast('Error parsing JSON file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  // Filtered requests
  const filteredRequests = requests.filter(r => {
    const matchStatus = reqFilterStatus === 'All' || r.status === reqFilterStatus;
    const searchLower = reqSearch.toLowerCase();
    const matchSearch = !reqSearch || r.id.toLowerCase().includes(searchLower) || r.userName.toLowerCase().includes(searchLower) || r.nsCoinUsername.toLowerCase().includes(searchLower) || r.phone.includes(reqSearch);
    return matchStatus && matchSearch;
  });

  const filteredUsers = users.filter(u => {
    const searchLower = userSearch.toLowerCase();
    return !userSearch || u.name.toLowerCase().includes(searchLower) || u.email.toLowerCase().includes(searchLower) || u.username.toLowerCase().includes(searchLower) || u.phone.includes(userSearch);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0a0a0a] border border-white/10 p-6 rounded-3xl shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 via-amber-400 to-amber-600 flex items-center justify-center text-black font-black shadow">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">NS Coin Admin Command Center</h1>
            <p className="text-xs text-slate-400">Production Control, Escrow Dispersals & Analytics</p>
          </div>
        </div>
        <button
          onClick={loadAllData}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Live Data
        </button>
      </div>

      {/* Admin Nav Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'overview', label: 'Overview & Charts', icon: TrendingUp },
          { id: 'requests', label: `Sell Requests (${requests.filter(r => r.status === 'Pending').length} Pending)`, icon: Coins },
          { id: 'users', label: `Users (${users.length})`, icon: Users },
          { id: 'rates', label: 'Coin Rate Editor', icon: RefreshCw },
          { id: 'notices', label: 'Notice Ticker', icon: Bell },
          { id: 'settings', label: 'Platform Settings', icon: SettingsIcon },
          { id: 'logs', label: 'Activity Logs', icon: FileSpreadsheet },
          { id: 'backup', label: 'Backup & Restore', icon: Download }
        ].map(tab => {
          const Icon = tab.icon;
          const isAct = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs transition-all ${
                isAct
                  ? 'bg-amber-500 text-black shadow-md font-extrabold scale-105'
                  : 'bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:border-white/20'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && overview && (
        <div className="space-y-8">
          {/* Overview 8 Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Total Users</span>
              <p className="text-2xl font-black text-white font-mono">{overview.totalUsers}</p>
              <p className="text-[10px] text-emerald-400">+{overview.todaysUsers} today</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-amber-500/40 space-y-1 bg-gradient-to-b from-amber-500/5 to-transparent">
              <span className="text-xs font-bold text-amber-400 uppercase">Pending Orders</span>
              <p className="text-2xl font-black text-amber-400 font-mono">{overview.pendingRequests}</p>
              <p className="text-[10px] text-slate-400">Requires review</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Approved Orders</span>
              <p className="text-2xl font-black text-emerald-400 font-mono">{overview.approvedRequests}</p>
              <p className="text-[10px] text-slate-400">Disbursed successfully</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Rejected Orders</span>
              <p className="text-2xl font-black text-rose-400 font-mono">{overview.rejectedRequests}</p>
              <p className="text-[10px] text-slate-400">Verification failed</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Total Coins Sold</span>
              <p className="text-2xl font-black text-blue-400 font-mono">{overview.totalCoinsReceived.toLocaleString()}</p>
              <p className="text-[10px] text-slate-400">All-time volume</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Today's Coins</span>
              <p className="text-2xl font-black text-white font-mono">{overview.todaysCoins.toLocaleString()}</p>
              <p className="text-[10px] text-emerald-400">Last 24 hours</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Today's Users</span>
              <p className="text-2xl font-black text-amber-300 font-mono">{overview.todaysUsers}</p>
              <p className="text-[10px] text-slate-400">New registrations</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase">Website Visitors</span>
              <p className="text-2xl font-black text-purple-400 font-mono">{overview.websiteVisitors.toLocaleString()}</p>
              <p className="text-[10px] text-slate-400">Live analytics counter</p>
            </div>
          </div>

          {/* Dashboard Graph */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-xl">
            <h3 className="font-bold text-white text-base">7-Day Coin Sales Volume Chart</h3>
            <div className="flex items-end gap-3 h-48 pt-6 border-b border-slate-800 px-2">
              {overview.chartData.map((d, i) => {
                const maxCoins = Math.max(...overview.chartData.map(x => x.coins), 10000);
                const heightPct = Math.min(100, Math.max(12, (d.coins / maxCoins) * 100));
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] bg-slate-950 px-2 py-1 rounded text-amber-300 font-mono absolute -translate-y-8">
                      {d.coins.toLocaleString()} Coins
                    </div>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-[40px] rounded-t-xl bg-gradient-to-t from-amber-600 to-amber-400 group-hover:brightness-125 transition-all shadow-md"
                    />
                    <span className="text-[10px] font-mono text-slate-400">{d.date}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Latest Requests Table Preview */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-white text-base">Latest Pending Sell Orders</h3>
              <button onClick={() => setActiveTab('requests')} className="text-xs text-amber-400 font-bold hover:underline">
                View All Orders →
              </button>
            </div>
            <div className="space-y-2">
              {requests.slice(0, 5).map(req => (
                <div key={req.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`w-2.5 h-2.5 rounded-full ${req.status === 'Pending' ? 'bg-amber-400 animate-pulse' : req.status === 'Approved' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                    <div>
                      <p className="font-bold text-white text-sm">{req.userName} ({req.coinAmount.toLocaleString()} Coins)</p>
                      <p className="text-xs text-slate-400 font-mono">bKash: {req.phone} | Payout: ৳{req.payoutAmountBDT}</p>
                    </div>
                  </div>
                  {req.status === 'Pending' ? (
                    <div className="flex gap-2">
                      <button onClick={() => handleApprove(req.id)} className="px-3 py-1 rounded bg-emerald-500 text-slate-950 font-bold text-xs">Approve</button>
                      <button onClick={() => setRejectNoteModal({ reqId: req.id })} className="px-3 py-1 rounded bg-rose-500/20 text-rose-400 font-bold text-xs">Reject</button>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 font-bold">{req.status}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SELL REQUEST MANAGEMENT */}
      {activeTab === 'requests' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search order ID, username, phone..."
                  value={reqSearch}
                  onChange={e => setReqSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs w-64 focus:outline-none focus:border-amber-400"
                />
              </div>
              <select
                value={reqFilterStatus}
                onChange={e => setReqFilterStatus(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending Only</option>
                <option value="Approved">Approved Only</option>
                <option value="Rejected">Rejected Only</option>
              </select>
            </div>

            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold text-xs hover:bg-emerald-500 hover:text-slate-950 transition-all"
            >
              <FileSpreadsheet className="w-4 h-4" /> Export CSV
            </button>
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-x-auto shadow-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950 font-bold text-slate-400 uppercase">
                  <th className="p-3.5">Order ID</th>
                  <th className="p-3.5">User Details</th>
                  <th className="p-3.5">Coins</th>
                  <th className="p-3.5">Payout BDT</th>
                  <th className="p-3.5">Method</th>
                  <th className="p-3.5">Screenshot</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredRequests.map(req => (
                  <tr key={req.id} className="hover:bg-slate-800/40">
                    <td className="p-3.5 font-mono font-bold text-amber-400">{req.id}</td>
                    <td className="p-3.5">
                      <p className="font-bold text-white">{req.userName}</p>
                      <p className="text-slate-400 font-mono">@{req.nsCoinUsername}</p>
                    </td>
                    <td className="p-3.5 font-mono font-bold text-white">{req.coinAmount.toLocaleString()}</td>
                    <td className="p-3.5 font-mono font-black text-amber-300">৳{req.payoutAmountBDT}</td>
                    <td className="p-3.5 font-mono text-rose-400">{req.phone}</td>
                    <td className="p-3.5">
                      <button
                        onClick={() => setViewScreenshot(req.screenshotUrl)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 text-amber-400 hover:bg-slate-700 font-bold"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Receipt
                      </button>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded font-bold ${
                        req.status === 'Approved' ? 'bg-emerald-500/20 text-emerald-400' : req.status === 'Rejected' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      {req.status === 'Pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(req.id)}
                            className="px-2.5 py-1 rounded bg-emerald-500 text-slate-950 font-bold"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => setRejectNoteModal({ reqId: req.id })}
                            className="px-2.5 py-1 rounded bg-rose-500/20 text-rose-400 font-bold"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleDeleteReq(req.id)}
                        className="p-1 rounded text-slate-500 hover:text-rose-400"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search user by name, email, phone..."
              value={userSearch}
              onChange={e => setUserSearch(e.target.value)}
              className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs w-72 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-x-auto shadow-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950 font-bold text-slate-400 uppercase">
                  <th className="p-3.5">Name / Email</th>
                  <th className="p-3.5">Username</th>
                  <th className="p-3.5">Phone</th>
                  <th className="p-3.5">Coins Sold</th>
                  <th className="p-3.5">Role</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-slate-800/40">
                    <td className="p-3.5">
                      <p className="font-bold text-white">{u.name}</p>
                      <p className="text-slate-400 font-mono">{u.email}</p>
                    </td>
                    <td className="p-3.5 font-mono text-amber-400">@{u.username}</td>
                    <td className="p-3.5 font-mono">{u.phone}</td>
                    <td className="p-3.5 font-mono font-bold text-white">{(u.totalSoldCoins || 0).toLocaleString()}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded font-bold ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-slate-800 text-slate-300'}`}>
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3.5">
                      {u.isBanned ? (
                        <span className="text-rose-400 font-bold flex items-center gap-1"><UserX className="w-3.5 h-3.5" /> Banned</span>
                      ) : (
                        <span className="text-emerald-400 font-bold flex items-center gap-1"><UserCheck className="w-3.5 h-3.5" /> Active</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right space-x-1.5">
                      <button
                        onClick={() => setUserHistoryModal(u)}
                        className="px-2.5 py-1 rounded bg-slate-800 text-amber-400 hover:bg-slate-700 font-bold"
                      >
                        History
                      </button>
                      {u.role !== 'admin' && (
                        <>
                          <button
                            onClick={() => handleToggleBan(u)}
                            className={`px-2.5 py-1 rounded font-bold ${u.isBanned ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}
                          >
                            {u.isBanned ? 'Unban' : 'Ban'}
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1 rounded text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: COIN RATE MANAGEMENT */}
      {activeTab === 'rates' && (
        <div className="max-w-3xl rounded-3xl bg-slate-900/90 border border-slate-800 p-8 space-y-6">
          <div>
            <h3 className="font-bold text-white text-lg">Live Coin Rate Editor</h3>
            <p className="text-xs text-slate-400">Edit price tiers below and click Save. The homepage will update instantaneously.</p>
          </div>

          <div className="space-y-4">
            {rates.map((tier, idx) => (
              <div key={tier.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">Coin Amount</label>
                  <input
                    type="number"
                    value={tier.coins}
                    onChange={e => {
                      const copy = [...rates];
                      copy[idx].coins = Number(e.target.value);
                      setRates(copy);
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-amber-400 uppercase">Price BDT (৳)</label>
                  <input
                    type="number"
                    value={tier.priceBDT}
                    onChange={e => {
                      const copy = [...rates];
                      copy[idx].priceBDT = Number(e.target.value);
                      setRates(copy);
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-amber-500/40 text-amber-400 font-mono font-bold text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">Price USD ($)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={tier.priceUSD}
                    onChange={e => {
                      const copy = [...rates];
                      copy[idx].priceUSD = Number(e.target.value);
                      setRates(copy);
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-sm"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={handleSaveRates}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-sm shadow-lg"
          >
            Save Live Coin Rates
          </button>
        </div>
      )}

      {/* TAB 5: NOTICE MANAGEMENT */}
      {activeTab === 'notices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 rounded-3xl bg-slate-900/90 border border-slate-800 p-6 space-y-4">
            <h3 className="font-bold text-white text-base">Create Live Ticker Notice</h3>
            <form onSubmit={handleCreateNotice} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ⚡ Fast bKash Payouts Active!"
                  value={noticeTitle}
                  onChange={e => setNoticeTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Content</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Announcement message displayed on homepage ticker..."
                  value={noticeContent}
                  onChange={e => setNoticeContent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Priority Badge</label>
                <select
                  value={noticePriority}
                  onChange={e => setNoticePriority(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                >
                  <option value="Urgent">Urgent</option>
                  <option value="Promo">Promo</option>
                  <option value="Info">Info</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
              >
                Publish Notice
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="font-bold text-white text-base">All Published Notices</h3>
            {notices.map(n => (
              <div key={n.id} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-amber-400">[{n.priority}]</span>
                    <h4 className="font-bold text-white text-sm">{n.title}</h4>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{n.content}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleToggleNotice(n)}
                    className={`px-3 py-1 rounded font-bold text-xs ${n.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}
                  >
                    {n.isActive ? 'Active' : 'Hidden'}
                  </button>
                  <button
                    onClick={() => handleDeleteNotice(n.id)}
                    className="p-1.5 rounded text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: SETTINGS */}
      {activeTab === 'settings' && settings && (
        <form onSubmit={handleSaveSettings} className="max-w-3xl rounded-3xl bg-slate-900/90 border border-slate-800 p-8 space-y-6">
          <h3 className="font-bold text-white text-lg">Website & Escrow Configuration</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Website Name</label>
              <input
                type="text"
                value={settings.websiteName}
                onChange={e => setSettingsData({ ...settings, websiteName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-amber-400 uppercase mb-1">Verified bKash Username</label>
              <input
                type="text"
                value={settings.bkashUsername}
                onChange={e => setSettingsData({ ...settings, bkashUsername: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-amber-500/40 text-amber-400 font-mono font-bold text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Contact Email</label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={e => setSettingsData({ ...settings, contactEmail: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Contact Phone / WhatsApp</label>
              <input
                type="text"
                value={settings.contactPhone}
                onChange={e => setSettingsData({ ...settings, contactPhone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm"
          >
            Save Configuration
          </button>
        </form>
      )}

      {/* TAB 7: ACTIVITY LOGS */}
      {activeTab === 'logs' && (
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950 font-bold text-slate-400 uppercase">
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Admin</th>
                <th className="p-3.5">Action Taken</th>
                <th className="p-3.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {logs.map(l => (
                <tr key={l.id} className="hover:bg-slate-800/40">
                  <td className="p-3.5 text-slate-500 font-mono">{new Date(l.timestamp).toLocaleString()}</td>
                  <td className="p-3.5 font-bold text-amber-400">{l.adminName}</td>
                  <td className="p-3.5 font-bold text-white">{l.action}</td>
                  <td className="p-3.5 text-slate-300">{l.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 8: BACKUP & RESTORE */}
      {activeTab === 'backup' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
          <div className="p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4 text-center">
            <Download className="w-12 h-12 text-amber-400 mx-auto" />
            <h3 className="font-bold text-white text-lg">Export Database JSON</h3>
            <p className="text-xs text-slate-400">Download full snapshot of users, sell orders, coin rates, and settings.</p>
            <button
              onClick={handleDownloadBackup}
              className="px-6 py-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm w-full"
            >
              Download Backup JSON
            </button>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4 text-center">
            <Upload className="w-12 h-12 text-blue-400 mx-auto" />
            <h3 className="font-bold text-white text-lg">Restore Database JSON</h3>
            <p className="text-xs text-slate-400">Upload a saved `.json` backup file to restore system state immediately.</p>
            <label className="block px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm cursor-pointer">
              Select Backup JSON File
              <input type="file" accept=".json" onChange={handleRestoreFile} className="hidden" />
            </label>
          </div>
        </div>
      )}

      {/* Screenshot Zoom Modal */}
      {viewScreenshot && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-700 rounded-3xl p-4 overflow-auto">
            <button onClick={() => setViewScreenshot(null)} className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-white">✕</button>
            <img src={viewScreenshot} alt="Receipt" className="max-h-[75vh] mx-auto rounded-xl" />
          </div>
        </div>
      )}

      {/* User History Modal */}
      {userHistoryModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 max-h-[85vh] overflow-auto">
            <button onClick={() => setUserHistoryModal(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">✕</button>
            <h3 className="font-bold text-white text-lg">Sell History for {userHistoryModal.name} ({userHistoryModal.email})</h3>
            <div className="space-y-2">
              {requests.filter(r => r.userId === userHistoryModal.id || r.userEmail === userHistoryModal.email).map(r => (
                <div key={r.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-bold text-amber-400">{r.coinAmount.toLocaleString()} Coins</span>
                    <span className="text-slate-400 ml-2">({new Date(r.createdAt).toLocaleDateString()})</span>
                  </div>
                  <span className="font-bold text-white">৳{r.payoutAmountBDT} BDT</span>
                  <span className="text-emerald-400 font-bold">{r.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Reject Note Modal */}
      {rejectNoteModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-md w-full space-y-4">
            <h3 className="font-bold text-white text-base">Rejection Reason</h3>
            <textarea
              placeholder="e.g. Invalid screenshot or screenshot already used..."
              value={rejectNoteInput}
              onChange={e => setRejectNoteInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
              rows={3}
            />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setRejectNoteModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold">Cancel</button>
              <button onClick={handleRejectConfirm} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">Reject Order</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
