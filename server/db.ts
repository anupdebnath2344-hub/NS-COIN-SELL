import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { User, SellRequest, Notice, CoinRateTier, WebsiteSettings, ActivityLog, DashboardOverview } from '../src/types';

const DATA_FILE = path.join(process.cwd(), '.nscoin_data.json');

interface DatabaseState {
  users: Array<User & { passwordHash: string }>;
  sellRequests: SellRequest[];
  notices: Notice[];
  rates: CoinRateTier[];
  settings: WebsiteSettings;
  activityLogs: ActivityLog[];
  visitorsCount: number;
}

const defaultAdminPasswordHash = bcrypt.hashSync('admin123', 10);
const defaultAnupAdminPasswordHash = bcrypt.hashSync('Anup@2580', 10);
const defaultUserPasswordHash = bcrypt.hashSync('user123', 10);

const defaultState: DatabaseState = {
  users: [
    {
      id: 'usr_admin_1',
      name: 'NS Coin Admin',
      username: 'onlineanupexpert',
      email: 'admin@nscoin.com',
      phone: '01711223344',
      role: 'admin',
      passwordHash: defaultAdminPasswordHash,
      bkashNumber: '01711223344',
      isBanned: false,
      totalSoldCoins: 0,
      createdAt: '2026-06-01T10:00:00.000Z'
    },
    {
      id: 'usr_admin_2',
      name: 'Anup Debnath',
      username: 'anupdebnath2344',
      email: 'anupdebnath2344@gmail.com',
      phone: '01711223344',
      role: 'admin',
      passwordHash: defaultAnupAdminPasswordHash,
      bkashNumber: '01711223344',
      isBanned: false,
      totalSoldCoins: 0,
      createdAt: '2026-07-12T13:44:51-07:00'
    },
    {
      id: 'usr_demo_1',
      name: 'Anup Debnath',
      username: 'anup_gamer99',
      email: 'anup@nscoin.com',
      phone: '01811223355',
      role: 'user',
      passwordHash: defaultUserPasswordHash,
      bkashNumber: '01811223355',
      isBanned: false,
      totalSoldCoins: 25000,
      createdAt: '2026-06-15T14:20:00.000Z'
    },
    {
      id: 'usr_demo_2',
      name: 'Tanvir Ahmed',
      username: 'tanvir_king',
      email: 'tanvir@nscoin.com',
      phone: '01911334455',
      role: 'user',
      passwordHash: defaultUserPasswordHash,
      bkashNumber: '01911334455',
      isBanned: false,
      totalSoldCoins: 15000,
      createdAt: '2026-06-20T11:00:00.000Z'
    },
    {
      id: 'usr_demo_3',
      name: 'Rafiul Islam',
      username: 'rafiul_ns',
      email: 'rafiul@nscoin.com',
      phone: '01611445566',
      role: 'user',
      passwordHash: defaultUserPasswordHash,
      bkashNumber: '01611445566',
      isBanned: false,
      totalSoldCoins: 8000,
      createdAt: '2026-06-25T09:15:00.000Z'
    }
  ],
  sellRequests: [
    {
      id: 'req_101',
      userId: 'usr_demo_1',
      userName: 'Anup Debnath',
      userEmail: 'anup@nscoin.com',
      phone: '01811223355',
      nsCoinUsername: 'anup_gamer99',
      coinAmount: 10000,
      payoutAmountBDT: 1150,
      paymentMethod: 'bKash',
      screenshotUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=600&q=80',
      transactionNote: 'TrxID: 9X8Y7Z6W5V - Sent from bKash App',
      status: 'Approved',
      adminNote: 'Payment disbursed via bKash Merchant.',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 3 + 1800000).toISOString()
    },
    {
      id: 'req_102',
      userId: 'usr_demo_2',
      userName: 'Tanvir Ahmed',
      userEmail: 'tanvir@nscoin.com',
      phone: '01911334455',
      nsCoinUsername: 'tanvir_king',
      coinAmount: 5000,
      payoutAmountBDT: 580,
      paymentMethod: 'bKash',
      screenshotUrl: 'https://images.unsplash.com/photo-1580048915913-4f8f5cb481c4?auto=format&fit=crop&w=600&q=80',
      transactionNote: 'Sent 5k coins via transfer',
      status: 'Approved',
      adminNote: 'Verified and paid.',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 1 + 900000).toISOString()
    },
    {
      id: 'req_103',
      userId: 'usr_demo_1',
      userName: 'Anup Debnath',
      userEmail: 'anup@nscoin.com',
      phone: '01811223355',
      nsCoinUsername: 'anup_gamer99',
      coinAmount: 15000,
      payoutAmountBDT: 1720,
      paymentMethod: 'bKash',
      screenshotUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
      transactionNote: 'Fast bKash needed please!',
      status: 'Pending',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
    }
  ],
  notices: [
    {
      id: 'not_1',
      title: '🚀 Lightning Fast bKash Payouts Active!',
      content: 'We are currently processing all NS Coin sell orders within 5 to 15 minutes! Send coins to username: onlineanupexpert and get paid instantly.',
      priority: 'Urgent',
      isActive: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 'not_2',
      title: '🏆 Monthly Leaderboard Rewards Announced',
      content: 'Top 3 sellers this month will receive an extra +10% cash bonus directly to their bKash wallet. Keep selling!',
      priority: 'Promo',
      isActive: true,
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    }
  ],
  rates: [
    { id: 'rate_1000', coins: 1000, priceBDT: 120, priceUSD: 1.00, popular: false },
    { id: 'rate_5000', coins: 5000, priceBDT: 580, priceUSD: 4.90, popular: true },
    { id: 'rate_10000', coins: 10000, priceBDT: 1150, priceUSD: 9.60, popular: false },
    { id: 'rate_25000', coins: 25000, priceBDT: 2850, priceUSD: 23.80, popular: false }
  ],
  settings: {
    websiteName: 'NS Coin Sell',
    logoUrl: '/favicon.ico',
    faviconUrl: '/favicon.ico',
    maintenanceMode: false,
    bkashUsername: 'onlineanupexpert',
    bkashNumber: '01711223344',
    socialLinks: {
      facebook: 'https://facebook.com/nscoinsell',
      telegram: 'https://t.me/nscoinsell_support',
      whatsapp: 'https://wa.me/8801711223344',
      youtube: 'https://youtube.com/@nscoinsell'
    },
    contactEmail: 'support@nscoinsell.com',
    contactPhone: '+880 1711-223344'
  },
  activityLogs: [
    {
      id: 'log_1',
      adminId: 'usr_admin_1',
      adminName: 'NS Coin Admin',
      action: 'System Initialized',
      details: 'Seeded default database state and coin rates.',
      timestamp: new Date().toISOString()
    }
  ],
  visitorsCount: 14892
};

class DatabaseManager {
  private state: DatabaseState;

  constructor() {
    this.state = this.loadState();
    this.ensureAnupAdminExists();
  }

  private ensureAnupAdminExists() {
    const email = 'anupdebnath2344@gmail.com';
    const exists = this.state.users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (!exists) {
      const anupAdminPasswordHash = bcrypt.hashSync('Anup@2580', 10);
      this.state.users.push({
        id: 'usr_admin_2',
        name: 'Anup Debnath',
        username: 'anupdebnath2344',
        email: email,
        phone: '01711223344',
        role: 'admin',
        passwordHash: anupAdminPasswordHash,
        bkashNumber: '01711223344',
        isBanned: false,
        totalSoldCoins: 0,
        createdAt: new Date().toISOString()
      });
      this.saveStateToDisk();
    } else {
      const user = this.state.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (user && (user.role !== 'admin' || !bcrypt.compareSync('Anup@2580', user.passwordHash))) {
        user.role = 'admin';
        user.passwordHash = bcrypt.hashSync('Anup@2580', 10);
        this.saveStateToDisk();
      }
    }
  }

  private loadState(): DatabaseState {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const data = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(data);
      }
    } catch (e) {
      console.error('Error reading database file, using default state:', e);
    }
    this.saveStateToDisk(defaultState);
    return JSON.parse(JSON.stringify(defaultState));
  }

  private saveStateToDisk(stateToSave = this.state) {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(stateToSave, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving database to disk:', e);
    }
  }

  public getState() {
    return this.state;
  }

  public incrementVisitors() {
    this.state.visitorsCount += 1;
    this.saveStateToDisk();
    return this.state.visitorsCount;
  }

  // Users
  public getUsers() {
    return this.state.users.map(({ passwordHash, ...u }) => u);
  }

  public getUserById(id: string) {
    return this.state.users.find(u => u.id === id);
  }

  public getUserByEmailOrUsername(identifier: string) {
    const lower = identifier.toLowerCase();
    return this.state.users.find(u => u.email.toLowerCase() === lower || u.username.toLowerCase() === lower);
  }

  public createUser(user: Omit<User, 'id' | 'createdAt' | 'totalSoldCoins'> & { passwordHash: string }) {
    const newUser = {
      ...user,
      id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      totalSoldCoins: 0,
      createdAt: new Date().toISOString()
    };
    this.state.users.push(newUser);
    this.saveStateToDisk();
    const { passwordHash, ...cleanUser } = newUser;
    return cleanUser;
  }

  public updateUser(id: string, updates: Partial<User>) {
    const idx = this.state.users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    this.state.users[idx] = { ...this.state.users[idx], ...updates };
    this.saveStateToDisk();
    const { passwordHash, ...cleanUser } = this.state.users[idx];
    return cleanUser;
  }

  public deleteUser(id: string) {
    this.state.users = this.state.users.filter(u => u.id !== id);
    this.saveStateToDisk();
  }

  // Sell Requests
  public getSellRequests() {
    return [...this.state.sellRequests].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public createSellRequest(reqData: Omit<SellRequest, 'id' | 'status' | 'createdAt'>) {
    const newReq: SellRequest = {
      ...reqData,
      id: `req_${Date.now().toString().slice(-6)}`,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    this.state.sellRequests.unshift(newReq);
    this.saveStateToDisk();
    return newReq;
  }

  public updateSellRequestStatus(reqId: string, status: SellRequest['status'], adminNote?: string) {
    const idx = this.state.sellRequests.findIndex(r => r.id === reqId);
    if (idx === -1) return null;

    const prevStatus = this.state.sellRequests[idx].status;
    this.state.sellRequests[idx].status = status;
    if (adminNote !== undefined) {
      this.state.sellRequests[idx].adminNote = adminNote;
    }
    this.state.sellRequests[idx].updatedAt = new Date().toISOString();

    // If status changed to Approved from something else, add coins to user's total
    if (status === 'Approved' && prevStatus !== 'Approved') {
      const userId = this.state.sellRequests[idx].userId;
      const amount = this.state.sellRequests[idx].coinAmount;
      const userIdx = this.state.users.findIndex(u => u.id === userId);
      if (userIdx !== -1) {
        this.state.users[userIdx].totalSoldCoins = (this.state.users[userIdx].totalSoldCoins || 0) + amount;
      }
    } else if (prevStatus === 'Approved' && status !== 'Approved') {
      // Revert if unapproved
      const userId = this.state.sellRequests[idx].userId;
      const amount = this.state.sellRequests[idx].coinAmount;
      const userIdx = this.state.users.findIndex(u => u.id === userId);
      if (userIdx !== -1) {
        this.state.users[userIdx].totalSoldCoins = Math.max(0, (this.state.users[userIdx].totalSoldCoins || 0) - amount);
      }
    }

    this.saveStateToDisk();
    return this.state.sellRequests[idx];
  }

  public deleteSellRequest(reqId: string) {
    this.state.sellRequests = this.state.sellRequests.filter(r => r.id !== reqId);
    this.saveStateToDisk();
  }

  // Coin Rates
  public getRates() {
    return this.state.rates;
  }

  public updateRates(rates: CoinRateTier[]) {
    this.state.rates = rates;
    this.saveStateToDisk();
    return this.state.rates;
  }

  // Notices
  public getNotices() {
    return [...this.state.notices].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public createNotice(notice: Omit<Notice, 'id' | 'createdAt'>) {
    const newNot: Notice = {
      ...notice,
      id: `not_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    this.state.notices.unshift(newNot);
    this.saveStateToDisk();
    return newNot;
  }

  public updateNotice(id: string, updates: Partial<Notice>) {
    const idx = this.state.notices.findIndex(n => n.id === id);
    if (idx === -1) return null;
    this.state.notices[idx] = { ...this.state.notices[idx], ...updates };
    this.saveStateToDisk();
    return this.state.notices[idx];
  }

  public deleteNotice(id: string) {
    this.state.notices = this.state.notices.filter(n => n.id !== id);
    this.saveStateToDisk();
  }

  // Settings
  public getSettings() {
    return this.state.settings;
  }

  public updateSettings(settings: Partial<WebsiteSettings>) {
    this.state.settings = { ...this.state.settings, ...settings };
    this.saveStateToDisk();
    return this.state.settings;
  }

  // Activity Logs
  public addActivityLog(adminId: string, adminName: string, action: string, details: string) {
    const log: ActivityLog = {
      id: `log_${Date.now()}`,
      adminId,
      adminName,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    this.state.activityLogs.unshift(log);
    if (this.state.activityLogs.length > 100) this.state.activityLogs = this.state.activityLogs.slice(0, 100);
    this.saveStateToDisk();
    return log;
  }

  public getActivityLogs() {
    return this.state.activityLogs;
  }

  // Overview stats
  public getDashboardOverview(): DashboardOverview {
    const users = this.getUsers();
    const reqs = this.state.sellRequests;

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    const todaysUsers = users.filter(u => new Date(u.createdAt).getTime() >= todayStart).length;
    const pendingRequests = reqs.filter(r => r.status === 'Pending').length;
    const approvedRequests = reqs.filter(r => r.status === 'Approved').length;
    const rejectedRequests = reqs.filter(r => r.status === 'Rejected').length;

    const totalCoinsReceived = reqs
      .filter(r => r.status === 'Approved')
      .reduce((sum, r) => sum + r.coinAmount, 0);

    const todaysCoins = reqs
      .filter(r => r.status === 'Approved' && new Date(r.createdAt).getTime() >= todayStart)
      .reduce((sum, r) => sum + r.coinAmount, 0);

    // Generate 7-day chart data
    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const dayStart = d.getTime();
      const dayEnd = dayStart + 86400000;

      const dayApproved = reqs.filter(r => {
        const t = new Date(r.createdAt).getTime();
        return r.status === 'Approved' && t >= dayStart && t < dayEnd;
      });

      const dayCoins = dayApproved.reduce((sum, r) => sum + r.coinAmount, 0);
      const dayRequests = reqs.filter(r => {
        const t = new Date(r.createdAt).getTime();
        return t >= dayStart && t < dayEnd;
      }).length;

      chartData.push({ date: dateStr, coins: dayCoins, requests: dayRequests });
    }

    return {
      totalUsers: users.length,
      todaysUsers,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalCoinsReceived,
      todaysCoins,
      websiteVisitors: this.state.visitorsCount,
      chartData
    };
  }

  // Backup & Restore
  public getFullBackup() {
    return JSON.parse(JSON.stringify(this.state));
  }

  public restoreBackup(data: any) {
    if (data && Array.isArray(data.users) && Array.isArray(data.sellRequests)) {
      this.state = data;
      this.saveStateToDisk();
      return true;
    }
    return false;
  }
}

export const db = new DatabaseManager();
