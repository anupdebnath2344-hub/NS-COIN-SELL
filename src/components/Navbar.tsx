import React, { useState } from 'react';
import { Coins, Sparkles, ShieldCheck, LogIn, User as UserIcon, LogOut, Sun, Moon, Menu, X, Bot, Award, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { WebsiteSettings } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  settings: WebsiteSettings | null;
  onOpenAuthModal: (mode: 'login' | 'register') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, settings, onOpenAuthModal }) => {
  const { user, logout, isAdmin } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home', icon: Sparkles },
    { id: 'sell', label: 'Sell NS Coin', icon: Coins, highlight: true },
    { id: 'leaderboard', label: 'Leaderboard', icon: Award },
    { id: 'ai-support', label: 'AI Assistant', icon: Bot },
    { id: 'faq', label: 'FAQ', icon: ShieldCheck }
  ];

  if (isAdmin) {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: BarChart3, highlight: false } as any);
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-[#050505]/85 backdrop-blur-md border-b border-white/10 shadow-lg shadow-black/50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 via-amber-500 to-amber-400 p-[1.5px] shadow-lg shadow-blue-500/10 group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-[#0a0a0a] rounded-2xl flex items-center justify-center">
                <Coins className="w-6 h-6 text-amber-400 animate-pulse" />
              </div>
            </div>
            <div>
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-amber-300 bg-clip-text text-transparent">
                {settings?.websiteName || 'NS Coin Sell'}
              </span>
              <span className="block text-[10px] font-mono tracking-widest text-blue-400 uppercase font-semibold">
                Instant bKash Payout
              </span>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                    item.highlight && !isActive
                      ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-black font-bold shadow-lg shadow-amber-500/20 hover:brightness-110 hover:scale-[1.02]'
                      : isActive
                      ? 'bg-white/10 text-white border border-white/20 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${item.highlight && !isActive ? 'text-black' : isActive ? 'text-blue-400' : 'text-amber-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="hidden md:flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:border-white/20 transition-colors"
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-blue-400" />}
            </button>

            {/* Auth status */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdown(!profileDropdown)}
                  className="flex items-center gap-2.5 pl-3 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all shadow-md"
                >
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-amber-500 flex items-center justify-center font-bold text-black text-xs">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-white max-w-[100px] truncate">{user.name}</p>
                    <p className="text-[10px] text-blue-400 font-mono">
                      {isAdmin ? '🛡️ ADMIN' : `${user.totalSoldCoins || 0} Sold`}
                    </p>
                  </div>
                </button>

                {profileDropdown && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-3 py-2 border-b border-white/10 mb-1">
                      <p className="text-xs text-slate-400">Signed in as</p>
                      <p className="text-sm font-bold text-blue-400 truncate">{user.email}</p>
                    </div>
                    <button
                      onClick={() => { setActiveTab('profile'); setProfileDropdown(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-white transition-colors text-left"
                    >
                      <UserIcon className="w-4 h-4 text-blue-400" />
                      User Profile & History
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => { setActiveTab('admin'); setProfileDropdown(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-amber-400 hover:bg-amber-500/10 transition-colors text-left"
                      >
                        <BarChart3 className="w-4 h-4" />
                        Admin Dashboard
                      </button>
                    )}
                    <button
                      onClick={() => { logout(); setProfileDropdown(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors text-left mt-1 border-t border-white/10"
                    >
                      <LogOut className="w-4 h-4" />
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenAuthModal('login')}
                  className="px-4 py-2 rounded-xl font-semibold text-sm text-slate-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5 border border-white/10"
                >
                  <LogIn className="w-4 h-4 text-blue-400" />
                  Login
                </button>
                <button
                  onClick={() => onOpenAuthModal('register')}
                  className="px-4 py-2 rounded-xl font-semibold text-sm bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-black font-bold shadow-md shadow-amber-500/20 hover:brightness-110 transition-all"
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-amber-400"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0a0a0a] border-b border-white/10 px-4 pt-3 pb-6 space-y-3 shadow-2xl animate-in slide-in-from-top duration-300">
          <div className="grid grid-cols-1 gap-1.5">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-left ${
                    item.highlight && !isActive
                      ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-black font-bold'
                      : isActive
                      ? 'bg-white/10 text-white border border-white/20'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'text-amber-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
            {user ? (
              <div className="space-y-2">
                <button
                  onClick={() => { setActiveTab('profile'); setMobileMenuOpen(false); }}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-200"
                >
                  <span className="font-bold">{user.name} ({user.role})</span>
                  <span className="text-xs text-blue-400">{user.totalSoldCoins || 0} Coins</span>
                </button>
                <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="w-full py-2.5 rounded-xl bg-rose-500/15 text-rose-400 font-bold text-center text-sm"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { onOpenAuthModal('login'); setMobileMenuOpen(false); }}
                  className="py-3 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-bold text-center text-sm"
                >
                  Login
                </button>
                <button
                  onClick={() => { onOpenAuthModal('register'); setMobileMenuOpen(false); }}
                  className="py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-black font-bold text-center text-sm"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
