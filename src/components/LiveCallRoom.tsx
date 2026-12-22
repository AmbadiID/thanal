import React, { useEffect, useState } from 'react';
import { PhoneOff, Video, Mic, MicOff, Flower2, Coins } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LiveCallRoomProps {
  roomId: string;
  userId: string;
  userName: string;
  callType: string;
  onLeave: () => void;
}

export default function LiveCallRoom({
  roomId,
  userId,
  userName,
  callType,
  onLeave,
}: LiveCallRoomProps) {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [earnedRoses, setEarnedRoses] = useState(0);
  const [spentCoins, setSpentCoins] = useState(0);
  const [userGender, setUserGender] = useState<string | null>(null);
  const [statusText, setStatusText] = useState('Connected');

  const isVideo = callType === 'video';
  const intervalSec = isVideo ? 15 : 10;
  const roseRate = isVideo ? 3 : 1;
  const coinCost = isVideo ? 6 : 2;

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userId) return;
      const { data } = await supabase
        .from('profiles')
        .select('gender')
        .eq('id', userId)
        .single();
      if (data) setUserGender(data.gender);
    };
    fetchProfile();
  }, [userId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (seconds === 0 || seconds % intervalSec !== 0) return;

    const updateWallet = async () => {
      if (!userId) return;
      const { data: prof } = await supabase
        .from('profiles')
        .select('coins, earnings')
        .eq('id', userId)
        .single();

      const currentCoins = prof?.coins ?? 0;
      const currentRoses = prof?.earnings ?? 0;

      if (userGender === 'woman') {
        const newRoses = currentRoses + roseRate;
        await supabase
          .from('profiles')
          .update({ earnings: newRoses })
          .eq('id', userId);
        setEarnedRoses((prev) => prev + roseRate);
      } else {
        if (currentCoins < coinCost) {
          setStatusText('Coins തീർന്നു! കോൾ അവസാനിക്കുന്നു...');
          setTimeout(() => onLeave(), 1500);
          return;
        }
        const newCoins = currentCoins - coinCost;
        await supabase
          .from('profiles')
          .update({ coins: newCoins })
          .eq('id', userId);
        setSpentCoins((prev) => prev + coinCost);
      }
    };

    updateWallet();
  }, [seconds, intervalSec, roseRate, coinCost, userGender, userId, onLeave]);

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60).toString().padStart(2, '0');
    const secs = (totalSec % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-slate-950 p-6 text-white">
      <div className="mt-8 flex flex-col items-center text-center">
        <span className="rounded-full bg-rose-500/20 px-4 py-1 text-xs font-semibold text-rose-400">
          {isVideo ? 'Live Video Call' : 'Live Audio Call'} • {statusText}
        </span>
        <h2 className="mt-4 text-2xl font-bold">{userName || 'Thanal User'}</h2>
        <p className="mt-1 font-mono text-lg text-slate-300">{formatTime(seconds)}</p>

        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-2 text-xs font-semibold">
          {userGender === 'woman' ? (
            <span className="flex items-center gap-1.5 text-yellow-400">
              <Flower2 className="h-4 w-4" />
              ലഭിച്ച Roses: +{earnedRoses} ({intervalSec}s = {roseRate} Rose)
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-amber-400">
              <Coins className="h-4 w-4" />
              ചെലവായ Coins: {spentCoins} ({intervalSec}s = {coinCost} Coins)
            </span>
          )}
        </div>
      </div>

      <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-4 border-rose-500/40 bg-slate-900 shadow-2xl">
        {isVideo ? (
          <Video className="h-16 w-16 text-rose-400 animate-pulse" />
        ) : (
          <div className="text-5xl font-extrabold text-rose-500">
            {(userName || 'T')[0].toUpperCase()}
          </div>
        )}
      </div>

      <div className="mb-8 flex items-center gap-6">
        <button
          type="button"
          onClick={() => setMuted(!muted)}
          className={`rounded-full p-4 transition ${
            muted ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-white hover:bg-white/20'
          }`}
        >
          {muted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
        </button>

        <button
          type="button"
          onClick={onLeave}
          className="flex items-center gap-2 rounded-full bg-red-600 px-8 py-4 font-bold text-white shadow-lg hover:bg-red-700"
        >
          <PhoneOff className="h-6 w-6" /> End Call
        </button>
      </div>
    </div>
  );
}