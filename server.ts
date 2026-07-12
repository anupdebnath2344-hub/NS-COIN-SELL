import express from 'express';
import path from 'path';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db';
import { generateToken, authenticateToken, requireAdmin, AuthRequest } from './server/auth';
import { askNSCoinAssistant } from './server/ai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Security simulation headers
  app.use((req, res, next) => {
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  // Health
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Visitors
  app.post('/api/visitors/increment', (req, res) => {
    const count = db.incrementVisitors();
    res.json({ count });
  });

  // AUTH
  app.post('/api/auth/register', (req, res) => {
    const { name, username, email, phone, password, bkashNumber } = req.body;
    if (!name || !email || !password || !phone) {
      return res.status(400).json({ error: 'Name, email, phone, and password are required.' });
    }
    const existing = db.getUserByEmailOrUsername(email) || (username && db.getUserByEmailOrUsername(username));
    if (existing) {
      return res.status(400).json({ error: 'An account with this email or username already exists.' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const user = db.createUser({
      name,
      username: username || email.split('@')[0],
      email,
      phone,
      role: 'user',
      passwordHash,
      bkashNumber: bkashNumber || phone,
      isBanned: false
    });

    const token = generateToken(user as any);
    res.json({ token, user });
  });

  app.post('/api/auth/login', (req, res) => {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ error: 'Email/username and password are required.' });
    }

    const state = db.getState();
    const lower = identifier.toLowerCase();
    const fullUser = state.users.find(u => u.email.toLowerCase() === lower || u.username.toLowerCase() === lower);

    if (!fullUser || !bcrypt.compareSync(password, fullUser.passwordHash)) {
      return res.status(401).json({ error: 'Invalid username/email or password.' });
    }

    if (fullUser.isBanned) {
      return res.status(403).json({ error: 'Account has been banned. Please contact support.' });
    }

    if (fullUser.role === 'admin') {
      db.addActivityLog(fullUser.id, fullUser.name, 'Admin Logged In', `Logged in from IP ${req.ip || 'Local'}`);
    }

    const { passwordHash, ...cleanUser } = fullUser;
    const token = generateToken(cleanUser as any);
    res.json({ token, user: cleanUser });
  });

  app.get('/api/auth/me', authenticateToken, (req: AuthRequest, res) => {
    res.json({ user: req.user });
  });

  app.put('/api/auth/profile', authenticateToken, (req: AuthRequest, res) => {
    const { name, phone, bkashNumber } = req.body;
    const updated = db.updateUser(req.user!.id, {
      ...(name && { name }),
      ...(phone && { phone }),
      ...(bkashNumber && { bkashNumber })
    });
    res.json({ user: updated });
  });

  // RATES
  app.get('/api/rates', (req, res) => {
    res.json(db.getRates());
  });

  app.put('/api/admin/rates', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
    const { rates } = req.body;
    if (!Array.isArray(rates)) {
      return res.status(400).json({ error: 'Rates must be an array.' });
    }
    const updated = db.updateRates(rates);
    db.addActivityLog(req.user!.id, req.user!.name, 'Updated Coin Rates', `Updated ${rates.length} coin rate tiers.`);
    res.json(updated);
  });

  // NOTICES
  app.get('/api/notices', (req, res) => {
    const notices = db.getNotices().filter(n => n.isActive);
    res.json(notices);
  });

  app.get('/api/admin/notices', authenticateToken, requireAdmin, (req, res) => {
    res.json(db.getNotices());
  });

  app.post('/api/admin/notices', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
    const { title, content, priority, isActive } = req.body;
    const notice = db.createNotice({ title, content, priority: priority || 'Info', isActive: isActive !== false });
    db.addActivityLog(req.user!.id, req.user!.name, 'Created Notice', `Title: "${title.slice(0, 30)}..."`);
    res.json(notice);
  });

  app.put('/api/admin/notices/:id', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
    const updated = db.updateNotice(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Notice not found.' });
    db.addActivityLog(req.user!.id, req.user!.name, 'Edited Notice', `ID: ${req.params.id}`);
    res.json(updated);
  });

  app.delete('/api/admin/notices/:id', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
    db.deleteNotice(req.params.id);
    db.addActivityLog(req.user!.id, req.user!.name, 'Deleted Notice', `ID: ${req.params.id}`);
    res.json({ success: true });
  });

  // SETTINGS
  app.get('/api/settings', (req, res) => {
    res.json(db.getSettings());
  });

  app.put('/api/admin/settings', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
    const updated = db.updateSettings(req.body);
    db.addActivityLog(req.user!.id, req.user!.name, 'Updated Website Settings', 'Modified platform configuration or bKash username.');
    res.json(updated);
  });

  // LEADERBOARD
  app.get('/api/leaderboard', (req, res) => {
    const { period = 'All Time' } = req.query;
    const users = db.getUsers();
    // Sort users by totalSoldCoins descending
    const sorted = users
      .filter(u => (u.totalSoldCoins || 0) > 0 || u.role !== 'admin')
      .sort((a, b) => (b.totalSoldCoins || 0) - (a.totalSoldCoins || 0))
      .slice(0, 20);

    const leaderboard = sorted.map((u, index) => ({
      rank: index + 1,
      id: u.id,
      name: u.name,
      username: u.username,
      coinsSold: u.totalSoldCoins || 0,
      badge: index === 0 ? 'Gold' : index === 1 ? 'Silver' : index === 2 ? 'Bronze' : null
    }));
    res.json(leaderboard);
  });

  // SELL REQUESTS
  app.post('/api/sell-requests', (req, res) => {
    const { fullName, phone, nsCoinUsername, coinAmount, payoutAmountBDT, screenshotUrl, transactionNote, userId, userEmail } = req.body;
    if (!fullName || !phone || !nsCoinUsername || !coinAmount || !screenshotUrl) {
      return res.status(400).json({ error: 'Please complete all required fields and upload your bKash screenshot.' });
    }

    // Try to match or find user
    let assignedUserId = userId || 'guest_user';
    let assignedEmail = userEmail || `${nsCoinUsername}@guest.nscoin.com`;

    if (!userId) {
      const existing = db.getUserByEmailOrUsername(nsCoinUsername);
      if (existing) {
        assignedUserId = existing.id;
        assignedEmail = existing.email;
      }
    }

    const newReq = db.createSellRequest({
      userId: assignedUserId,
      userName: fullName,
      userEmail: assignedEmail,
      phone,
      nsCoinUsername,
      coinAmount: Number(coinAmount),
      payoutAmountBDT: Number(payoutAmountBDT || Math.round(Number(coinAmount) * 0.115)),
      paymentMethod: 'bKash',
      screenshotUrl,
      transactionNote
    });

    res.json(newReq);
  });

  app.get('/api/sell-requests/my', authenticateToken, (req: AuthRequest, res) => {
    const all = db.getSellRequests();
    const my = all.filter(r => r.userId === req.user!.id || r.nsCoinUsername.toLowerCase() === req.user!.username.toLowerCase() || r.userEmail.toLowerCase() === req.user!.email.toLowerCase());
    res.json(my);
  });

  app.get('/api/admin/sell-requests', authenticateToken, requireAdmin, (req, res) => {
    res.json(db.getSellRequests());
  });

  app.put('/api/admin/sell-requests/:id/status', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
    const { status, adminNote } = req.body;
    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }
    const updated = db.updateSellRequestStatus(req.params.id, status, adminNote);
    if (!updated) return res.status(404).json({ error: 'Request not found.' });

    db.addActivityLog(
      req.user!.id,
      req.user!.name,
      `${status} Sell Request`,
      `Request ID: ${req.params.id} (${updated.coinAmount} Coins from ${updated.userName})`
    );

    res.json(updated);
  });

  app.delete('/api/admin/sell-requests/:id', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
    db.deleteSellRequest(req.params.id);
    db.addActivityLog(req.user!.id, req.user!.name, 'Deleted Sell Request', `Request ID: ${req.params.id}`);
    res.json({ success: true });
  });

  // ADMIN USER MANAGEMENT
  app.get('/api/admin/users', authenticateToken, requireAdmin, (req, res) => {
    res.json(db.getUsers());
  });

  app.put('/api/admin/users/:id/ban', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
    const { isBanned } = req.body;
    const updated = db.updateUser(req.params.id, { isBanned });
    if (!updated) return res.status(404).json({ error: 'User not found.' });
    db.addActivityLog(req.user!.id, req.user!.name, isBanned ? 'Banned User' : 'Unbanned User', `User: ${updated.name} (${updated.email})`);
    res.json(updated);
  });

  app.delete('/api/admin/users/:id', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
    db.deleteUser(req.params.id);
    db.addActivityLog(req.user!.id, req.user!.name, 'Deleted User', `User ID: ${req.params.id}`);
    res.json({ success: true });
  });

  // ADMIN OVERVIEW & ANALYTICS
  app.get('/api/admin/overview', authenticateToken, requireAdmin, (req, res) => {
    res.json(db.getDashboardOverview());
  });

  app.get('/api/admin/activity-logs', authenticateToken, requireAdmin, (req, res) => {
    res.json(db.getActivityLogs());
  });

  app.get('/api/admin/backup', authenticateToken, requireAdmin, (req, res) => {
    res.json(db.getFullBackup());
  });

  app.post('/api/admin/restore', authenticateToken, requireAdmin, (req: AuthRequest, res) => {
    const success = db.restoreBackup(req.body);
    if (success) {
      db.addActivityLog(req.user!.id, req.user!.name, 'Restored Database', 'System restored from backup JSON.');
      res.json({ success: true });
    } else {
      res.status(400).json({ error: 'Invalid backup JSON structure.' });
    }
  });

  // AI SUPPORT CHAT
  app.post('/api/ai/chat', async (req, res) => {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required.' });
    try {
      const answer = await askNSCoinAssistant(message);
      res.json({ answer });
    } catch (e) {
      res.status(500).json({ error: 'AI Assistant temporarily unavailable.' });
    }
  });

  // Vite middleware for development or Static Serving in Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NS Coin Sell Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
