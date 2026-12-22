import React, { useState } from 'react';
import { Radio, Users, Sparkles, Music, Coins, Gamepad2, Star, Headphones, Trophy, RotateCw, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/supabase';
import { Avatar } from './ui';

const CLUBS = [
  { id: 'star', title: 'Thanal Star Live', sub: 'Celebrity & Top Hosts', badge: 'LIVE', bg: 'from-rose-500 to-purple-700', icon: Sparkles },
  { id: 'adda', title: 'Thanal Adda', sub: 'Friendly Voice Rooms', badge: 'HOT', bg: 'from-indigo-500 to-cyan-600', icon: Users },
  { id: 'radio', title: 'Thanal Vibe Radio', sub: 'Malayalam Songs & Talk', badge: 'MUSIC', bg: 'from-amber-500 to-red-500', icon: Radio },
  { id: 'chill', title: 'Thanal Chill Zone', sub: 'Fun Debates & Stories', badge: 'NEW', bg: 'from-emerald-500 to-teal-700', icon: Music },
];

const ROOMS = [
  { id: 'r1', host: 'Meera Nair', title: 'Night Melody & Old Hits 🎶', tag: '#Music', rating: '4.9', level: 'STAR', listeners: 18, lang: 'മലയാളം' },
  { id: 'r2', host: 'Arjun Krishna', title: 'Kochi to Munnar Stories ✈️', tag: '#Travel', rating: '4.8', level: 'PRO', listeners: 12, lang: 'മലയാളം' },
  { id: 'r3', host: 'Anjali Menon', title: 'Weekend Movie Gossips 🎬', tag: '#Movies', rating: '5.0', level: 'NEWBIE', listeners: 24, lang: 'മലയാളം' },
  { id: 'r4', host: 'Rahul Dev', title: 'Chaya & Charcha ☕', tag: '#Trending', rating: '4.7', level: 'HOST', listeners: 9, lang: 'മലയാളം' },
];

const QUIZ = [
  { q: 'Queen of the Arabian Sea?', opts: ['Kozhikode', 'Kochi', 'Trivandrum'], ans: 1 },
  { q: 'Longest river in Kerala?', opts: ['Periyar', 'Pamba', 'Chaliyar'], ans: 0 },
  { q: 'District without railway line?', opts: ['Idukki', 'Kannur', 'Kollam'], ans: 0 },
];
export default function ClubsAndGames({ me, onJoinRandom }: { me: Profile; onJoinRandom: () => void }) {
  const [tag, setTag] = useState('All');
  const [active, setActive] = useState<(typeof ROOMS)[0] | null>(null);
  const [coins, setCoins] = useState<number>((me as any).coins ?? 0);
  const [msg, setMsg] = useState<string | null>(null);
  const [spin, setSpin] = useState(false);
  const [qIdx, setQIdx] = useState(0);

  const winCoins = async (amt: number, name: string) => {
    const next = coins + amt;
    setCoins(next);
    setMsg(`🎉 +${amt} Coins won from ${name}!`);
    setTimeout(() => setMsg(null), 3500);
    await supabase.from('profiles').update({ coins: next }).eq('id', me.id);
  };

  const handleSpin = () => {
    if (spin) return;
    setSpin(true);
    const won = [5, 10, 15, 20, 25][Math.floor(Math.random() * 5)];
    setTimeout(() => { setSpin(false); winCoins(won, 'Lucky Spin'); }, 800);
  };

  const handleToss = (pick: string) => {
    const res = Math.random() > 0.5 ? 'Heads' : 'Tails';
    if (res === pick) winCoins(10, `Coin Toss (${res})`);
    else { setMsg(`😅 Landed on ${res}! Try again.`); setTimeout(() => setMsg(null), 2500); }
  };

  const handleQuiz = (i: number) => {
    if (i === QUIZ[qIdx].ans) winCoins(15, 'Kerala Quiz');
    else { setMsg('❌ Wrong answer! Next question.'); setTimeout(() => setMsg(null), 2500); }
    setQIdx((p) => (p + 1) % QUIZ.length);
  };

  const list = tag === 'All' ? ROOMS : ROOMS.filter((r) => r.tag === tag);

  return (
    <div className="mx-auto max-w-md px-4 pt-4 pb-28 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Thanal Clubs</h1>
          <p className="text-xs text-slate-500">Live Voice Rooms & Mini Games</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3.5 py-1.5 text-sm font-extrabold text-amber-800">
          <Coins className="h-4 w-4 text-amber-600" /><span>{coins}</span>
        </div>
      </div>

      {msg && <div className="rounded-2xl bg-emerald-600 px-4 py-2.5 text-center text-sm font-bold text-white shadow">{msg}</div>}

      {active && (
        <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 p-3.5 text-white shadow">
          <div className="flex items-center gap-2">
            <Headphones className="h-5 w-5 animate-pulse" />
            <div><p className="text-[10px] uppercase font-bold">Listening Live</p><p className="text-sm font-bold">{active.title}</p></div>
          </div>
          <button type="button" onClick={() => setActive(null)} className="rounded-full bg-white/25 px-3 py-1 text-xs font-bold">Leave</button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {CLUBS.map((c) => {
          const Icon = c.icon;
          return (
            <button key={c.id} type="button" onClick={onJoinRandom} className={`rounded-2xl bg-gradient-to-br ${c.bg} p-3.5 text-left text-white shadow-sm active:scale-95 transition`}>
              <span className="rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-extrabold">{c.badge}</span>
              <div className="mt-2.5 flex items-center justify-between">
                <div><p className="text-sm font-extrabold">{c.title}</p><p className="text-[11px] text-white/85">{c.sub}</p></div>
                <Icon className="h-6 w-6 opacity-90 shrink-0" />
              </div>
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl bg-slate-900 p-4 text-white shadow-md space-y-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-sm font-extrabold text-amber-400"><Gamepad2 className="h-4 w-4" /> Play & Win Coins</span>
          <span className="flex items-center gap-1 text-xs text-slate-300"><Trophy className="h-3.5 w-3.5 text-amber-400" /> Free Rewards</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-white/10 p-3">
            <p className="text-xs font-bold text-amber-300">🎡 Lucky Spin</p>
            <p className="text-[11px] text-slate-300">Win up to 25 Coins</p>
            <button type="button" onClick={handleSpin} className="mt-2 w-full flex items-center justify-center gap-1 rounded-xl bg-amber-400 py-1.5 text-xs font-extrabold text-slate-950">
              <RotateCw className={`h-3.5 w-3.5 ${spin ? 'animate-spin' : ''}`} /> {spin ? 'Spinning' : 'Spin'}
            </button>
          </div>
          <div className="rounded-2xl bg-white/10 p-3">
            <p className="text-xs font-bold text-cyan-300">🪙 Coin Toss (+10)</p>
            <p className="text-[11px] text-slate-300">Pick Heads or Tails</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button type="button" onClick={() => handleToss('Heads')} className="rounded-xl bg-cyan-500 py-1.5 text-xs font-extrabold">Heads</button>
              <button type="button" onClick={() => handleToss('Tails')} className="rounded-xl bg-rose-500 py-1.5 text-xs font-extrabold">Tails</button>
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-white/10 p-3">
          <p className="text-xs font-bold text-emerald-300 mb-1">🧠 Quick Quiz (+15 Coins): {QUIZ[qIdx].q}</p>
          <div className="grid grid-cols-3 gap-1.5">
            {QUIZ[qIdx].opts.map((o, idx) => (
              <button key={o} type="button" onClick={() => handleQuiz(idx)} className="rounded-xl bg-white/15 py-1.5 px-1 text-[11px] font-bold hover:bg-emerald-500 truncate">{o}</button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-base font-extrabold text-slate-900">Live Fun Rooms</h2>
          <span className="text-xs font-bold text-emerald-600">● {ROOMS.length} Active</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 mb-2">
          {['All', '#Music', '#Trending', '#Travel', '#Movies'].map((t) => (
            <button key={t} type="button" onClick={() => setTag(t)} className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-bold ${tag === t ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'}`}>{t}</button>
          ))}
        </div>
        <div className="space-y-3">
          {list.map((r) => (
            <div key={r.id} className="rounded-2xl bg-white p-3.5 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={null} name={r.host} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-slate-900">{r.title}</p>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                      <span className="flex items-center gap-0.5 font-bold text-amber-500"><Star className="h-3 w-3 fill-amber-400" /> {r.rating}</span>
                      <span>• {r.level} • {r.tag}</span>
                    </div>
                  </div>
                </div>
                <button type="button" onClick={() => setActive(r)} className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold ${active?.id === r.id ? 'bg-emerald-100 text-emerald-700 flex items-center gap-1' : 'bg-orange-500 text-white'}`}>
                  {active?.id === r.id ? <><CheckCircle2 className="h-3.5 w-3.5" /> Joined</> : 'Join Room'}
                </button>
              </div>
              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>{r.lang}</span>
                <span>🎧 {r.listeners} active listeners</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
