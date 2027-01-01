import React, { useState } from 'react';
import { Radio, Users, Sparkles, Music, Coins, Gamepad2, Flame, Volume2, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/supabase';
import { Avatar } from './ui';
import LiveCallRoom from './LiveCallRoom';

const CLUBS = [
  { id: 'star', title: 'Star Live', sub: 'Top Hosts & Celebs', tag: 'LIVE', bg: 'from-emerald-500 via-pink-600 to-purple-700', icon: Sparkles },
  { id: 'adda', title: 'Thanal Adda', sub: 'Malayalam Hangouts', tag: 'HOT', bg: 'from-blue-600 via-indigo-600 to-violet-700', icon: Users },
  { id: 'radio', title: 'Vibe Radio', sub: 'Non-stop Music & RJ', tag: 'FM', bg: 'from-amber-500 via-orange-600 to-emerald-600', icon: Radio },
  { id: 'chill', title: 'Chill Zone', sub: 'Late Night Stories', tag: 'NEW', bg: 'from-teal-500 via-emerald-600 to-cyan-700', icon: Music },
];

const ROOMS = [
  { id: 'r1', host: 'Meera Nair', title: 'Night Melody & Old Hits 🎶', tag: '#Music', rating: '4.9', listeners: 18, lang: 'മലയാളം', color: 'border-emerald-200 bg-emerald-50/40' },
  { id: 'r2', host: 'Arjun Krishna', title: 'Kochi to Munnar Stories ✈️', tag: '#Travel', rating: '4.8', listeners: 12, lang: 'മലയാളം', color: 'border-sky-200 bg-sky-50/40' },
  { id: 'r3', host: 'Anjali Menon', title: 'Weekend Movie Gossips 🎬', tag: '#Movies', rating: '5.0', listeners: 24, lang: 'മലയാളം', color: 'border-purple-200 bg-purple-50/40' },
  { id: 'r4', host: 'Rahul Dev', title: 'Chaya & Charcha ☕', tag: '#Trending', rating: '4.7', listeners: 9, lang: 'മലയാളം', color: 'border-amber-200 bg-amber-50/40' },
];

const QUIZ = [
  { q: 'Queen of the Arabian Sea?', opts: ['Kozhikode', 'Kochi', 'Trivandrum'], ans: 1 },
  { q: 'Longest river in Kerala?', opts: ['Periyar', 'Pamba', 'Chaliyar'], ans: 0 },
  { q: 'District without railway line?', opts: ['Idukki', 'Kannur', 'Kollam'], ans: 0 },
];
export default function ClubsAndGames({ me, onJoinRandom, onProfileUpdated }: { me: Profile; onJoinRandom: () => void; onProfileUpdated?: () => void }) {
  const [tag, setTag] = useState('All');
  const [active, setActive] = useState<(typeof ROOMS)[0] | null>(null);
  const [inAudioRoom, setInAudioRoom] = useState(false);
  const [coins, setCoins] = useState<number>((me as any).coins ?? 0);
  const [msg, setMsg] = useState<string | null>(null);
  const [wheelDeg, setWheelDeg] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [flipping, setFlipping] = useState(false);
  const [gameTab, setGameTab] = useState<'spin' | 'toss' | 'quiz'>('spin');
  const [qIdx, setQIdx] = useState(0);

  const winCoins = async (amt: number, name: string) => {
    const next = coins + amt;
    setCoins(next);
    setMsg(`🎉 +${amt} Coins won in ${name}!`);
    setTimeout(() => setMsg(null), 3500);
    await supabase.from('profiles').update({ coins: next }).eq('id', me.id);
    onProfileUpdated?.();
  };

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    setWheelDeg((prev) => prev + 1080 + Math.floor(Math.random() * 360));
    const won = [5, 10, 15, 20, 25][Math.floor(Math.random() * 5)];
    setTimeout(() => { setSpinning(false); winCoins(won, 'Lucky Wheel'); }, 1600);
  };

  const handleToss = (pick: string) => {
    if (flipping) return;
    setFlipping(true);
    setTimeout(() => {
      setFlipping(false);
      const res = Math.random() > 0.5 ? 'Heads' : 'Tails';
      if (res === pick) winCoins(10, `Coin Toss (${res})`);
      else { setMsg(`😅 Landed on ${res}! Try again.`); setTimeout(() => setMsg(null), 2500); }
    }, 900);
  };

  const handleQuiz = (i: number) => {
    if (i === QUIZ[qIdx].ans) winCoins(15, 'Kerala Quiz');
    else { setMsg('❌ Wrong answer! Next question.'); setTimeout(() => setMsg(null), 2500); }
    setQIdx((p) => (p + 1) % QUIZ.length);
  };

  const list = tag === 'All' ? ROOMS : ROOMS.filter((r) => r.tag === tag);

  return (
    <div className="mx-auto max-w-md px-4 pt-3 pb-28 space-y-6">
      {active && inAudioRoom && <LiveCallRoom roomId={`club-lounge-${active.id}`} userId={me.id} userName={me.name} callType="voice" onLeave={() => { setInAudioRoom(false); setActive(null); }} />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black tracking-tight text-slate-900">Thanal Vibe</h1>
          <p className="text-[11px] font-medium text-slate-500">Hangout, Play & Win Coins</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3.5 py-1.5 text-xs font-black text-white shadow-sm">
          <Coins className="h-3.5 w-3.5" /><span>{coins} Coins</span>
        </div>
      </div>

      {msg && <div className="rounded-full bg-emerald-600 px-4 py-2 text-center text-xs font-extrabold text-white shadow-lg animate-bounce">{msg}</div>}

      <div className="flex gap-3 overflow-x-auto pb-2 snap-x no-scrollbar">
        {CLUBS.map((c) => {
          const Icon = c.icon;
          return (
            <button key={c.id} type="button" onClick={onJoinRandom} className={`snap-start shrink-0 w-36 rounded-3xl bg-gradient-to-br ${c.bg} p-4 text-left text-white shadow-md active:scale-95 transition flex flex-col justify-between h-32`}>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-black/25 px-2 py-0.5 text-[9px] font-black">{c.tag}</span>
                <Icon className="h-5 w-5 text-white/90" />
              </div>
              <div>
                <p className="text-sm font-black leading-tight">{c.title}</p>
                <p className="text-[10px] text-white/80 mt-0.5 truncate">{c.sub}</p>
              </div>
            </button>
          );
        })}
      </div>
      <div className="rounded-[2rem] bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-900 p-5 text-white shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400/20 text-amber-400"><Gamepad2 className="h-4 w-4" /></span>
            <div><h2 className="text-sm font-black">Thanal Arcade</h2><p className="text-[10px] text-purple-200">Play free & earn real coins</p></div>
          </div>
          <div className="flex rounded-full bg-white/10 p-1 text-[10px] font-bold">
            <button type="button" onClick={() => setGameTab('spin')} className={`rounded-full px-2.5 py-1 ${gameTab === 'spin' ? 'bg-amber-400 text-slate-950 font-black' : 'text-white/75'}`}>Wheel</button>
            <button type="button" onClick={() => setGameTab('toss')} className={`rounded-full px-2.5 py-1 ${gameTab === 'toss' ? 'bg-cyan-400 text-slate-950 font-black' : 'text-white/75'}`}>Toss</button>
            <button type="button" onClick={() => setGameTab('quiz')} className={`rounded-full px-2.5 py-1 ${gameTab === 'quiz' ? 'bg-emerald-400 text-slate-950 font-black' : 'text-white/75'}`}>Quiz</button>
          </div>
        </div>

        {gameTab === 'spin' && (
          <div className="flex flex-col items-center py-2">
            <div className="relative flex items-center justify-center">
              <div className="absolute -top-2 z-10 h-0 w-0 border-x-8 border-t-8 border-x-transparent border-t-white" />
              <div style={{ transform: `rotate(${wheelDeg}deg)`, transition: 'transform 1.6s cubic-bezier(0.17, 0.67, 0.12, 0.99)' }} className="h-28 w-28 rounded-full border-4 border-amber-300 shadow-lg flex items-center justify-center bg-[conic-gradient(#f59e0b_0deg_72deg,#ec4899_72deg_144deg,#06b6d4_144deg_216deg,#10b981_216deg_288deg,#8b5cf6_288deg_360deg)]">
                <div className="h-9 w-9 rounded-full bg-slate-900 border-2 border-white flex items-center justify-center text-[10px] font-black text-amber-300">WIN</div>
              </div>
            </div>
            <button type="button" onClick={handleSpin} disabled={spinning} className="mt-4 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-7 py-2 text-xs font-black text-slate-950 shadow-md active:scale-95">
              {spinning ? 'Spinning...' : '🎡 Spin Lucky Wheel'}
            </button>
          </div>
        )}

        {gameTab === 'toss' && (
          <div className="flex flex-col items-center py-2">
            <div className={`h-20 w-20 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-500 border-4 border-amber-200 shadow-lg flex items-center justify-center text-slate-900 font-black text-sm ${flipping ? 'animate-spin' : ''}`}>{flipping ? '🪙' : '+10'}</div>
            <p className="text-[11px] text-purple-200 mt-2.5">Guess the side & win +10 Coins</p>
            <div className="mt-3 flex gap-3">
              <button type="button" onClick={() => handleToss('Heads')} className="rounded-full bg-cyan-500 px-5 py-1.5 text-xs font-black shadow">Heads</button>
              <button type="button" onClick={() => handleToss('Tails')} className="rounded-full bg-emerald-500 px-5 py-1.5 text-xs font-black shadow">Tails</button>
            </div>
          </div>
        )}

        {gameTab === 'quiz' && (
          <div className="py-1 space-y-3">
            <p className="text-center text-xs font-bold text-emerald-300">🧠 {QUIZ[qIdx].q}</p>
            <div className="flex flex-col gap-2">
              {QUIZ[qIdx].opts.map((o, idx) => (
                <button key={o} type="button" onClick={() => handleQuiz(idx)} className="rounded-full bg-white/15 py-2 px-4 text-xs font-bold hover:bg-emerald-500 text-center">{o}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      {active && (
        <div className="flex items-center justify-between rounded-full bg-gradient-to-r from-emerald-500 to-orange-500 px-4 py-2.5 text-white shadow-lg">
          <div className="flex items-center gap-2 min-w-0"><Volume2 className="h-4 w-4 animate-ping shrink-0" /><p className="truncate text-xs font-black">{active.title}</p></div>
          <button type="button" onClick={() => setActive(null)} className="rounded-full bg-black/25 px-3 py-1 text-[10px] font-black shrink-0">Leave</button>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="flex items-center gap-1.5 text-base font-black text-slate-900"><Flame className="h-4 w-4 text-orange-500" /> Live Audio Lounges</h2>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">● {ROOMS.length} Live</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 mb-3 no-scrollbar">
          {['All', '#Music', '#Trending', '#Travel', '#Movies'].map((t) => (
            <button key={t} type="button" onClick={() => setTag(t)} className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-extrabold ${tag === t ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>{t}</button>
          ))}
        </div>
        <div className="space-y-3">
          {list.map((r) => (
            <div key={r.id} className={`rounded-3xl border ${r.color} p-4 shadow-sm flex items-center justify-between gap-3`}>
              <div className="flex items-center gap-3 min-w-0">
                <Avatar src={null} name={r.host} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-slate-900">{r.title}</p>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">★ {r.rating} • {r.lang} • 🎧 {r.listeners}</p>
                </div>
              </div>
              <button type="button" onClick={() => { setActive(r); setInAudioRoom(true); }} className={`shrink-0 rounded-full px-4 py-2 text-xs font-black ${active?.id === r.id ? 'bg-emerald-600 text-white flex items-center gap-1' : 'bg-slate-900 text-white hover:bg-emerald-600'}`}>
                {active?.id === r.id ? <><CheckCircle2 className="h-3.5 w-3.5" /> Live</> : 'Join'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
