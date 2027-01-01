import React, { useState } from 'react';
import { Menu, X, Wallet, AlertTriangle, ArrowLeftRight, Headset, UserCog, MessageSquareHeart, Shield, FileText, Globe, Settings, Coins, IndianRupee, Send, Bot, Check } from 'lucide-react';
import type { LegalTab } from './LegalModal';

const T = {
  brand: '\u0d24\u0d23\u0d7d',
  ml: '\u0d2e\u0d32\u0d2f\u0d3e\u0d33\u0d02',
  welcome: '\u0d28\u0d2e\u0d38\u0d4d\u0d15\u0d3e\u0d30\u0d02! \u0d24\u0d23\u0d7d AI \u0d38\u0d2a\u0d4d\u0d2a\u0d4b\u0d7c\u0d1f\u0d4d\u0d1f\u0d3f\u0d32\u0d47\u0d15\u0d4d\u0d15\u0d4d \u0d38\u0d4d\u0d35\u0d3e\u0d17\u0d24\u0d02. \u0d15\u0d4b\u0d2f\u0d3f\u0d7b, \u0d15\u0d4b\u0d7e, \u0d2a\u0d23\u0d02 \u0d2a\u0d3f\u0d7b\u0d35\u0d32\u0d3f\u0d15\u0d4d\u0d15\u0d7d \u0d0e\u0d28\u0d4d\u0d28\u0d3f\u0d35\u0d2f\u0d46\u0d15\u0d4d\u0d15\u0d41\u0d31\u0d3f\u0d1a\u0d4d\u0d1a\u0d4d \u0d0e\u0d28\u0d4d\u0d24\u0d4d \u0d38\u0d02\u0d36\u0d2f\u0d35\u0d41\u0d02 \u0d1a\u0d4b\u0d26\u0d3f\u0d15\u0d4d\u0d15\u0d3e\u0d02!',
  defAns: '\u0d28\u0d3f\u0d19\u0d4d\u0d19\u0d33\u0d41\u0d1f\u0d46 \u0d38\u0d02\u0d36\u0d2f\u0d02 \u0d32\u0d2d\u0d3f\u0d1a\u0d4d\u0d1a\u0d41! \u0d15\u0d42\u0d1f\u0d41\u0d24\u0d7d \u0d38\u0d39\u0d3e\u0d2f\u0d24\u0d4d\u0d24\u0d3f\u0d28\u0d4d Feedback \u0d35\u0d34\u0d3f \u0d38\u0d28\u0d4d\u0d26\u0d47\u0d36\u0d02 \u0d05\u0d2f\u0d15\u0d4d\u0d15\u0d3e\u0d02.',
  payAns: 'Wallet \u0d24\u0d41\u0d31\u0d28\u0d4d\u0d28\u0d4d UPI ID \u0d28\u0d7d\u0d15\u0d3f \u0d2a\u0d23\u0d02 \u0d2a\u0d3f\u0d7b\u0d35\u0d32\u0d3f\u0d15\u0d4d\u0d15\u0d3e\u0d7b \u0d05\u0d2a\u0d47\u0d15\u0d4d\u0d37\u0d3f\u0d15\u0d4d\u0d15\u0d3e\u0d02. 24 \u0d2e\u0d23\u0d3f\u0d15\u0d4d\u0d15\u0d42\u0d31\u0d3f\u0d28\u0d41\u0d33\u0d4d\u0d33\u0d3f\u0d7d \u0d24\u0d41\u0d15 \u0d32\u0d2d\u0d3f\u0d15\u0d4d\u0d15\u0d41\u0d02.',
  coinAns: '\u0d2e\u0d41\u0d15\u0d33\u0d3f\u0d32\u0d46 Coin (+) \u0d2c\u0d1f\u0d4d\u0d1f\u0d23\u0d3f\u0d7d \u0d15\u0d4d\u0d32\u0d3f\u0d15\u0d4d\u0d15\u0d4d \u0d1a\u0d46\u0d2f\u0d4d\u0d24\u0d3e\u0d7d \u0d15\u0d4b\u0d2f\u0d3f\u0d28\u0d41\u0d15\u0d7e \u0d35\u0d3e\u0d19\u0d4d\u0d19\u0d3e\u0d28\u0d41\u0d02 \u0d2b\u0d4d\u0d30\u0d40 \u0d15\u0d4b\u0d2f\u0d3f\u0d7b \u0d15\u0d4d\u0d32\u0d46\u0d2f\u0d3f\u0d02 \u0d1a\u0d46\u0d2f\u0d4d\u0d2f\u0d3e\u0d28\u0d41\u0d02 \u0d38\u0d3e\u0d27\u0d3f\u0d15\u0d4d\u0d15\u0d41\u0d02.',
  callAns: '\u0d2e\u0d31\u0d41\u0d24\u0d32\u0d2f\u0d4d\u0d15\u0d4d\u0d15\u0d7d \u0d15\u0d4b\u0d7e \u0d0e\u0d1f\u0d41\u0d24\u0d4d\u0d24\u0d4d Connected \u0d06\u0d2f\u0d3e\u0d7d \u0d2e\u0d3e\u0d24\u0d4d\u0d30\u0d2e\u0d47 \u0d15\u0d4b\u0d2f\u0d3f\u0d7b \u0d15\u0d41\u0d31\u0d2f\u0d41\u0d15\u0d2f\u0d41\u0d33\u0d4d\u0d33\u0d42.',
  noWarn: '\u0d28\u0d3f\u0d19\u0d4d\u0d19\u0d33\u0d41\u0d1f\u0d46 \u0d05\u0d15\u0d4d\u0d15\u0d57\u0d23\u0d4d\u0d1f\u0d3f\u0d7d \u0d2e\u0d41\u0d28\u0d4d\u0d28\u0d31\u0d3f\u0d2f\u0d3f\u0d2a\u0d4d\u0d2a\u0d41\u0d15\u0d7e \u0d12\u0d28\u0d4d\u0d28\u0d41\u0d2e\u0d3f\u0d32\u0d4d\u0d32!',
  thanks: '\u0d28\u0d28\u0d4d\u0d26\u0d3f! \u0d05\u0d2d\u0d3f\u0d2a\u0d4d\u0d30\u0d3e\u0d2f\u0d02 \u0d32\u0d2d\u0d3f\u0d1a\u0d4d\u0d1a\u0d41.'
};

export function ProfileTopAndDrawer({
  name, district, gender, earnings, coins, onOpenWallet, onOpenLegal, onEditProfile,
}: {
  name: string; district: string; gender?: string; earnings: number; coins: number;
  onOpenWallet?: () => void; onOpenLegal: (t: LegalTab) => void; onEditProfile?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState<'warnings' | 'tx' | 'ai' | 'feedback' | 'lang' | 'settings' | null>(null);
  const [lang, setLang] = useState<'ml' | 'en'>(() => (localStorage.getItem('thanal_lang') as 'ml' | 'en') || 'ml');
  const [q, setQ] = useState('');
  const [msgs, setMsgs] = useState([{ r: 'ai', t: T.welcome }]);
  const [fb, setFb] = useState('');
  const [fbOk, setFbOk] = useState(false);

  const askAi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    const low = q.toLowerCase();
    let ans = T.defAns;
    if (low.includes('withdraw') || low.includes('upi') || low.includes('money')) ans = T.payAns;
    else if (low.includes('coin') || low.includes('recharge')) ans = T.coinAns;
    else if (low.includes('call') || low.includes('audio') || low.includes('video')) ans = T.callAns;
    setMsgs((p) => [...p, { r: 'u', t: q }, { r: 'ai', t: ans }]);
    setQ('');
  };

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between bg-white/90 backdrop-blur-md px-4 py-3 border-b border-slate-200">
        <div></div>
        <div className="flex items-center gap-2">
          {gender !== "man" && (
          <button type="button" onClick={onOpenWallet} className="flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-sm font-extrabold text-amber-700">
            <IndianRupee className="h-3.5 w-3.5" />{earnings}
          </button>
          )}
          <button type="button" onClick={onOpenWallet} className="flex items-center gap-1.5 rounded-full bg-yellow-50 border border-yellow-200 px-3 py-1 text-sm font-extrabold text-yellow-800">
            <Coins className="h-4 w-4 text-yellow-500" />{coins}<span className="rounded-full bg-slate-300 px-1.5 text-[10px]">+</span>
          </button>
          <button type="button" onClick={() => setOpen(true)} className="rounded-xl bg-slate-100 p-2 text-slate-800"><Menu className="h-5 w-5" /></button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={() => setOpen(false)}>
          <div className="h-full w-72 bg-white p-4 shadow-2xl space-y-1.5 overflow-y-auto text-sm" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-3 mb-2">
              <div><p className="font-bold text-slate-900">{name}</p><p className="text-xs text-slate-500">{district}</p></div>
              <button type="button" onClick={() => setOpen(false)} className="p-1.5 rounded-full bg-slate-100"><X className="h-4 w-4" /></button>
            </div>
            <p className="text-[11px] font-bold text-slate-400 uppercase pt-1">Quick Links</p>
            <button type="button" onClick={() => { setOpen(false); setModal('warnings'); }} className="flex w-full items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 font-semibold"><AlertTriangle className="h-4 w-4 text-emerald-500" /> Warnings</button>
            <button type="button" onClick={() => { setOpen(false); onOpenWallet?.(); }} className="flex w-full items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 font-semibold"><Wallet className="h-4 w-4 text-amber-500" /> {gender !== "man" ? `Wallet (₹${earnings})` : "Wallet"}</button>
            <button type="button" onClick={() => { setOpen(false); setModal('tx'); }} className="flex w-full items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 font-semibold"><ArrowLeftRight className="h-4 w-4 text-sky-500" /> Transactions</button>
            <p className="text-[11px] font-bold text-slate-400 uppercase pt-2">Help & Support</p>
            <button type="button" onClick={() => { setOpen(false); setModal('ai'); }} className="flex w-full items-center gap-3 p-2.5 rounded-xl bg-pink-50 text-pink-700 font-bold"><Headset className="h-4 w-4" /> AI Customer Support</button>
            <p className="text-[11px] font-bold text-slate-400 uppercase pt-2">Profile & Settings</p>
                        <button type="button" onClick={() => { setOpen(false); setModal('lang'); }} className="flex w-full items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 font-semibold"><Globe className="h-4 w-4 text-emerald-600" /> App Language</button>
            <button type="button" onClick={() => { setOpen(false); setModal('settings'); }} className="flex w-full items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 font-semibold"><Settings className="h-4 w-4 text-slate-600" /> Settings</button>
            <p className="text-[11px] font-bold text-slate-400 uppercase pt-2">Other</p>
            <button type="button" onClick={() => { setOpen(false); setFbOk(false); setModal('feedback'); }} className="flex w-full items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 font-semibold"><MessageSquareHeart className="h-4 w-4 text-slate-700" /> Feedback</button>
            <button type="button" onClick={() => { setOpen(false); onOpenLegal('privacy'); }} className="flex w-full items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 font-semibold"><Shield className="h-4 w-4 text-slate-700" /> Privacy Policy</button>
            <button type="button" onClick={() => { setOpen(false); onOpenLegal('terms'); }} className="flex w-full items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 font-semibold"><FileText className="h-4 w-4 text-slate-700" /> Terms of Use</button>
          </div>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setModal(null)}>
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-extrabold text-slate-900 uppercase text-xs">{modal}</h3>
              <button type="button" onClick={() => setModal(null)}><X className="h-5 w-5 text-slate-500" /></button>
            </div>
            {modal === 'warnings' && <p className="text-sm text-center py-4 text-emerald-700 font-semibold">{T.noWarn}</p>}
            {modal === 'tx' && <div className="text-center py-4"><p className="text-lg font-black">{gender !== "man" ? `₹${earnings} • ${coins} Coins` : `${coins} Coins`}</p><p className="text-xs text-slate-500 mt-1">No recent transactions.</p></div>}
            {modal === 'ai' && (
              <div className="space-y-3">
                <div className="h-48 overflow-y-auto space-y-2 bg-slate-50 p-3 rounded-2xl text-xs">
                  {msgs.map((m, i) => <div key={i} className={`p-2.5 rounded-xl ${m.r === 'u' ? 'bg-emerald-500 text-white ml-6' : 'bg-white border mr-6'}`}><Bot className="inline h-3 w-3 mr-1" />{m.t}</div>)}
                </div>
                <form onSubmit={askAi} className="flex gap-2">
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask anything..." className="flex-1 rounded-xl border px-3 py-2 text-xs" />
                  <button type="submit" className="rounded-xl bg-emerald-500 px-3 text-white"><Send className="h-4 w-4" /></button>
                </form>
              </div>
            )}
            {modal === 'feedback' && (fbOk ? <p className="text-center py-4 text-emerald-600 font-bold">{T.thanks}</p> : (
              <div className="space-y-3">
                <textarea rows={3} value={fb} onChange={(e) => setFb(e.target.value)} placeholder="Write feedback..." className="w-full rounded-xl border p-2.5 text-sm" />
                <button type="button" onClick={() => fb.trim() && setFbOk(true)} className="w-full rounded-xl bg-emerald-500 py-2.5 text-white font-bold text-sm">Submit</button>
              </div>
            ))}
            {modal === 'lang' && (
              <div className="space-y-2">
                {(['ml', 'en'] as const).map((l) => (
                  <button key={l} type="button" onClick={() => { setLang(l); localStorage.setItem('thanal_lang', l); setModal(null); }} className="flex w-full items-center justify-between p-3 rounded-xl border font-bold">
                    <span>{l === 'ml' ? T.ml : 'English'}</span>{lang === 'ml' && <Check className="h-4 w-4 text-emerald-600" />}
                  </button>
                ))}
              </div>
            )}
            {modal === 'settings' && (
              <div className="space-y-3 text-sm font-semibold">
                {onEditProfile && <button type="button" onClick={() => { setModal(null); onEditProfile(); }} className="flex w-full items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5 text-emerald-600 font-bold mb-2"><span>Edit Profile</span><span>→</span></button>}
                <label className="flex justify-between"><span>Notifications</span><input type="checkbox" defaultChecked className="accent-emerald-500" /></label>
                <label className="flex justify-between"><span>Call Sounds</span><input type="checkbox" defaultChecked className="accent-emerald-500" /></label>
                <label className="flex justify-between"><span>Online Status</span><input type="checkbox" defaultChecked className="accent-emerald-500" /></label>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
