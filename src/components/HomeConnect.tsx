import LiveCallRoom from "./LiveCallRoom";
import { ProfileAvatar } from "./ScenicAvatar";
import { useEffect, useState } from 'react';
import { Sparkles, Phone, Video, Shuffle, Crown, Users, Heart, Flame, CheckCircle2, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/supabase';
import { Avatar } from '@/components/ui';

type ExtendedProfile = Profile & {
  coins?: number;
  earnings?: number;
  last_daily_claim?: string | null;
  is_online?: boolean;
  is_celeb?: boolean;
};

export default function HomeConnect({
  me,
  onProfileUpdated,
  onOpenWallet,
  onStartDirectChat,
}: {
  me: ExtendedProfile;
  onProfileUpdated: () => void;
  onOpenWallet: () => void;
  onStartDirectChat: (targetUser: ExtendedProfile) => void;
}) {
  const [onlineUsers, setOnlineUsers] = useState<ExtendedProfile[]>(() => {
    try {
      const c = localStorage.getItem("thanal_cached_users");
      return c ? JSON.parse(c) : [];
    } catch { return []; }
  });
  const [claiming, setClaiming] = useState(false);
  const [claimMsg, setClaimMsg] = useState<string | null>(null);
  const [directCall, setDirectCall] = useState<{ roomId: string; sessionId?: string; target: ExtendedProfile } | null>(null);

  function startDirectVoiceCall(target: ExtendedProfile) {
    if (me.gender === 'man' && (me.coins ?? 0) < 2) {
      onOpenWallet();
      return;
    }
    const roomId = `call-${me.id}-${target.id}-${Date.now()}`;
    // Open call screen IMMEDIATELY (0ms delay - never hangs)
    setDirectCall({ roomId, target });
    // Send ringing notification in background
    supabase
      .from('call_sessions')
      .insert({
        caller_id: me.id,
        receiver_id: target.id,
        caller_name: me.name,
        call_type: 'voice',
        room_id: roomId,
        status: 'ringing',
      })
      .select('id')
      .maybeSingle()
      .then(({ data }) => {
        if (data?.id) {
          setDirectCall((prev) => (prev && prev.roomId === roomId ? { ...prev, sessionId: data.id } : prev));
        }
      });
  }
  const [timeLeft, setTimeLeft] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [inDirectRoom, setInDirectRoom] = useState(false);
  const [roomErr, setRoomErr] = useState<string | null>(null);
  async function enterPaidRoom(roomName: string, onSuccess?: () => void) {
    setRoomErr(null);
    const { data, error } = await supabase.rpc("charge_room_entry", { p_user_id: me.id, p_room_name: roomName, p_coins: 10 });
    const res = data as { success: boolean; message?: string } | null;
    if (error || !res?.success) {
      setRoomErr(res?.message || "കുറഞ്ഞത് 10 Coins ആവശ്യമാണ്!");
      return;
    }
    onProfileUpdated();
    setActiveRoom(roomName);
    setInDirectRoom(true);
  }
  const filteredUsers = activeRoom === "Thanal Celeb Connect" ? onlineUsers.filter((_, i) => i % 2 === 0) : activeRoom === "Love & Friendship" ? onlineUsers.filter((u) => u.gender !== me.gender) : onlineUsers;

  const isMan = me.gender === 'man';

  useEffect(() => {
    const fetchUsers = () => {
      supabase
        .from('profiles')
        .select('*')
        .neq('id', me.id)
        .order('created_at', { ascending: false })
        .limit(20)
        .then(({ data }) => {
          if (data && data.length > 0) {
            setOnlineUsers(data as ExtendedProfile[]);
            try { localStorage.setItem("thanal_cached_users", JSON.stringify(data)); } catch {}
          }
        });
    };

    fetchUsers();
    const interval = setInterval(fetchUsers, 10000);
    return () => clearInterval(interval);
  }, [me.id]);

  // 24 മണിക്കൂർ Daily Reward ടൈമർ
  useEffect(() => {
    if (!me.last_daily_claim) {
      setTimeLeft(null);
      return;
    }
    const updateTimer = () => {
      const nextTime = new Date(me.last_daily_claim!).getTime() + 24 * 60 * 60 * 1000;
      const diff = nextTime - Date.now();
      if (diff <= 0) {
        setTimeLeft(null);
      } else {
        const h = Math.floor(diff / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${h}h ${m}m ${s}s`);
      }
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [me.last_daily_claim]);

  async function handleClaimDaily() {
    if (claiming || timeLeft) return;
    setClaiming(true);
    setClaimMsg(null);
    const { data, error } = await supabase.rpc('claim_daily_coins', { user_uuid: me.id });
    const res = data as { success: boolean; message: string } | null;
    if (!error && res) {
      setClaimMsg(res.message);
      if (res.success) onProfileUpdated();
    }
    setClaiming(false);
  }

  function handleRandomConnect() {
    if (onlineUsers.length === 0) return;
    const randomUser = onlineUsers[Math.floor(Math.random() * onlineUsers.length)];
    onStartDirectChat(randomUser);
  }
  return (
    <div className="space-y-6 bg-gradient-to-b from-emerald-50/60 via-white to-orange-50/40 px-4 py-5">
      {/* 1. Daily Free Coins Banner (FRND Style) */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100/70 p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-500/30">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                + Daily Free Coins
              </span>
              <div className="flex items-center gap-1.5">
                <h3 className="text-xl font-black text-slate-900">5 Coins</h3>
                {timeLeft && (
                  <span className="flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Claimed
                  </span>
                )}
              </div>
            </div>
          </div>

          {!timeLeft ? (
            <button
              type="button"
              disabled={claiming}
              onClick={handleClaimDaily}
              className="rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-md shadow-orange-500/25 transition active:scale-95 disabled:opacity-50"
            >
              {claiming ? 'Claiming...' : 'Claim Now'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenWallet}
              className="rounded-2xl bg-white px-3.5 py-2 text-xs font-extrabold text-amber-700 shadow-sm ring-1 ring-amber-200"
            >
              + Buy More
            </button>
          )}
        </div>

        {timeLeft && (
          <div className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-white/80 py-1.5 text-xs font-semibold text-slate-600">
            <Clock className="h-3.5 w-3.5 text-amber-600" />
            <span>Next reward in <strong className="text-slate-900">{timeLeft}</strong></span>
          </div>
        )}

        {claimMsg && (
          <p className="mt-2 text-center text-xs font-bold text-emerald-700">{claimMsg}</p>
        )}
      </div>

      {/* 2. Thanal Connect & Random Button */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">Thanal Connect</h2>
            <p className="text-xs text-slate-500">Live audio & video connections</p>
          </div>
          <button
            type="button"
            onClick={handleRandomConnect}
            className="flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-extrabold text-indigo-700 shadow-sm transition hover:bg-indigo-100 active:scale-95"
          >
            <span>Random</span>
            <Shuffle className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Horizontal Profile Cards */}
        <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
          {filteredUsers.length === 0 ? (
            <div className="w-full rounded-2xl border border-dashed border-emerald-200 bg-white p-6 text-center text-xs text-slate-500">
              നിലവിൽ ഓൺലൈനിലുള്ള പ്രൊഫൈലുകൾ ലോഡ് ചെയ്യുന്നു...
            </div>
          ) : (
            filteredUsers.map((u, idx) => (
              <div
                key={u.id}
                className="min-w-[155px] flex-shrink-0 overflow-hidden rounded-3xl border border-purple-100 bg-gradient-to-b from-purple-100/70 via-white to-white p-3 text-center shadow-sm transition hover:shadow-md"
              >
                <div className="relative mx-auto mb-2 h-16 w-16">
                  <Avatar src={u.photo_url} name={u.name} size="md" />
                  <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
                </div>
                <p className="truncate text-sm font-extrabold text-slate-900">
                  {u.name}, {u.age}
                </p>
                <p className="truncate text-[11px] text-slate-500">📍 {u.district}</p>
                <div className="mt-1.5 flex items-center justify-center gap-1">
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600">
                    മലയാളം
                  </span>
                  {idx % 2 === 0 && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-700">
                      Celeb
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => (me.gender === 'man' ? startDirectVoiceCall(u) : onStartDirectChat(u))}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 py-2 text-xs font-extrabold text-white shadow-sm shadow-cyan-500/20 transition active:scale-95"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{isMan ? "Call" : "Chat"}</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 3. All Room Types (Vibrant Cards like FRND) */}
      <div>
        <h2 className="mb-3 text-lg font-black text-slate-900">All Room Types</h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => enterPaidRoom('Thanal Celeb Connect')}
            className="relative flex h-32 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-purple-500 via-fuchsia-500 to-pink-500 p-4 text-left text-white shadow-lg shadow-purple-500/20 transition active:scale-95"
          >
            <Crown className="h-6 w-6 text-amber-200" />
            <div>
              <p className="text-base font-black leading-tight">Thanal Celeb Connect</p>
              <p className="mt-1 text-[10px] font-medium text-purple-100">Top verified hosts</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => enterPaidRoom('Thanal Connect Rooms')}
            className="relative flex h-32 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-pink-500 via-emerald-500 to-orange-500 p-4 text-left text-white shadow-lg shadow-emerald-500/20 transition active:scale-95"
          >
            <Users className="h-6 w-6 text-emerald-100" />
            <div>
              <p className="text-base font-black leading-tight">Thanal Connect Rooms</p>
              <p className="mt-1 text-[10px] font-medium text-emerald-100">Group audio hangout</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => enterPaidRoom('Love & Friendship')}
            className="relative flex h-28 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 to-orange-600 p-4 text-left text-white shadow-lg shadow-orange-500/20 transition active:scale-95"
          >
            <Heart className="h-5 w-5 text-amber-100" />
            <div>
              <p className="text-sm font-black leading-tight">Love & Friendship</p>
              <p className="mt-0.5 text-[10px] text-amber-100">Find your soulmate</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => enterPaidRoom('Video Call Lounge')}
            className="relative flex h-28 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500 to-blue-600 p-4 text-left text-white shadow-lg shadow-indigo-500/20 transition active:scale-95"
          >
            <Video className="h-5 w-5 text-indigo-100" />
            <div>
              <p className="text-sm font-black leading-tight">Video Call Lounge</p>
              <p className="mt-0.5 text-[10px] text-indigo-100">Face-to-face live</p>
            </div>
          </button>
        </div>
      </div>

      {directCall && (
        <LiveCallRoom
          roomId={directCall.roomId}
          userId={me.id}
          userName={me.name}
          callType="voice"
          receiverId={directCall.target.id}
          isCaller={true}
          onCoinsDeducted={onProfileUpdated}
          onLeave={() => {
            if (directCall.sessionId) {
              supabase.from('call_sessions').update({ status: 'ended' }).eq('id', directCall.sessionId);
            }
            setDirectCall(null);
            onProfileUpdated();
          }}
        />
      )}
      {activeRoom && inDirectRoom && (
        <LiveCallRoom
          roomId={`home-room-${activeRoom.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
          userId={me.id}
          userName={me.name}
          callType={activeRoom === "Video Call Lounge" ? "video" : "voice"}
          onLeave={() => { setInDirectRoom(false); setActiveRoom(null); }}
        />
      )}
      {roomErr && <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-center text-xs font-bold text-red-700">{roomErr} <button type="button" onClick={onOpenWallet} className="ml-2 underline text-emerald-700">Buy Coins</button></div>}
      {/* Live Room Info Toast */}
      {activeRoom && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">
          <div className="flex items-center justify-center gap-1.5 text-emerald-600">
            <Flame className="h-4 w-4" />
            <span className="text-xs font-extrabold">{activeRoom}</span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            മുകളിലുള്ള <strong>Random</strong> അല്ലെങ്കിൽ <strong>Join</strong> ബട്ടൺ അമർത്തി ഇപ്പോൾ തന്നെ ഓൺലൈനിലുള്ളവരുമായി സംസാരിച്ചു തുടങ്ങാം!
          </p>
          <button
            type="button"
            onClick={() => setActiveRoom(null)}
            className="mt-2 text-[11px] font-bold text-emerald-600 underline"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}