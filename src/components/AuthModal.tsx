import React, { useState } from 'react';
import { LogIn, UserPlus, X, Coins, Lock, Mail, Phone, User as UserIcon, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'login' | 'register';
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, initialMode, onClose }) => {
  const { login } = useAuth();
  const { showToast } = useTheme();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  // Form State
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login'
        ? { identifier, password }
        : { name, email, username: username || email.split('@')[0], phone, password, bkashNumber: phone };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');

      login(data.token, data.user);
      showToast(`✔ Welcome back, ${data.user.name}!`, 'success');
      onClose();
    } catch (err: any) {
      showToast(err.message || 'Error occurred during login', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAdminLogin = async () => {
    setIdentifier('anupdebnath2344@gmail.com');
    setPassword('Anup@2580');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0a0a0a] border border-white/15 p-8 shadow-2xl space-y-6 overflow-hidden backdrop-blur-md">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
            <Coins className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-white">
            {mode === 'login' ? 'Sign in to NS Coin Sell' : 'Create Seller Account'}
          </h2>
          <p className="text-xs text-slate-400">
            {mode === 'login'
              ? 'Access your sell history, leaderboard badges, and instant payouts'
              : 'Register to start selling coins and earning cash rewards'}
          </p>
        </div>

        {mode === 'login' && (
          <button
            type="button"
            onClick={handleDemoAdminLogin}
            className="w-full py-2 px-4 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-300 hover:bg-blue-500 hover:text-black font-bold text-xs transition-all flex items-center justify-center gap-2"
          >
            <span>⚡ One-Click Demo Admin Credentials</span>
          </button>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Anup Debnath"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-blue-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="anup@nscoin.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Username</label>
                  <input
                    type="text"
                    placeholder="anup_gamer"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Phone / bKash Number *</label>
                <input
                  type="text"
                  required
                  placeholder="01711223344"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-blue-400"
                />
              </div>
            </>
          )}

          {mode === 'login' && (
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Email or Username</label>
              <input
                type="text"
                required
                placeholder="admin@nscoin.com or username"
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-blue-400 font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-black font-black text-sm shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all"
          >
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Create Seller Account'}
          </button>
        </form>

        <div className="pt-2 border-t border-white/10 text-center text-xs text-slate-400">
          {mode === 'login' ? (
            <p>
              Don't have an account yet?{' '}
              <button onClick={() => setMode('register')} className="font-bold text-amber-400 hover:underline">
                Register here
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button onClick={() => setMode('login')} className="font-bold text-amber-400 hover:underline">
                Sign In
              </button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
};
