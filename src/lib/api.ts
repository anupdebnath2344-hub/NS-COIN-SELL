import { User, SellRequest, Notice, CoinRateTier, WebsiteSettings, DashboardOverview, ActivityLog } from '../types';

function getAuthHeader() {
  const token = localStorage.getItem('nscoin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function incrementVisitors() {
  try {
    const res = await fetch('/api/visitors/increment', { method: 'POST' });
    const data = await res.json();
    return data.count || 0;
  } catch {
    return 0;
  }
}

export async function fetchRates(): Promise<CoinRateTier[]> {
  const res = await fetch('/api/rates');
  if (!res.ok) throw new Error('Failed to fetch coin rates');
  return res.json();
}

export async function updateRates(rates: CoinRateTier[]): Promise<CoinRateTier[]> {
  const res = await fetch('/api/admin/rates', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify({ rates })
  });
  if (!res.ok) throw new Error('Failed to update rates');
  return res.json();
}

export async function fetchActiveNotices(): Promise<Notice[]> {
  const res = await fetch('/api/notices');
  return res.json();
}

export async function fetchAllNotices(): Promise<Notice[]> {
  const res = await fetch('/api/admin/notices', { headers: getAuthHeader() });
  return res.json();
}

export async function createNotice(notice: Partial<Notice>): Promise<Notice> {
  const res = await fetch('/api/admin/notices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(notice)
  });
  if (!res.ok) throw new Error('Failed to create notice');
  return res.json();
}

export async function updateNotice(id: string, updates: Partial<Notice>): Promise<Notice> {
  const res = await fetch('/api/admin/notices/' + id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(updates)
  });
  if (!res.ok) throw new Error('Failed to update notice');
  return res.json();
}

export async function deleteNotice(id: string): Promise<void> {
  await fetch('/api/admin/notices/' + id, {
    method: 'DELETE',
    headers: getAuthHeader()
  });
}

export async function fetchSettings(): Promise<WebsiteSettings> {
  const res = await fetch('/api/settings');
  return res.json();
}

export async function updateSettings(settings: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
  const res = await fetch('/api/admin/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(settings)
  });
  if (!res.ok) throw new Error('Failed to update settings');
  return res.json();
}

export async function fetchLeaderboard(period = 'All Time') {
  const res = await fetch('/api/leaderboard?period=' + encodeURIComponent(period));
  return res.json();
}

export async function submitSellRequest(data: any): Promise<SellRequest> {
  const res = await fetch('/api/sell-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to submit sell request');
  }
  return res.json();
}

export async function fetchMySellRequests(): Promise<SellRequest[]> {
  const res = await fetch('/api/sell-requests/my', { headers: getAuthHeader() });
  if (!res.ok) return [];
  return res.json();
}

export async function fetchAllSellRequests(): Promise<SellRequest[]> {
  const res = await fetch('/api/admin/sell-requests', { headers: getAuthHeader() });
  return res.json();
}

export async function updateSellRequestStatus(id: string, status: string, adminNote?: string): Promise<SellRequest> {
  const res = await fetch(`/api/admin/sell-requests/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify({ status, adminNote })
  });
  if (!res.ok) throw new Error('Failed to update request status');
  return res.json();
}

export async function deleteSellRequest(id: string): Promise<void> {
  await fetch(`/api/admin/sell-requests/${id}`, {
    method: 'DELETE',
    headers: getAuthHeader()
  });
}

export async function fetchAllUsers(): Promise<User[]> {
  const res = await fetch('/api/admin/users', { headers: getAuthHeader() });
  return res.json();
}

export async function banUser(id: string, isBanned: boolean): Promise<User> {
  const res = await fetch(`/api/admin/users/${id}/ban`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify({ isBanned })
  });
  if (!res.ok) throw new Error('Failed to update user ban status');
  return res.json();
}

export async function deleteUser(id: string): Promise<void> {
  await fetch(`/api/admin/users/${id}`, {
    method: 'DELETE',
    headers: getAuthHeader()
  });
}

export async function fetchDashboardOverview(): Promise<DashboardOverview> {
  const res = await fetch('/api/admin/overview', { headers: getAuthHeader() });
  return res.json();
}

export async function fetchActivityLogs(): Promise<ActivityLog[]> {
  const res = await fetch('/api/admin/activity-logs', { headers: getAuthHeader() });
  return res.json();
}

export async function fetchDatabaseBackup(): Promise<any> {
  const res = await fetch('/api/admin/backup', { headers: getAuthHeader() });
  return res.json();
}

export async function restoreDatabaseBackup(data: any): Promise<boolean> {
  const res = await fetch('/api/admin/restore', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(data)
  });
  return res.ok;
}

export async function sendAIChatMessage(message: string): Promise<string> {
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  });
  if (!res.ok) throw new Error('Failed to get answer from assistant');
  const data = await res.json();
  return data.answer;
}
