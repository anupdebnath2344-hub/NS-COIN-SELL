import React, { useState, useEffect } from 'react';
import { Coins, Upload, CheckCircle2, Copy, AlertCircle, ArrowRight, ShieldAlert, Sparkles, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { submitSellRequest } from '../lib/api';
import { CoinRateTier } from '../types';

interface SellFormProps {
  rates: CoinRateTier[];
  prefilledAmount?: number;
  onSuccessNavigate: () => void;
  bkashUsername: string;
}

export const SellForm: React.FC<SellFormProps> = ({ rates, prefilledAmount, onSuccessNavigate, bkashUsername }) => {
  const { user } = useAuth();
  const { showToast } = useTheme();

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || user?.bkashNumber || '');
  const [nsCoinUsername, setNsCoinUsername] = useState(user?.username || '');
  const [coinAmount, setCoinAmount] = useState(prefilledAmount ? String(prefilledAmount) : '5000');
  const [screenshotUrl, setScreenshotUrl] = useState<string>('');
  const [transactionNote, setTransactionNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (prefilledAmount) setCoinAmount(String(prefilledAmount));
  }, [prefilledAmount]);

  // Calculate live payout amount BDT
  const numCoins = Number(coinAmount) || 0;
  // Match exact tier or proportional rate
  const exactTier = rates.find(r => r.coins === numCoins);
  const payoutBDT = exactTier
    ? exactTier.priceBDT
    : Math.round(numCoins * 0.115); // Default ~0.115 BDT per coin if custom amount

  const handleCopyUsername = () => {
    navigator.clipboard.writeText(bkashUsername || 'onlineanupexpert');
    setCopied(true);
    showToast('Copied bKash username: ' + (bkashUsername || 'onlineanupexpert'), 'info');
    setTimeout(() => setCopied(false), 3000);
  };

  const handleFileSelect = (file?: File) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      showToast('Invalid file format! Please upload JPG, PNG, or WEBP only.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image file size must be under 5MB.', 'error');
      return;
    }

    // Read as Base64 (simulating Cloudinary instant upload)
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setScreenshotUrl(e.target.result as string);
        showToast('Screenshot uploaded successfully!', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !nsCoinUsername || !coinAmount || !screenshotUrl) {
      showToast('Please fill all required fields and upload your transfer screenshot.', 'error');
      return;
    }

    if (numCoins < 500) {
      showToast('Minimum coin sale amount is 500 NS Coins.', 'error');
      return;
    }

    setLoading(true);
    try {
      await submitSellRequest({
        fullName,
        phone,
        nsCoinUsername,
        coinAmount: numCoins,
        payoutAmountBDT: payoutBDT,
        paymentMethod: 'bKash',
        screenshotUrl,
        transactionNote,
        userId: user?.id,
        userEmail: user?.email
      });

      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });

      showToast(`✔ Order Submitted! Status: Pending. You will receive ৳${payoutBDT} BDT shortly.`, 'success');
      setTimeout(() => {
        onSuccessNavigate();
      }, 1500);
    } catch (err: any) {
      showToast(err.message || 'Failed to submit sell request', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center space-y-3 mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider">
          <Coins className="w-3.5 h-3.5" />
          <span>Verified Instant Escrow</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white">Sell NS Coin for Instant bKash</h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Complete the form below after transferring your coins. Our automated system will verify your screenshot and disburse payment within 5 to 15 minutes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Instructions & Official Username */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-[#0a0a0a] border border-white/10 p-6 shadow-2xl space-y-6 backdrop-blur-md">
            
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">Step 1: Transfer Coins</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-bold">100% SECURE</span>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-300 uppercase tracking-wide">Send coins to this Username:</p>
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 border border-white/10 shadow-inner">
                <span className="font-mono font-black text-amber-400 text-lg sm:text-xl select-all">
                  {bkashUsername || 'onlineanupexpert'}
                </span>
                <button
                  type="button"
                  onClick={handleCopyUsername}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black font-bold text-xs transition-all"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300 leading-relaxed">
              <p className="font-semibold text-blue-400 mb-1 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Instruction:
              </p>
              "Send your NS Coin to the username above. After sending, upload your screenshot and click Confirm."
            </div>

            <div className="space-y-3 pt-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Quick Preset Coin Amounts:</p>
              <div className="grid grid-cols-2 gap-2">
                {rates.map(tier => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setCoinAmount(String(tier.coins))}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      Number(coinAmount) === tier.coins
                        ? 'bg-amber-500/20 border-amber-400 text-white font-bold shadow-md'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    <p className="text-xs font-bold text-amber-400">{tier.coins.toLocaleString()} Coins</p>
                    <p className="text-[11px] text-slate-300 font-mono">৳{tier.priceBDT} BDT</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span>Selected Payment Method:</span>
              <span className="font-extrabold text-rose-400 px-2.5 py-1 rounded bg-rose-500/10 border border-rose-500/30">
                ✔ bKash Personal
              </span>
            </div>

          </div>
        </div>

        {/* Right Side: Order Form */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="rounded-3xl bg-[#0a0a0a] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6 backdrop-blur-md">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-2">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anup Debnath"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 font-medium text-sm transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-2">bKash Phone Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 01711223344"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 font-mono text-sm transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-2">Your NS Coin Username *</label>
                <input
                  type="text"
                  required
                  placeholder="In-game username you sent from"
                  value={nsCoinUsername}
                  onChange={e => setNsCoinUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 font-medium text-sm transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-2">Coin Amount *</label>
                <input
                  type="number"
                  required
                  min="500"
                  step="100"
                  placeholder="5000"
                  value={coinAmount}
                  onChange={e => setCoinAmount(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-amber-400 font-black font-mono text-base focus:outline-none focus:border-blue-400 transition-colors"
                />
              </div>
            </div>

            {/* Live Payout Box */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between shadow-inner">
              <div>
                <p className="text-xs font-bold text-slate-400">Estimated Instant Payout:</p>
                <p className="text-2xl font-black text-amber-400 font-mono">৳{payoutBDT.toLocaleString()} <span className="text-xs font-bold text-slate-300">BDT</span></p>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  ✔ Status: Pending
                </span>
                <p className="text-[10px] text-slate-500 mt-1">Disbursed to bKash</p>
              </div>
            </div>

            {/* Screenshot Upload Field */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-2 flex items-center justify-between">
                <span>Screenshot Upload (Transfer Receipt) *</span>
                <span className="text-slate-500 text-[10px]">Accept: JPG, PNG, WEBP</span>
              </label>

              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                  dragOver
                    ? 'border-blue-400 bg-blue-500/10 scale-[1.01]'
                    : screenshotUrl
                    ? 'border-emerald-500/50 bg-white/5'
                    : 'border-white/15 bg-white/5 hover:border-white/30'
                }`}
              >
                {screenshotUrl ? (
                  <div className="space-y-3">
                    <img
                      src={screenshotUrl}
                      alt="Screenshot preview"
                      className="max-h-48 mx-auto rounded-xl border border-slate-800 object-contain"
                    />
                    <div className="flex items-center justify-center gap-3">
                      <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Screenshot Ready
                      </span>
                      <button
                        type="button"
                        onClick={() => setScreenshotUrl('')}
                        className="text-xs text-rose-400 hover:underline font-bold"
                      >
                        Remove / Re-upload
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 py-4">
                    <Upload className="w-10 h-10 text-amber-400 mx-auto animate-bounce" style={{ animationDuration: '3s' }} />
                    <p className="text-sm font-bold text-slate-200">Drag & drop your transfer receipt screenshot here</p>
                    <p className="text-xs text-slate-500">or click to browse from device</p>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={e => e.target.files && handleFileSelect(e.target.files[0])}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Transaction Note */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-2">Transaction Note / TrxID (Optional)</label>
              <input
                type="text"
                placeholder="e.g. TrxID: 9X8Y7Z6W5V or extra notes"
                value={transactionNote}
                onChange={e => setTransactionNote(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 text-sm transition-colors font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !screenshotUrl}
              className={`w-full py-4 rounded-2xl font-black text-base transition-all flex items-center justify-center gap-2 shadow-xl ${
                loading || !screenshotUrl
                  ? 'bg-white/5 border border-white/10 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-black font-bold shadow-amber-500/20 hover:scale-[1.01] hover:brightness-110'
              }`}
            >
              {loading ? (
                <span>Verifying & Submitting...</span>
              ) : (
                <>
                  <Coins className="w-5 h-5 text-slate-950" />
                  <span>Confirm & Submit Sell Order</span>
                </>
              )}
            </button>

          </form>
        </div>

      </div>
    </div>
  );
};
