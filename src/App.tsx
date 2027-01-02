import { ProfileAvatar } from "./components/ScenicAvatar";
import { InstallAppButton } from "./components/InstallAppButton";
import React, { useEffect, useState, useCallback } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Home, Flame, Heart, Radio, Clock, User, Coins, IndianRupee, PhoneIncoming, PhoneOff, Share2 } from 'lucide-react';
import { supabase } from './lib/supabase';
import type { Profile } from './lib/supabase';
import { useProfile } from './lib/hooks';
import Auth from './components/Auth';
import ProfileSetup from './components/ProfileSetup';
import HomeConnect from './components/HomeConnect';
import Discover from './components/Discover';
import Recents from './components/Recents';
import ClubsAndGames from './components/ClubsAndGames';
import Matches, { type MatchWithProfile } from './components/Matches';
import Chat from './components/Chat';
import LiveCallRoom from './components/LiveCallRoom';
import WalletModal from './components/WalletModal';
import AdminPanel from './components/AdminPanel';
import { Avatar, Spinner } from './components/ui';

type Tab = 'home' | 'discover' | 'clubs' | 'matches' | 'recents' | 'profile';
type ExtendedProfile = Profile & { coins?: number; earnings?: number; referral_code?: string; referred_by?: string | null; last_daily_claim?: string | null };
type IncomingCall = { id: string; caller_name: string; call_type: 'voice' | 'video'; room_id: string };

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  useEffect(() => {
    const failSafe = setTimeout(() => setAuthReady(true), 2000);
    return () => clearTimeout(failSafe);
  }, []);
  const [showSplash, setShowSplash] = useState(() => !sessionStorage.getItem("thanal_splashed"));
  useEffect(() => {
    if (!showSplash) return;
    const t = setTimeout(() => {
      sessionStorage.setItem("thanal_splashed", "1");
      setShowSplash(false);
    }, 2200);
    return () => clearTimeout(t);
  }, [showSplash]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [tab, setTab] = useState<Tab>('home');
  const [activeChat, setActiveChat] = useState<MatchWithProfile | null>(null);
  const [showWallet, setShowWallet] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null);
  const [incomingMsg, setIncomingMsg] = useState<{ senderId: string; senderName: string; text: string; matchId: string } | null>(null);

  useEffect(() => {
    if (!incomingCall) return;
    let active = true;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = AudioCtx ? new AudioCtx() : null;

    const playRing = () => {
      if (!active) return;
      if (navigator.vibrate) navigator.vibrate([400, 200, 400]);
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.14 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.3);
      });
    };

    playRing();
    const iv = setInterval(playRing, 2000);
    return () => {
      active = false;
      clearInterval(iv);
      if (navigator.vibrate) navigator.vibrate(0);
      if (ctx) ctx.close().catch(() => {});
    };
  }, [incomingCall]);
  const [joinedCall, setJoinedCall] = useState<IncomingCall | null>(null);
  const { profile, loading, setProfile } = useProfile(session?.user?.id);
  const [profileTimeout, setProfileTimeout] = useState(false);
  useEffect(() => { if (!session) { setProfileTimeout(false); return; } const t = setTimeout(() => setProfileTimeout(true), 2500); return () => clearTimeout(t); }, [session]);

  useEffect(() => {
    if (window.location.search.includes('code=') || (window.location.hash && window.location.hash.includes('access_token'))) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) {
          window.history.replaceState(null, '', window.location.pathname);
          setSession(session);
        }
      });
    }
    const ref = new URLSearchParams(window.location.search).get('ref');
    if (ref) localStorage.setItem('thanal_ref_code', ref.toUpperCase());
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const refreshProfile = useCallback((saved?: Profile) => {
    if (saved && saved.id) {
      setProfile(saved);
      return;
    }
    if (!session?.user?.id) return;
    supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle().then(({ data }) => { if (data) setProfile(data as Profile); });
  }, [session?.user?.id, setProfile]);

  useEffect(() => {
    const ext = profile as ExtendedProfile | null;
    const savedRef = localStorage.getItem('thanal_ref_code');
    if (ext?.id && !ext.referred_by && savedRef && savedRef !== ext.referral_code) {
      supabase.rpc('apply_referral_bonus', { new_user_uuid: ext.id, ref_code: savedRef }).then(() => { localStorage.removeItem('thanal_ref_code'); refreshProfile(); });
    }
  }, [profile, refreshProfile]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!profile?.id) return;
    const ch = supabase.channel(`calls-${profile.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'call_sessions', filter: `receiver_id=eq.${profile.id}` },
        (p) => { const r = p.new as IncomingCall & { status: string }; if (r.status === 'ringing') {
            setIncomingCall(r);
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification("Incoming " + r.call_type + " call", { body: r.caller_name + " is calling you on Thanal Connect" });
            }
          } })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'call_sessions', filter: `receiver_id=eq.${profile.id}` },
        (p) => { const r = p.new as IncomingCall & { status: string }; if (r.status !== 'ringing') setIncomingCall((prev) => (prev?.id === r.id ? null : prev)); })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [profile?.id]);

  useEffect(() => {
    if (!profile?.id) return;
    const ch = supabase.channel("thanal-presence", { config: { presence: { key: profile.id } } });
    ch.on("presence", { event: "sync" }, () => {
      const state = ch.presenceState();
      setOnlineUsers(Object.keys(state));
    }).subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await ch.track({ online_at: new Date().toISOString() });
      }
    });
    return () => { supabase.removeChannel(ch); };
  }, [profile?.id]);


  useEffect(() => {
    if (!profile?.id) return;
    const playMsgTone = () => {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.26);
      } catch {}
    };

    const msgCh = supabase.channel(`global-msg-${profile.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, async (payload) => {
        const m = payload.new as { id: string; sender_id: string; receiver_id?: string; match_id?: string; content?: string; text?: string };
        if (!m || m.sender_id === profile.id) return;
        const isForMe = m.receiver_id === profile.id || (m.match_id && m.match_id.includes(profile.id));
        if (!isForMe) return;
        if (activeChat && (activeChat.id === m.match_id || activeChat.profile?.id === m.sender_id)) return;

        const { data: senderProf } = await supabase.from('profiles').select('*').eq('id', m.sender_id).maybeSingle();
        const sName = senderProf?.name || 'New Message';
        const bodyText = m.content || m.text || 'നിങ്ങൾക്ക് ഒരു പുതിയ സന്ദേശം വന്നിട്ടുണ്ട്';

        playMsgTone();
        setIncomingMsg({ senderId: m.sender_id, senderName: sName, text: bodyText, matchId: m.match_id || `direct-${profile.id}-${m.sender_id}` });
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification(`💬 ${sName}`, { body: bodyText });
        }
        setTimeout(() => setIncomingMsg((prev) => (prev?.senderId === m.sender_id ? null : prev)), 6000);
      })
      .subscribe();

    return () => { supabase.removeChannel(msgCh); };
  }, [profile?.id, activeChat]);

  function handleShareApp() {
    const code = (profile as ExtendedProfile | null)?.referral_code || '';
    const url = code ? `${window.location.origin}/?ref=${code}` : window.location.origin;
    const text = `🌿 Thanal App! എന്റെ ലിങ്ക് വഴി ജോയിൻ ചെയ്താൽ 25 Free Coins ലഭിക്കും (Code: ${code}):\n👉 ${url}`;
    if (navigator.share) navigator.share({ title: 'Thanal', text, url }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }

  async function handleDirectChat(target: ExtendedProfile) {
    if (!profile) return;
    try {
      const { data: ex } = await supabase.from('matches').select('*').or(`and(user1_id.eq.${profile.id},user2_id.eq.${target.id}),and(user1_id.eq.${target.id},user2_id.eq.${profile.id})`).maybeSingle();
      if (ex) { setActiveChat({ id: ex.id, user_a: profile.id, user_b: target.id, created_at: ex.created_at, profile: target } as any); return; }
      const { data: cr } = await supabase.from('matches').insert({ user1_id: profile.id, user2_id: target.id }).select().maybeSingle();
      if (cr) { setActiveChat({ id: cr.id, user_a: profile.id, user_b: target.id, created_at: cr.created_at, profile: target } as any); return; }
    } catch (e) {
      console.warn("Direct chat fallback:", e);
    }
    setActiveChat({ id: `direct-${profile.id}-${target.id}`, user_a: profile.id, user_b: target.id, created_at: new Date().toISOString(), profile: target } as any);
  }

  if (showSplash) return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#021208] text-white overflow-hidden">
      <style>{`
        @keyframes walkLeft {
          0% { transform: translateX(-140px); opacity: 0; }
          15% { opacity: 1; }
          30% { transform: translateX(-105px) translateY(-5px); }
          45% { transform: translateX(-70px) translateY(0px); }
          60% { transform: translateX(-35px) translateY(-5px); }
          75% { transform: translateX(0px) translateY(0px); opacity: 1; }
          82% { opacity: 0; }
          100% { opacity: 0; }
        }
        @keyframes walkRight {
          0% { transform: translateX(140px); opacity: 0; }
          15% { opacity: 1; }
          30% { transform: translateX(105px) translateY(-5px); }
          45% { transform: translateX(70px) translateY(0px); }
          60% { transform: translateX(35px) translateY(-5px); }
          75% { transform: translateX(0px) translateY(0px); opacity: 1; }
          82% { opacity: 0; }
          100% { opacity: 0; }
        }
        @keyframes sitAppear {
          0%, 72% { opacity: 0; transform: translateY(-6px) scale(0.95); }
          84% { opacity: 1; transform: translateY(0px) scale(1); }
          100% { opacity: 1; transform: translateY(0px) scale(1); }
        }
        @keyframes sunBurst {
          0%, 65% { opacity: 0.15; transform: scale(0.7); }
          85% { opacity: 0.95; transform: scale(1.15); }
          100% { opacity: 0.85; transform: scale(1.05); }
        }
        @keyframes logoRise {
          0%, 75% { opacity: 0; transform: translateY(16px) scale(0.94); }
          92% { opacity: 1; transform: translateY(0px) scale(1); }
          100% { opacity: 1; transform: translateY(0px) scale(1); }
        }
        .anim-walk-left { animation: walkLeft 3.4s ease-out forwards; }
        .anim-walk-right { animation: walkRight 3.4s ease-out forwards; }
        .anim-sit { animation: sitAppear 3.4s ease-out forwards; }
        .anim-sun { animation: sunBurst 3.4s ease-out forwards; }
        .anim-logo { animation: logoRise 3.4s ease-out forwards; }
      `}</style>

      {/* Background Forest & Golden Light */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#042410] via-[#083819] to-[#021208]" />
      <div className="anim-sun absolute top-[28%] h-72 w-72 rounded-full bg-amber-300/35 blur-3xl pointer-events-none" />

      {/* Full Screen Interactive Scene */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col items-center justify-center px-4">
        <svg viewBox="0 0 400 440" className="w-full max-w-[380px] overflow-visible drop-shadow-2xl">
          <defs>
            <radialGradient id="sunGlowGrad" cx="50%" cy="55%" r="45%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#84cc16" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#052e16" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hillGrad" cx="50%" cy="20%" r="80%">
              <stop offset="0%" stopColor="#65a30d" />
              <stop offset="55%" stopColor="#15803d" />
              <stop offset="100%" stopColor="#052e16" />
            </radialGradient>
          </defs>

          {/* Golden Sunrise Behind Tree */}
          <circle cx="200" cy="215" r="145" fill="url(#sunGlowGrad)" className="anim-sun" />

          {/* Lush Green Tree Canopy */}
          <g>
            <ellipse cx="200" cy="120" rx="135" ry="62" fill="#166534" />
            <ellipse cx="135" cy="140" rx="85" ry="48" fill="#15803d" />
            <ellipse cx="265" cy="140" rx="85" ry="48" fill="#15803d" />
            <ellipse cx="200" cy="105" rx="105" ry="52" fill="#4d7c0f" />
            <ellipse cx="165" cy="118" rx="70" ry="38" fill="#65a30d" />
            <ellipse cx="235" cy="118" rx="70" ry="38" fill="#84cc16" opacity="0.85" />
          </g>

          {/* Tree Trunk & Branches */}
          <path
            d="M190 255 Q192 200 186 155 L145 125 M194 170 L200 120 M210 255 Q208 200 214 155 L255 125"
            stroke="#27170c"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M188 258 Q194 210 192 165 L208 165 Q206 210 212 258 Z" fill="#1c1008" />

          {/* Green Grass Hill */}
          <path d="M40 285 Q200 220 360 285 Q290 315 200 315 Q110 315 40 285 Z" fill="url(#hillGrad)" />

          {/* Walking Person Left (Walks in and fades as seated silhouette appears) */}
          <g className="anim-walk-left">
            <circle cx="158" cy="212" r="8.5" fill="#090d0a" />
            <path d="M158 222 L158 246 L149 266 M158 246 L167 266 M158 228 L168 240 M158 228 L149 240" stroke="#090d0a" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>

          {/* Walking Person Right */}
          <g className="anim-walk-right">
            <circle cx="242" cy="212" r="8.5" fill="#090d0a" />
            <path d="M242 222 L242 246 L233 266 M242 246 L251 266 M242 228 L232 240 M242 228 L251 240" stroke="#090d0a" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>

          {/* Seated Couple Under the Tree (Appears right when walkers arrive!) */}
          <g className="anim-sit">
            {/* Left Seated Silhouette */}
            <circle cx="164" cy="222" r="8.5" fill="#090d0a" />
            <path d="M164 232 Q160 246 164 256 L142 263 M162 238 L150 250 L160 256" stroke="#090d0a" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {/* Right Seated Silhouette */}
            <circle cx="232" cy="225" r="8" fill="#090d0a" />
            <path d="M232 234 Q236 247 232 256 L256 262 M234 240 L246 251 L236 256" stroke="#090d0a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>

          {/* Thanal Branding & Leaf Swoosh */}
          <g className="anim-logo">
            <path d="M115 265 Q65 315 135 352" stroke="#84cc16" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <path d="M300 265 Q318 245 332 252 Q322 270 300 265 Z" fill="#84cc16" />
            <path d="M296 266 Q298 242 312 240 Q312 258 296 266 Z" fill="#a3e635" />
            <text x="200" y="330" textAnchor="middle" fill="#ffffff" fontSize="58" fontWeight="900" letterSpacing="1">
              തണൽ
            </text>
            <text x="200" y="362" textAnchor="middle" fill="#bef264" fontSize="22" fontWeight="800" letterSpacing="7">
              THANAL
            </text>
            <text x="200" y="390" textAnchor="middle" fill="#f8fafc" fontSize="17" fontWeight="600" letterSpacing="0.5">
              Together Always...
            </text>
          </g>
        </svg>
      </div>

      {/* Bottom Loading Indicator */}
      <div className="absolute bottom-8 z-10 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-amber-300 animate-bounce [animation-delay:-0.3s]" />
        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.15s]" />
        <span className="h-2 w-2 rounded-full bg-lime-300 animate-bounce" />
      </div>
    </div>
  );
  if (!authReady || (session && loading && !profile && !profileTimeout)) return <Spinner label="Loading…" />;
  if (!session) return <Auth onSignedIn={() => supabase.auth.getSession().then(({ data }) => setSession(data.session))} />;
  if (!profile) return <ProfileSetup userId={session.user.id} email={session.user.email ?? ""} existing={null} onDone={refreshProfile} />;

  const ext = profile as ExtendedProfile;
  const isMan = ext.gender === 'man';

  return (
    <div className="mx-auto flex h-dvh max-w-lg flex-col thanal-animated-bg">
      {incomingMsg && (
        <div
          onClick={async () => {
            const msg = incomingMsg;
            setIncomingMsg(null);
            const { data: sp } = await supabase.from('profiles').select('*').eq('id', msg.senderId).maybeSingle();
            if (sp) handleDirectChat(sp as ExtendedProfile);
          }}
          className="fixed top-3 left-1/2 z-50 flex w-[92%] max-w-md -translate-x-1/2 cursor-pointer items-center justify-between rounded-2xl bg-slate-900/95 px-4 py-3 text-white shadow-xl ring-1 ring-emerald-400/50"
        >
          <div className="min-w-0 flex-1 pr-2">
            <p className="text-xs font-extrabold text-emerald-400">💬 {incomingMsg.senderName}</p>
            <p className="truncate text-xs text-slate-200">{incomingMsg.text}</p>
          </div>
          <span className="rounded-full bg-emerald-500 px-2.5 py-1 text-[10px] font-bold text-white">Reply</span>
        </div>
      )}
      {incomingCall && !joinedCall && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-slate-900/95 p-8 text-white">
          <div className="mt-16 text-center"><span className="rounded-full bg-emerald-500/20 px-4 py-1 text-xs font-bold text-emerald-300">Incoming {incomingCall.call_type} call...</span><h2 className="mt-6 text-3xl font-black">{incomingCall.caller_name}</h2></div>
          <div className="mb-12 flex gap-8">
            <button onClick={() => { supabase.from('call_sessions').update({ status: 'rejected' }).eq('id', incomingCall.id); setIncomingCall(null); }} className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600"><PhoneOff className="h-7 w-7" /></button>
            <button onClick={async () => { const c = incomingCall; setJoinedCall(c); setIncomingCall(null); await supabase.from('call_sessions').update({ status: 'accepted' }).eq('id', c.id); }} className="flex h-16 w-16 animate-bounce items-center justify-center rounded-full bg-emerald-500"><PhoneIncoming className="h-7 w-7" /></button>
          </div>
        </div>
      )}
      {joinedCall && (
        <LiveCallRoom
          roomId={joinedCall.room_id}
          userId={ext.id}
          userName={ext.name}
          callType={joinedCall.call_type}
          isCaller={false}
          onLeave={() => {
            supabase.from('call_sessions').update({ status: 'ended' }).eq('id', joinedCall.id);
            setJoinedCall(null);
            refreshProfile();
          }}
        />
      )}
      {activeChat ? <Chat me={ext} match={activeChat} onBack={() => { setActiveChat(null); refreshProfile(); }} onOpenWallet={() => setShowWallet(true)} onProfileUpdated={refreshProfile} /> : (
        <>
          <header className="flex items-center justify-between border-b border-emerald-100 thanal-animated-bg px-4 py-2.5">
            <button type="button" onClick={() => setTab('profile')} className="flex items-center gap-2.5 text-left">
              <div className="h-9 w-9 overflow-hidden rounded-full ring-2 ring-emerald-300 bg-emerald-100 shadow-sm">
                <ProfileAvatar name={ext.name} photoUrl={ext.photo_url} className="h-full w-full object-cover" />
              </div>
              <div className="leading-tight">
                <p className="text-xs font-extrabold text-slate-900 truncate max-w-[120px]">{ext.name}</p>
                <p className="text-[10px] font-semibold text-emerald-500">തണൽ</p>
              </div>
            </button>
            <div></div>
          </header>
          <main className="flex-1 overflow-y-auto no-scrollbar">
            <div className={tab === 'home' ? 'block' : 'hidden'}><HomeConnect me={ext} onProfileUpdated={refreshProfile} onOpenWallet={() => setShowWallet(true)} onStartDirectChat={handleDirectChat} /></div>
            {tab === 'discover' && <Discover me={profile} />}
            {tab === 'matches' && <Matches me={profile} onOpenChat={setActiveChat} onFindMate={() => setTab("discover")} onInvite={handleShareApp} />}
            {tab === 'clubs' && <ClubsAndGames me={profile} onJoinRandom={() => setTab('home')} onProfileUpdated={refreshProfile} />}
            {tab === 'recents' && <Recents me={profile} onlineIds={onlineUsers} onRandomConnect={() => setTab('home')} onOpenChat={setActiveChat} />}
            {tab === 'profile' && <ProfileSetup userId={session.user.id} email={session.user.email ?? ''} existing={profile} onOpenWallet={() => setShowWallet(true)} onDone={(s) => { refreshProfile(s); setTab('home'); }} />}
            {tab === 'profile' && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
const pin = window.prompt('Admin Passcode നൽകുക:');
                    if (pin === 'thanal2026') setShowAdmin(true);
                  }}
                  className="text-xs text-slate-400 underline hover:text-slate-600"
                >
                  Admin Panel
                </button>
              </div>
            )}
          </main>
          <nav className="safe-bottom flex border-t thanal-animated-bg">
            {([{ id: 'home', label: 'Home', icon: Home }, { id: 'discover', label: 'Discover', icon: Flame }, { id: 'matches', label: 'Connect', icon: Heart }, { id: 'clubs', label: 'Clubs', icon: Radio }, { id: 'recents', label: 'Recents', icon: Clock }, { id: 'profile', label: 'Me', icon: User }] as const).map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setTab(id)} className={`flex flex-1 flex-col items-center py-2.5 text-[11px] font-extrabold ${tab === id ? 'text-emerald-600' : 'text-slate-400'}`}><Icon className="h-5 w-5" />{label}</button>
            ))}
          </nav>
        </>
      )}
      {showWallet && <WalletModal me={ext} onClose={() => setShowWallet(false)} onUpdated={refreshProfile} />}
      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
    </div>
  );
}
