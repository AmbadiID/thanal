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
  const [showSplash, setShowSplash] = useState(true);
  useEffect(() => { const t = setTimeout(() => setShowSplash(false), 2400); return () => clearTimeout(t); }, []);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [tab, setTab] = useState<Tab>('home');
  const [activeChat, setActiveChat] = useState<MatchWithProfile | null>(null);
  const [showWallet, setShowWallet] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null);
  const [joinedCall, setJoinedCall] = useState<IncomingCall | null>(null);
  const { profile, loading, setProfile } = useProfile(session?.user?.id);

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

  const refreshProfile = useCallback(() => {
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
    if (!profile?.id) return;
    const ch = supabase.channel(`calls-${profile.id}`).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'call_sessions', filter: `receiver_id=eq.${profile.id}` },
      (p) => { const r = p.new as IncomingCall & { status: string }; if (r.status === 'ringing') setIncomingCall(r); }).subscribe();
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

  function handleShareApp() {
    const code = (profile as ExtendedProfile | null)?.referral_code || '';
    const url = code ? `${window.location.origin}/?ref=${code}` : window.location.origin;
    const text = `🌿 Thanal App! എന്റെ ലിങ്ക് വഴി ജോയിൻ ചെയ്താൽ 25 Free Coins ലഭിക്കും (Code: ${code}):\n👉 ${url}`;
    if (navigator.share) navigator.share({ title: 'Thanal', text, url }).catch(() => {});
    else window.open(`https://wa.me{encodeURIComponent(text)}`, '_blank');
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
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#031c0c] via-[#062b14] to-[#021007] text-white overflow-hidden">
      <style>{`
        @keyframes introReveal {
          0% { opacity: 0; transform: scale(0.84) translateY(22px); }
          100% { opacity: 1; transform: scale(1) translateY(0px); }
        }
        @keyframes gentleFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-6px) scale(1.025); }
        }
        @keyframes sunGlow {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.9; transform: scale(1.18); }
        }
        .animate-intro-reveal {
          animation: introReveal 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards,
                     gentleFloat 3s ease-in-out 0.9s infinite;
        }
        .animate-sun-glow {
          animation: sunGlow 2.8s ease-in-out infinite;
        }
      `}</style>
      <div className="absolute h-80 w-80 rounded-full bg-amber-400/20 blur-3xl animate-sun-glow pointer-events-none" />
      <div className="absolute h-64 w-64 rounded-full bg-emerald-400/20 blur-2xl animate-pulse pointer-events-none" />
      <div className="relative z-10 flex flex-col items-center justify-center px-6">
        <div className="animate-intro-reveal relative w-64 sm:w-72 aspect-[3/4] rounded-[2rem] overflow-hidden shadow-[0_20px_60px_rgba(16,185,129,0.45)] ring-2 ring-emerald-400/35 bg-[#04210e]">
          <img
            src="/thanal-intro.png"
            alt="Thanal - Together Always..."
            className="w-[110%] max-w-none h-full object-cover object-left"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-transparent pointer-events-none" />
        </div>
        <p className="mt-6 text-xs font-semibold tracking-widest uppercase text-emerald-200/90 animate-pulse">
          Where Malayali hearts connect...
        </p>
      </div>
      <div className="absolute bottom-10 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-amber-300 animate-bounce [animation-delay:-0.3s]" />
        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.15s]" />
        <span className="h-2 w-2 rounded-full bg-lime-300 animate-bounce" />
      </div>
    </div>
  );
  if (!authReady || loading) return <Spinner label="Loading…" />;
  if (!session) return <Auth onSignedIn={() => supabase.auth.getSession().then(({ data }) => setSession(data.session))} />;
  if (!profile) return <ProfileSetup userId={session.user.id} email={session.user.email ?? ''} existing={null} onDone={refreshProfile} />;

  const ext = profile as ExtendedProfile;
  const isMan = ext.gender === 'man';

  return (
    <div className="mx-auto flex h-dvh max-w-lg flex-col bg-white">
      {incomingCall && !joinedCall && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-slate-900/95 p-8 text-white">
          <div className="mt-16 text-center"><span className="rounded-full bg-emerald-500/20 px-4 py-1 text-xs font-bold text-emerald-300">Incoming {incomingCall.call_type} call...</span><h2 className="mt-6 text-3xl font-black">{incomingCall.caller_name}</h2></div>
          <div className="mb-12 flex gap-8">
            <button onClick={() => { supabase.from('call_sessions').update({ status: 'rejected' }).eq('id', incomingCall.id); setIncomingCall(null); }} className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600"><PhoneOff className="h-7 w-7" /></button>
            <button onClick={() => { supabase.from('call_sessions').update({ status: 'accepted' }).eq('id', incomingCall.id); setJoinedCall(incomingCall); setIncomingCall(null); }} className="flex h-16 w-16 animate-bounce items-center justify-center rounded-full bg-emerald-500"><PhoneIncoming className="h-7 w-7" /></button>
          </div>
        </div>
      )}
      {joinedCall && (
        <LiveCallRoom
          roomId={joinedCall.room_id}
          userId={ext.id}
          userName={ext.name}
          callType={joinedCall.call_type}
          onLeave={() => {
            supabase.from('call_sessions').update({ status: 'ended' }).eq('id', joinedCall.id);
            setJoinedCall(null);
            refreshProfile();
          }}
        />
      )}
      {activeChat ? <Chat me={ext} match={activeChat} onBack={() => { setActiveChat(null); refreshProfile(); }} onOpenWallet={() => setShowWallet(true)} onProfileUpdated={refreshProfile} /> : (
        <>
          <header className="flex items-center justify-between border-b border-rose-100 bg-white px-4 py-2.5">
            <div></div>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowWallet(true)} className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold ${isMan ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                {isMan ? <><Coins className="h-4 w-4 text-amber-500" /><span>{ext.coins ?? 0} +</span></> : <><IndianRupee className="h-3.5 w-3.5" /><span>{(ext.earnings ?? 0).toFixed(2)}</span></>}
              </button>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto no-scrollbar">
            {tab === 'home' && <HomeConnect me={ext} onProfileUpdated={refreshProfile} onOpenWallet={() => setShowWallet(true)} onStartDirectChat={handleDirectChat} />}
            {tab === 'discover' && <Discover me={profile} />}
            {tab === 'matches' && <Matches me={profile} onOpenChat={setActiveChat} />}
            {tab === 'clubs' && <ClubsAndGames me={profile} onJoinRandom={() => setTab('home')} onProfileUpdated={refreshProfile} />}
            {tab === 'recents' && <Recents me={profile} onlineIds={onlineUsers} onRandomConnect={() => setTab('home')} onOpenChat={setActiveChat} />}
            {tab === 'profile' && <ProfileSetup userId={session.user.id} email={session.user.email ?? ''} existing={profile} onOpenWallet={() => setShowWallet(true)} onDone={() => { refreshProfile(); setTab('home'); }} />}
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
          <nav className="safe-bottom flex border-t bg-white">
            {([{ id: 'home', label: 'Home', icon: Home }, { id: 'discover', label: 'Discover', icon: Flame }, { id: 'matches', label: 'Connect', icon: Heart }, { id: 'clubs', label: 'Clubs', icon: Radio }, { id: 'recents', label: 'Recents', icon: Clock }, { id: 'profile', label: 'Profile', icon: User }] as const).map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setTab(id)} className={`flex flex-1 flex-col items-center py-2.5 text-[11px] font-extrabold ${tab === id ? 'text-rose-600' : 'text-slate-400'}`}><Icon className="h-5 w-5" />{label}</button>
            ))}
          </nav>
        </>
      )}
      {showWallet && <WalletModal me={ext} onClose={() => setShowWallet(false)} onUpdated={refreshProfile} />}
      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
    </div>
  );
}
