import React, { useState } from 'react';
import { X, Coins, Flower2, Sparkles, Check, Copy, ArrowDownToLine } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/supabase';

interface WalletModalProps {
  me: Profile & {
    coins?: number;
    earnings?: number;
    yellow_roses?: number;
    referral_code?: string;
    referred_by?: string | null;
    created_at?: string;
  };
  onClose: () => void;
  onUpdated: () => void;
}

const COIN_PACKS = [
  { id: 'pack_t1', coins: 10, bonusCoins: 0, price: 9, bonus: 'Trial' },
  { id: 'pack_0', coins: 15, bonusCoins: 0, price: 19, bonus: 'Starter' },
  { id: 'pack_t2', coins: 30, bonusCoins: 0, price: 29, bonus: '' },
  { id: 'pack_1', coins: 50, bonusCoins: 0, price: 49, bonus: '' },
  { id: 'pack_2', coins: 100, bonusCoins: 5, price: 89, bonus: '+5 Free' },
  { id: 'pack_3', coins: 150, bonusCoins: 10, price: 129, bonus: '+10 Free' },
  { id: 'pack_t3', coins: 250, bonusCoins: 20, price: 199, bonus: '+20 Free' },
  { id: 'pack_4', coins: 300, bonusCoins: 25, price: 249, bonus: '+25 Free' },
  { id: 'pack_5', coins: 500, bonusCoins: 50, price: 399, bonus: '+50 Free' },
  { id: 'pack_6', coins: 1200, bonusCoins: 150, price: 899, bonus: '+150 Free' },
  { id: 'pack_7', coins: 2500, bonusCoins: 400, price: 1799, bonus: '+400 Free' },
  { id: 'pack_8', coins: 5000, bonusCoins: 1000, price: 3499, bonus: '+1000 Free' },
];

export const WalletModal: React.FC<WalletModalProps> = ({ me, onClose, onUpdated }) => {
  const [pack, setPack] = useState<any>(null);
  const [utr, setUtr] = useState("");
  const [tab, setTab] = useState<'coins' | 'roses' | 'withdraw'>('coins');
  const [upiId, setUpiId] = useState('');
  const [withdrawRoses, setWithdrawRoses] = useState('100');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isMan = me.gender === "man";
  const currentCoins = me.coins ?? 0;
  const currentRoses = me.earnings ?? me.yellow_roses ?? 0;
  const rupeesValue = (currentRoses * 0.5).toFixed(2);

  const submitUtr = async (e: any) => { e.preventDefault(); if (!pack || utr.trim().length < 8) { setMessage("Enter valid 12-digit UTR"); return; } setBusy(true); const { error } = await supabase.from("coin_orders").insert({ user_id: me.id, user_name: me.name, coins: pack.coins, rupees: pack.price, utr_number: utr.trim(), status: "pending" }); setBusy(false); if (error) setMessage(error.message); else { setMessage("Payment submitted! Admin will approve soon."); setPack(null); setUtr(""); } };
  const oldBuy = async (coinsToAdd: number) => {
    setBusy(true);
    setMessage(null);
    try {
      const newTotal = currentCoins + coinsToAdd;
      await supabase
        .from('profiles')
        .update({ coins: newTotal })
        .eq('id', me.id);
      setMessage(`${coinsToAdd} Coins നിങ്ങളുടെ വാലറ്റിലേക്ക് ചേർത്തു!`);
      onUpdated();
    } catch (err) {
      setMessage('Coins ചേർക്കുന്നതിൽ പിശക് സംഭവിച്ചു.');
    } finally {
      setBusy(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(withdrawRoses);
    if (!upiId.trim() || !upiId.includes('@')) {
      setMessage('ശരിയായ UPI ID നൽകുക (ഉദാ: name@okaxis)');
      return;
    }
    if (amount < 100 || amount > currentRoses) {
      setMessage('കുറഞ്ഞത് 100 Yellow Roses എങ്കിലും ഉണ്ടായിരിക്കണം.');
      return;
    }

    setBusy(true);
    setMessage(null);
    try {
      const rupees = Number((amount * 0.5).toFixed(2));
      await supabase.from('withdrawal_requests').insert({
        user_id: me.id,
        roses_amount: amount,
        rupees_amount: rupees,
        upi_id: upiId.trim(),
      });

      await supabase
        .from('profiles')
        .update({ earnings: currentRoses - amount })
        .eq('id', me.id);

      setMessage(`₹${rupees} പിൻവലിക്കാനുള്ള അപേക്ഷ സ്വീകരിച്ചു!`);
      setUpiId('');
      onUpdated();
    } catch (err) {
      setMessage('അപേക്ഷ സമർപ്പിക്കുന്നതിൽ പിശക് സംഭവിച്ചു.');
    } finally {
      setBusy(false);
    }
  };

  const copyReferral = () => {
    const code = me.referral_code || me.id.slice(0, 6).toUpperCase();
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-gradient-to-r from-emerald-500 to-amber-500 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            <h2 className="text-lg font-bold">എന്റെ വാലറ്റ് (My Wallet)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/20 p-1.5 text-white hover:bg-white/30"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className={`grid ${isMan ? "grid-cols-1" : "grid-cols-2"} gap-3 border-b border-slate-100 bg-slate-50 p-4`}>
          <div className="rounded-2xl bg-white p-3 shadow-sm border border-amber-100">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600">
              <Coins className="h-4 w-4" /> ലഭ്യമായ Coins
            </div>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">{currentCoins}</p>
          </div>
          {!isMan && (
            <div className="rounded-2xl bg-white p-3 shadow-sm border border-yellow-200">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-yellow-600">
                <Flower2 className="h-4 w-4" /> Yellow Roses
              </div>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {currentRoses} <span className="text-xs font-medium text-emerald-600">(₹{rupeesValue})</span>
              </p>
            </div>
          )}
        </div>

        <div className="flex border-b border-slate-100 px-4 pt-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setTab("coins"); setMessage(null); }}
            className={`flex-1 border-b-2 py-2.5 text-center transition ${
              tab === "coins" ? "border-emerald-500 text-emerald-600" : "border-transparent text-slate-500"
            }`}
          >
            Coins വാങ്ങുക
          </button>
          {!isMan && (
            <>
              <button
                type="button"
                onClick={() => { setTab("roses"); setMessage(null); }}
                className={`flex-1 border-b-2 py-2.5 text-center transition ${
                  tab === "roses" ? "border-emerald-500 text-emerald-600" : "border-transparent text-slate-500"
                }`}
              >
                എങ്ങനെ സമ്പാദിക്കാം?
              </button>
              <button
                type="button"
                onClick={() => { setTab("withdraw"); setMessage(null); }}
                className={`flex-1 border-b-2 py-2.5 text-center transition ${
                  tab === "withdraw" ? "border-emerald-500 text-emerald-600" : "border-transparent text-slate-500"
                }`}
              >
                Withdraw (₹)
              </button>
            </>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {message && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-700 text-center">
              {message}
            </div>
          )}

          {tab === 'coins' && pack && (<form onSubmit={submitUtr} className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4"><div className="flex justify-between font-bold text-sm"><span>{pack.coins} Coins = Rs.{pack.price}</span><button type="button" onClick={()=>setPack(null)} className="text-xs underline">Back</button></div><p className="text-xs font-bold">1. Pay Rs.{pack.price} to UPI: <span className="font-mono text-indigo-700">thanalapp484@oksbi</span></p><a href={`upi://pay?pa=thanalapp484@oksbi&pn=Thanal&am=${pack.price}&cu=INR`} className="block rounded-xl bg-indigo-600 py-2 text-center text-xs font-bold text-white">Pay via GPay / PhonePe</a><input type="text" required placeholder="2. Enter 12-digit UTR Number" value={utr} onChange={(e)=>setUtr(e.target.value)} className="w-full rounded-xl border bg-white px-3 py-2 text-sm font-mono" /><button type="submit" disabled={busy} className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white">{busy?"Sending...":"Submit UTR"}</button></form>)}{tab === 'coins' && !pack && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                ഗിഫ്റ്റുകൾ നൽകാനും ഓഡിയോ/വീഡിയോ കോളുകൾ വിളിക്കാനും Coins ഉപയോഗിക്കുക (Non-refundable).
              </p>
              <div className="grid grid-cols-2 gap-3">
                {COIN_PACKS.map((pack) => (
                  <button
                    key={pack.id}
                    type="button"
                    disabled={busy}
                    onClick={() => { setPack(pack); setMessage(null); }}
                    className="flex flex-col items-center rounded-2xl border-2 border-slate-100 p-4 transition hover:border-emerald-400 hover:bg-emerald-50/40"
                  >
                    <span className="flex items-center gap-1 text-lg font-extrabold text-amber-600">
                      <Coins className="h-5 w-5" /> {pack.coins}
                    </span>
                    {pack.bonus && (
                      <span className="mt-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        {pack.bonus}
                      </span>
                    )}
                    <span className="mt-2 rounded-xl bg-slate-900 px-4 py-1 text-xs font-bold text-white">
                      ₹{pack.price}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!isMan && tab === 'roses' && (
            <div className="space-y-3 text-sm text-slate-700">
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2">
                <h3 className="font-bold text-amber-900">Yellow Roses സമ്പാദിക്കാനുള്ള വഴികൾ:</h3>
                <ul className="list-disc pl-5 text-xs space-y-1.5 text-amber-800">
                  <li><strong>ഓഡിയോ കോൾ:</strong> ഓരോ 10 സെക്കൻഡിലും <strong>1 Yellow Rose</strong> ലഭിക്കും.</li>
                  <li><strong>വീഡിയോ കോൾ:</strong> ഓരോ 15 സെക്കൻഡിലും <strong>3 Yellow Roses</strong> ലഭിക്കും.</li>
                  <li><strong>ഗിഫ്റ്റുകൾ:</strong> മറ്റുള്ളവർ അയക്കുന്ന റോസപ്പൂക്കൾ നേരിട്ട് വാലറ്റിൽ എത്തും.</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">സുഹൃത്തുക്കളെ ക്ഷണിക്കുക (Referral Code)</p>
                <div className="mt-2 flex items-center justify-between rounded-xl bg-slate-100 px-3 py-2">
                  <span className="font-mono text-sm font-bold text-slate-900">
                    {me.referral_code || me.id.slice(0, 6).toUpperCase()}
                  </span>
                  <button
                    type="button"
                    onClick={copyReferral}
                    className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {!isMan && tab === 'withdraw' && (
            <form onSubmit={handleWithdraw} className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                <strong>നിരക്ക്:</strong> 1 Yellow Rose = ₹0.50 (കുറഞ്ഞത് 100 Roses വേണം).
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  പിൻവലിക്കേണ്ട Yellow Roses എണ്ണം
                </label>
                <input
                  type="number"
                  min={100}
                  max={currentRoses}
                  value={withdrawRoses}
                  onChange={(e) => setWithdrawRoses(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  നിങ്ങളുടെ UPI ID (GPay / PhonePe / Paytm)
                </label>
                <input
                  type="text"
                  placeholder="example@okaxis"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={busy || currentRoses < 100}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-slate-300"
              >
                <ArrowDownToLine className="h-4 w-4" />
                {busy ? 'സമർപ്പിക്കുന്നു...' : `₹${(Number(withdrawRoses || 0) * 0.5).toFixed(2)} പിൻവലിക്കുക`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletModal;