export type Role = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: Role;
  bkashNumber?: string;
  isBanned?: boolean;
  totalSoldCoins: number;
  createdAt: string;
}

export type SellRequestStatus = 'Pending' | 'Approved' | 'Rejected';

export interface SellRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  phone: string;
  nsCoinUsername: string;
  coinAmount: number;
  payoutAmountBDT: number;
  paymentMethod: 'bKash';
  screenshotUrl: string;
  transactionNote?: string;
  status: SellRequestStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  priority: 'Urgent' | 'Info' | 'Promo';
  isActive: boolean;
  createdAt: string;
}

export interface CoinRateTier {
  id: string;
  coins: number;
  priceBDT: number;
  priceUSD: number;
  popular?: boolean;
}

export interface WebsiteSettings {
  websiteName: string;
  logoUrl: string;
  faviconUrl: string;
  maintenanceMode: boolean;
  bkashUsername: string;
  bkashNumber: string;
  socialLinks: {
    facebook: string;
    telegram: string;
    whatsapp: string;
    youtube: string;
  };
  contactEmail: string;
  contactPhone: string;
}

export interface ActivityLog {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface DashboardOverview {
  totalUsers: number;
  todaysUsers: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  totalCoinsReceived: number;
  todaysCoins: number;
  websiteVisitors: number;
  chartData: Array<{ date: string; coins: number; requests: number }>;
}
