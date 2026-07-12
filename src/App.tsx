import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HeroBanner } from './components/HeroBanner';
import { SellForm } from './components/SellForm';
import { LeaderboardView } from './components/LeaderboardView';
import { UserPortal } from './components/UserPortal';
import { AdminDashboard } from './components/AdminDashboard';
import { AIAssistantChat } from './components/AIAssistantChat';
import { ExtraPages } from './components/ExtraPages';
import { AuthModal } from './components/AuthModal';
import { fetchRates, fetchActiveNotices, fetchSettings, fetchLeaderboard, incrementVisitors } from './lib/api';
import { CoinRateTier, Notice, WebsiteSettings } from './types';
import { Bot, MessageSquare } from 'lucide-react';

const MainContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [rates, setRates] = useState<CoinRateTier[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [leaderboardPreview, setLeaderboardPreview] = useState<any[]>([]);
  const [prefilledSellAmount, setPrefilledSellAmount] = useState<number | undefined>(undefined);

  // Auth modal state
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: 'login' | 'register' }>({ open: false, mode: 'login' });
  // Floating AI Chat
  const [chatOpen, setChatOpen] = useState(false);

  const loadPublicData = async () => {
    try {
      const [rateList, notList, setList, leadList] = await Promise.all([
        fetchRates(),
        fetchActiveNotices(),
        fetchSettings(),
        fetchLeaderboard('All Time')
      ]);
      setRates(rateList);
      setNotices(notList);
      setSettings(setList);
      setLeaderboardPreview(leadList);
    } catch (e) {
      console.error('Error fetching initial app data:', e);
    }
  };

  useEffect(() => {
    loadPublicData();
    incrementVisitors();
  }, []);

  const handleNavigateToSell = (amount?: number) => {
    if (amount) setPrefilledSellAmount(amount);
    setActiveTab('sell');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-white font-sans selection:bg-blue-500 selection:text-white">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={tab => { setActiveTab(tab); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        settings={settings}
        onOpenAuthModal={mode => setAuthModal({ open: true, mode })}
      />

      {/* Main Container */}
      <main className="flex-1 pb-20">
        {activeTab === 'home' && (
          <HeroBanner
            rates={rates}
            notices={notices}
            settings={settings}
            onNavigateToSell={handleNavigateToSell}
            setActiveTab={setActiveTab}
            leaderboardPreview={leaderboardPreview}
          />
        )}

        {activeTab === 'sell' && (
          <SellForm
            rates={rates}
            prefilledAmount={prefilledSellAmount}
            onSuccessNavigate={() => setActiveTab('profile')}
            bkashUsername={settings?.bkashUsername || 'onlineanupexpert'}
          />
        )}

        {activeTab === 'leaderboard' && <LeaderboardView />}

        {activeTab === 'profile' && (
          <UserPortal onNavigateToSell={() => handleNavigateToSell()} />
        )}

        {activeTab === 'admin' && (
          <AdminDashboard onRefreshHomepage={loadPublicData} />
        )}

        {activeTab === 'ai-support' && (
          <div className="max-w-4xl mx-auto px-4 py-8">
            <AIAssistantChat settings={settings} isFullPage={true} />
          </div>
        )}

        {['faq', 'about', 'privacy', 'terms', 'sitemap', 'deployment'].includes(activeTab) && (
          <ExtraPages page={activeTab} settings={settings} setActiveTab={setActiveTab} />
        )}
      </main>

      {/* Floating AI Chat Trigger Button */}
      {activeTab !== 'ai-support' && (
        <button
          onClick={() => setChatOpen(!chatOpen)}
          className="fixed bottom-6 right-6 z-40 p-4 rounded-full bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-600 text-slate-950 shadow-2xl shadow-amber-500/40 hover:scale-110 transition-transform duration-200 flex items-center justify-center group"
          title="NS Coin AI Assistant"
        >
          <Bot className="w-7 h-7 group-hover:rotate-12 transition-transform" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
          </span>
        </button>
      )}

      {/* Floating AI Chat Window */}
      <AIAssistantChat
        settings={settings}
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        isFullPage={false}
      />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal(prev => ({ ...prev, open: false }))}
      />

      {/* Footer */}
      <Footer settings={settings} setActiveTab={setActiveTab} />

    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
