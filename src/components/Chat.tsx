import { ProfileAvatar } from "./ScenicAvatar";
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Send, Gift, Phone, Video, Coins, ShieldAlert, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Message, Profile } from '@/lib/supabase';
import type { MatchWithProfile } from '@/components/Matches';
import { Avatar } from '@/components/ui';
import LiveCallRoom from '@/components/LiveCallRoom';

type ExtendedProfile = Profile & { coins?: number; earnings?: number };
const GIFTS = [
  { id: 'rose', name: '🌹 Rose', coins: 20, rupees: 10 },
  { id: 'chocolate', name: '🍫 Chocolate', coins: 50, rupees: 25 },
  { id: 'teddy', name: '🧸 Teddy', coins: 100, rupees: 50 },
  { id: 'diamond', name: '💎 Diamond', coins: 500, rupees: 250 },
];
const REASONS = ['മോശമായി സംസാരിച്ചു', 'ശല്യപ്പെടുത്തുന്നു', 'വ്യാജ പ്രൊഫൈൽ', 'പണം ആവശ്യപ്പെട്ടു'];

export default function Chat({
  me, match, onBack, onOpenWallet, onProfileUpdated,
}: {
  me: ExtendedProfile; match: MatchWithProfile; onBack: () => void; onOpenWallet?: () => void; onProfileUpdated?: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [showGifts, setShowGifts] = useState(false);
  const [showBlock, setShowBlock] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [callState, setCallState] = useState<{ type: 'voice' | 'video'; roomId: string; sessionId?: string } | null>(null);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const isMan = me.gender === 'man';
  const myCoins = me.coins ?? 0;

  const roomMatchId = match.id.startsWith('direct-')
    ? `direct-${[me.id, match.profile.id].sort().join('-')}`
    : match.id;

  useEffect(() => {
    supabase.from('messages').select('*').eq('match_id', roomMatchId).order('created_at', { ascending: true })
      .then(({ data }) => { if (data) setMessages(data as Message[]); });

    const ch = supabase.channel(`chat-${roomMatchId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `match_id=eq.${roomMatchId}` },
        (p) => setMessages((prev) => prev.some((m) => m.id === (p.new as Message).id) ? prev : [...prev, p.new as Message]))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [roomMatchId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length]);

  useEffect(() => {
    if (!callState) return;
    const timer = setInterval(() => {
      if (isMan) {
        supabase.rpc('deduct_call_coins', { caller_uuid: me.id, receiver_uuid: match.profile.id, call_type: callState.type })
          .then(({ data }) => {
            onProfileUpdated?.();
            if (!(data as { success: boolean } | null)?.success) {
              endCall();
              setAlertMsg('കോയിനുകൾ തീർന്നതിനാൽ കോൾ അവസാനിപ്പിച്ചു.');
              onOpenWallet?.();
            }
          });
      }
    }, 60000);
    return () => clearInterval(timer);
  }, [callState, isMan, me.id, match.profile.id]);

  async function startCall(type: 'voice' | 'video') {
    setAlertMsg(null);
    if (isMan) {
      const { data, error } = await supabase.rpc('deduct_call_coins', { caller_uuid: me.id, receiver_uuid: match.profile.id, call_type: type });
      const res = data as { success: boolean; required_coins?: number } | null;
      if (error || !res?.success) {
        setAlertMsg(`കോൾ ചെയ്യാൻ കുറഞ്ഞത് ${res?.required_coins ?? 15} Coins ആവശ്യമാണ്.`);
        onOpenWallet?.();
        return;
      }
      onProfileUpdated?.();
    }
    const roomId = `thanal_${roomMatchId}_${Date.now()}`;
    const { data: session } = await supabase.from('call_sessions')
      .insert({ caller_id: me.id, caller_name: me.name, receiver_id: match.profile.id, call_type: type, room_id: roomId })
      .select().maybeSingle();
    setCallState({ type, roomId, sessionId: session?.id });
  }

  async function endCall() {
    if (callState?.sessionId) {
      await supabase.from('call_sessions').update({ status: 'ended' }).eq('id', callState.sessionId);
    }
    setCallState(null);
  }

  async function handleBlock() {
    await supabase.rpc('block_and_report_user', { blocker_uuid: me.id, blocked_uuid: match.profile.id, match_uuid: match.id, report_reason: reason });
    setShowBlock(false);
    onBack();
  }

  async function sendGift(g: { name: string; coins: number; rupees: number }) {
    if (isMan && myCoins < g.coins) { setAlertMsg(`${g.name} അയക്കാൻ ${g.coins} Coins ആവശ്യമാണ്.`); onOpenWallet?.(); return; }
    setSending(true);
    if (isMan) {
      const { data } = await supabase.rpc('send_gift_transaction', { sender_uuid: me.id, receiver_uuid: match.profile.id, gift_title: g.name, coin_cost: g.coins, rupee_value: g.rupees });
      if (!data) { setSending(false); onOpenWallet?.(); return; }
      onProfileUpdated?.();
    }
    await supabase.from('messages').insert({ match_id: roomMatchId, sender_id: me.id, body: `🎁 Sent a ${g.name} (${g.coins} Coins)` });
    setShowGifts(false);
    setSending(false);
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setAlertMsg(null);
    if (isMan) {
      const { data: ok } = await supabase.rpc('deduct_chat_coins', { user_uuid: me.id, cost: 1 });
      if (!ok) { setAlertMsg('മെസ്സേജ് അയക്കാൻ കോയിനുകൾ തീർന്നിരിക്കുന്നു.'); setSending(false); onOpenWallet?.(); return; }
      onProfileUpdated?.();
    }
    const { data, error } = await supabase.from('messages').insert({ match_id: roomMatchId, sender_id: me.id, body }).select().maybeSingle();
    if (error) {
      setAlertMsg(`Error: ${error.message}`);
    } else if (data) {
      setMessages((prev) => prev.some((m) => m.id === (data as Message).id) ? prev : [...prev, data as Message]);
      setDraft('');
    }
    setSending(false);
  }

  return (
    <div className="relative flex h-full flex-col bg-gradient-to-b from-rose-50 to-orange-50">
      {callState && (
        <LiveCallRoom roomId={callState.roomId} userId={me.id} userName={me.name} callType={callState.type} onLeave={endCall} />
      )}
      {showBlock && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-5">
            <div className="flex justify-between border-b pb-2 font-extrabold text-red-600"><span>Block & Report</span><button onClick={() => setShowBlock(false)}><X className="h-5 w-5" /></button></div>
            <div className="mt-3 space-y-2">{REASONS.map((r) => (<label key={r} className="flex items-center gap-2 text-xs"><input type="radio" checked={reason === r} onChange={() => setReason(r)} />{r}</label>))}</div>
            <button onClick={handleBlock} className="mt-4 w-full rounded-xl bg-red-600 py-2.5 text-xs font-bold text-white">Block User</button>
          </div>
        </div>
      )}
      <header className="flex items-center justify-between border-b border-rose-100 bg-white px-3 py-3">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1.5 text-slate-500"><ArrowLeft className="h-5 w-5" /></button>
          <Avatar src={match.profile.photo_url} name={match.profile.name} size="sm" />
          <div><p className="text-sm font-bold">{match.profile.name}</p><p className="text-[10px] text-slate-500">{match.profile.district}</p></div>
        </div>
        <div className="flex items-center gap-1">
          {isMan && <button onClick={onOpenWallet} className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-xs font-extrabold text-amber-800"><Coins className="h-3 w-3" />{myCoins}</button>}
          <button onClick={() => startCall('voice')} className="rounded-full bg-rose-50 p-2 text-rose-600"><Phone className="h-4 w-4" /></button>
          <button onClick={() => startCall('video')} className="rounded-full bg-rose-50 p-2 text-rose-600"><Video className="h-4 w-4" /></button>
          <button onClick={() => setShowBlock(true)} className="rounded-full bg-red-50 p-2 text-red-600"><ShieldAlert className="h-4 w-4" /></button>
        </div>
      </header>
      {alertMsg && <div className="flex justify-between bg-amber-100 px-4 py-2 text-xs font-bold text-amber-900"><span>{alertMsg}</span><button onClick={onOpenWallet} className="underline">Buy Coins</button></div>}
      <div className="flex-1 space-y-2 overflow-y-auto px-4 py-4">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.sender_id === me.id ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[78%] rounded-2xl px-4 py-2 text-sm ${m.sender_id === me.id ? 'bg-rose-500 text-white' : 'bg-white text-slate-800 ring-1 ring-rose-100'}`}>{m.body}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      {showGifts && (
        <div className="grid grid-cols-4 gap-2 border-t bg-white p-3">
          {GIFTS.map((g) => (<button key={g.id} onClick={() => sendGift(g)} className="rounded-xl border p-2 text-center text-xs font-bold">{g.name}<br /><span className="text-amber-600">{g.coins}c</span></button>))}
        </div>
      )}
      <form onSubmit={send} className="safe-bottom flex items-center gap-2 border-t bg-white px-3 pt-2">
        <button type="button" onClick={() => setShowGifts(!showGifts)} className="rounded-full bg-amber-100 p-2.5 text-amber-600"><Gift className="h-5 w-5" /></button>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={isMan ? 'Message (1 Coin)…' : 'Message (Free)…'} className="flex-1 rounded-full bg-rose-50 px-4 py-2.5 text-sm outline-none" />
<button type="submit" disabled={!draft.trim() || sending} className="rounded-full bg-rose-500 p-2.5 text-white"><Send className="h-4 w-4" /></button>
      </form>
    </div>
  );
}
