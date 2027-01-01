import { ProfileAvatar } from "./ScenicAvatar";
import { useEffect, useState } from 'react';
import { MessageCircle, Sparkles, Compass, Coins, Leaf, Send, Gift, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Match, Profile } from '@/lib/supabase';

export interface MatchWithProfile extends Match {
  profile: Pick<Profile, 'id' | 'name' | 'age' | 'district' | 'bio' | 'interests' | 'photo_url'>;
}
type MatchRow = Match & { other: Match['user_a'] | Match['user_b'] };

export default function Matches({
  me, onOpenChat, onFindMate, onInvite,
}: {
  me: Profile;
  onOpenChat: (match: MatchWithProfile) => void;
  onFindMate?: () => void;
  onInvite?: () => void;
}) {
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [profiles, setProfiles] = useState<Map<string, MatchWithProfile['profile']>>(new Map());
  const [loading, setLoading] = useState(true);
  const [subTab, setSubTab] = useState<'chats' | 'live'>('chats');
  const [filter, setFilter] = useState<'all' | 'reply' | 'sent'>('all');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase.from('matches').select('*').or(`user_a.eq.${me.id},user_b.eq.${me.id}`).order('created_at', { ascending: false });
      if (cancelled) return;
      if (error || !data) { setMatches([]); setLoading(false); return; }
      const rows = data as MatchRow[];
      setMatches(rows);
      const otherIds = rows.map((m) => (m.user_a === me.id ? m.user_b : m.user_a));
      if (otherIds.length > 0) {
        const { data: profs } = await supabase.from('profiles').select('id, name, age, district, bio, interests, photo_url').in('id', otherIds);
        if (cancelled) return;
        setProfiles(new Map(((profs ?? []) as MatchWithProfile['profile'][]).map((p) => [p.id, p])));
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [me.id]);

  const coins = Number((me as any)?.coins ?? 0);
  const isWoman = me.gender === 'woman';
  if (loading) return <div className="flex h-full items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" /></div>;

  return (
    <div className="flex h-full flex-col overflow-y-auto pb-6">
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div className="flex items-center gap-2.5">
          {me.photo_url ? <ProfileAvatar name={me.name} photoUrl={me.photo_url}  alt={me.name} className="h-9 w-9 rounded-full object-cover ring-2 ring-emerald-400"  /> : <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-sm font-black text-white">{me.name?.charAt(0) || 'T'}</div>}
          <div className="flex items-center gap-1 rounded-full bg-amber-100/95 px-3 py-1 text-xs font-extrabold text-amber-800"><Coins className="h-3.5 w-3.5 text-amber-600" /><span>{coins}</span></div>
        </div>
        <button type="button" onClick={() => onFindMate?.()} className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-white/90 px-4 py-1.5 text-xs font-extrabold text-emerald-800 shadow-xs active:scale-95"><Compass className="h-4 w-4 text-emerald-600" /><span>Find Mate</span></button>
      </div>

      <div className="px-5 pt-1">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black tracking-tight text-slate-900">Thanal Chats</h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800"><ShieldCheck className="h-3 w-3 text-emerald-600" /> 100% Verified</span>
        </div>
        <div className="mt-2.5 flex gap-6 border-b border-slate-200/80 text-sm font-bold">
          <button type="button" onClick={() => setSubTab('chats')} className={`pb-2 ${subTab === 'chats' ? 'border-b-2 border-emerald-600 text-emerald-700' : 'text-slate-400'}`}>Conversations</button>
          <button type="button" onClick={() => setSubTab('live')} className={`pb-2 ${subTab === 'live' ? 'border-b-2 border-emerald-600 text-emerald-700' : 'text-slate-400'}`}>Live Now</button>
        </div>
        <div className="mt-3 flex gap-2">
          {([{ id: 'all', label: 'All' }, { id: 'reply', label: 'Reply Needed' }, { id: 'sent', label: 'Sent' }] as const).map((f) => (
            <button key={f.id} type="button" onClick={() => setFilter(f.id)} className={`rounded-full px-3.5 py-1 text-xs font-bold ${filter === f.id ? 'bg-emerald-600 text-white' : 'bg-white/80 text-slate-600 border border-slate-200/70'}`}>{f.label}</button>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 p-3 text-white shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20"><Gift className="h-5 w-5 text-amber-100" /></div>
            <div><p className="text-xs font-extrabold">Invite Friends & Get 25 Free Coins!</p><p className="text-[10px] text-amber-100">{'\u0d38\u0d41\u0d39\u0d43\u0d24\u0d4d\u0d24\u0d41\u0d15\u0d4d\u0d15\u0d33\u0d46 \u0d15\u0d4d\u0d37\u0d23\u0d3f\u0d15\u0d4d\u0d15\u0d42, \u0d38\u0d57\u0d1c\u0d28\u0d4d\u0d2f \u0d15\u0d4b\u0d2f\u0d3f\u0d28\u0d41\u0d15\u0d7e \u0d28\u0d47\u0d1f\u0d42!'}</p></div>
          </div>
          <button type="button" onClick={() => onInvite?.()} className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-xs font-black text-rose-600 active:scale-95">Invite</button>
        </div>
      </div>

      {matches.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-6 text-center">
          <div className="relative mb-4 flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-100 via-teal-50 to-amber-100 shadow-inner">
            <Leaf className="h-14 w-14 text-emerald-600 animate-pulse" />
            <span className="absolute -top-1 right-2 flex h-8 w-8 items-center justify-center rounded-2xl bg-rose-500 text-white shadow-md"><MessageCircle className="h-4 w-4" /></span>
            <span className="absolute bottom-1 left-2 flex h-7 w-7 items-center justify-center rounded-2xl bg-amber-400 text-slate-900 shadow-md"><Sparkles className="h-3.5 w-3.5" /></span>
          </div>
          <p className="text-base font-extrabold text-slate-800">{'\u0d06\u0d26\u0d4d\u0d2f \u0d38\u0d28\u0d4d\u0d26\u0d47\u0d36\u0d02 \u0d05\u0d2f\u0d15\u0d4d\u0d15\u0d42!'}</p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">Start a warm conversation under the Thanal shade and connect with verified friends!</p>
          <button type="button" onClick={() => onFindMate?.()} className="mt-5 flex w-full max-w-xs items-center justify-center gap-2 rounded-2xl border-2 border-emerald-600 bg-white/95 py-3 text-sm font-black text-emerald-700 shadow-sm hover:bg-emerald-600 hover:text-white active:scale-95"><Send className="h-4 w-4" /><span>Find Mate Now</span></button>
          <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-slate-700">
            {isWoman ? <span className="text-emerald-700">Chat is 100% Free for Women!</span> : <><span>1 Message = 1</span><Coins className="h-3.5 w-3.5 text-amber-500" /><span className="text-slate-400">|</span><span className="text-emerald-700">Voice Call = 15 Coins</span></>}
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3 px-5">
          {matches.map((m) => {
            const p = profiles.get(m.user_a === me.id ? m.user_b : m.user_a);
            if (!p) return null;
            return (
              <button key={m.id} type="button" onClick={() => onOpenChat({ ...m, profile: p })} className="flex w-full items-center gap-3.5 rounded-2xl bg-white/90 p-3.5 text-left shadow-sm ring-1 ring-emerald-100 active:scale-[0.98]">
                {p.photo_url ? <ProfileAvatar name={p.name} photoUrl={p.photo_url}  alt={p.name} className="h-12 w-12 rounded-full object-cover ring-2 ring-emerald-200"  /> : <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-lg font-black text-emerald-700">{p.name.charAt(0)}</div>}
                <div className="min-w-0 flex-1"><p className="truncate font-extrabold text-slate-900">{p.name}, {p.age}</p><p className="truncate text-xs text-slate-500">{p.district}, Kerala</p></div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow"><MessageCircle className="h-4 w-4 fill-current" /></div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-full flex-col overflow-y-auto pb-6">
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div className="flex items-center gap-2.5">
          {me.photo_url ? <ProfileAvatar name={me.name} photoUrl={me.photo_url}  alt={me.name} className="h-9 w-9 rounded-full object-cover ring-2 ring-emerald-400"  /> : <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-sm font-black text-white">{me.name?.charAt(0) || 'T'}</div>}
          <div className="flex items-center gap-1 rounded-full bg-amber-100/95 px-3 py-1 text-xs font-extrabold text-amber-800"><Coins className="h-3.5 w-3.5 text-amber-600" /><span>{coins}</span></div>
        </div>
        <button type="button" onClick={() => onFindMate?.()} className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-white/90 px-4 py-1.5 text-xs font-extrabold text-emerald-800 shadow-xs active:scale-95"><Compass className="h-4 w-4 text-emerald-600" /><span>Find Mate</span></button>
      </div>

      <div className="px-5 pt-1">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black tracking-tight text-slate-900">Thanal Chats</h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800"><ShieldCheck className="h-3 w-3 text-emerald-600" /> 100% Verified</span>
        </div>
        <div className="mt-2.5 flex gap-6 border-b border-slate-200/80 text-sm font-bold">
          <button type="button" onClick={() => setSubTab('chats')} className={`pb-2 ${subTab === 'chats' ? 'border-b-2 border-emerald-600 text-emerald-700' : 'text-slate-400'}`}>Conversations</button>
          <button type="button" onClick={() => setSubTab('live')} className={`pb-2 ${subTab === 'live' ? 'border-b-2 border-emerald-600 text-emerald-700' : 'text-slate-400'}`}>Live Now</button>
        </div>
        <div className="mt-3 flex gap-2">
          {([{ id: 'all', label: 'All' }, { id: 'reply', label: 'Reply Needed' }, { id: 'sent', label: 'Sent' }] as const).map((f) => (
            <button key={f.id} type="button" onClick={() => setFilter(f.id)} className={`rounded-full px-3.5 py-1 text-xs font-bold ${filter === f.id ? 'bg-emerald-600 text-white' : 'bg-white/80 text-slate-600 border border-slate-200/70'}`}>{f.label}</button>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 p-3 text-white shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20"><Gift className="h-5 w-5 text-amber-100" /></div>
            <div><p className="text-xs font-extrabold">Invite Friends & Get 25 Free Coins!</p><p className="text-[10px] text-amber-100">{'\u0d38\u0d41\u0d39\u0d43\u0d24\u0d4d\u0d24\u0d41\u0d15\u0d4d\u0d15\u0d33\u0d46 \u0d15\u0d4d\u0d37\u0d23\u0d3f\u0d15\u0d4d\u0d15\u0d42, \u0d38\u0d57\u0d1c\u0d28\u0d4d\u0d2f \u0d15\u0d4b\u0d2f\u0d3f\u0d28\u0d41\u0d15\u0d7e \u0d28\u0d47\u0d1f\u0d42!'}</p></div>
          </div>
          <button type="button" onClick={() => onInvite?.()} className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-xs font-black text-rose-600 active:scale-95">Invite</button>
        </div>
      </div>

      {matches.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-6 text-center">
          <div className="relative mb-4 flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-100 via-teal-50 to-amber-100 shadow-inner">
            <Leaf className="h-14 w-14 text-emerald-600 animate-pulse" />
            <span className="absolute -top-1 right-2 flex h-8 w-8 items-center justify-center rounded-2xl bg-rose-500 text-white shadow-md"><MessageCircle className="h-4 w-4" /></span>
            <span className="absolute bottom-1 left-2 flex h-7 w-7 items-center justify-center rounded-2xl bg-amber-400 text-slate-900 shadow-md"><Sparkles className="h-3.5 w-3.5" /></span>
          </div>
          <p className="text-base font-extrabold text-slate-800">{'\u0d06\u0d26\u0d4d\u0d2f \u0d38\u0d28\u0d4d\u0d26\u0d47\u0d36\u0d02 \u0d05\u0d2f\u0d15\u0d4d\u0d15\u0d42!'}</p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">Start a warm conversation under the Thanal shade and connect with verified friends!</p>
          <button type="button" onClick={() => onFindMate?.()} className="mt-5 flex w-full max-w-xs items-center justify-center gap-2 rounded-2xl border-2 border-emerald-600 bg-white/95 py-3 text-sm font-black text-emerald-700 shadow-sm hover:bg-emerald-600 hover:text-white active:scale-95"><Send className="h-4 w-4" /><span>Find Mate Now</span></button>
          <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-slate-700">
            {isWoman ? <span className="text-emerald-700">Chat is 100% Free for Women!</span> : <><span>1 Message = 1</span><Coins className="h-3.5 w-3.5 text-amber-500" /><span className="text-slate-400">|</span><span className="text-emerald-700">Voice Call = 15 Coins</span></>}
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3 px-5">
          {matches.map((m) => {
            const p = profiles.get(m.user_a === me.id ? m.user_b : m.user_a);
            if (!p) return null;
            return (
              <button key={m.id} type="button" onClick={() => onOpenChat({ ...m, profile: p })} className="flex w-full items-center gap-3.5 rounded-2xl bg-white/90 p-3.5 text-left shadow-sm ring-1 ring-emerald-100 active:scale-[0.98]">
                {p.photo_url ? <ProfileAvatar name={p.name} photoUrl={p.photo_url}  alt={p.name} className="h-12 w-12 rounded-full object-cover ring-2 ring-emerald-200"  /> : <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-lg font-black text-emerald-700">{p.name.charAt(0)}</div>}
                <div className="min-w-0 flex-1"><p className="truncate font-extrabold text-slate-900">{p.name}, {p.age}</p><p className="truncate text-xs text-slate-500">{p.district}, Kerala</p></div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow"><MessageCircle className="h-4 w-4 fill-current" /></div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
