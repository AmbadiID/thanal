import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Coins, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LiveCallRoomProps {
  roomId: string;
  userId: string;
  userName?: string;
  callType: 'voice' | 'video' | 'audio';
  receiverId?: string;
  isCaller?: boolean;
  onCoinsDeducted?: () => void;
  onLeave: () => void;
}

const ICE_SERVERS = { iceServers: [{ urls: "stun:stun.relay.metered.ca:80" }, { urls: "turn:global.relay.metered.ca:80", username: "a673c6c4f10f41c8bf38128a", credential: "iUA26EO/trcoMlR7" }, { urls: "turn:global.relay.metered.ca:443", username: "a673c6c4f10f41c8bf38128a", credential: "iUA26EO/trcoMlR7" }] };

export default function LiveCallRoom({ roomId, userId, userName, callType, receiverId, isCaller, onCoinsDeducted, onLeave }: LiveCallRoomProps) {
  const deductedRef = useRef(false);
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [earnedRoses, setEarnedRoses] = useState(0);
  const [spentCoins, setSpentCoins] = useState(0);
  const [userGender, setUserGender] = useState<string | null>(null);
  const [statusText, setStatusText] = useState('Connecting...');

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const channelRef = useRef<any>(null);

  const isVideo = callType === 'video';
  const intervalSec = isVideo ? 15 : 10;
  const roseRate = isVideo ? 3 : 1;
  const coinCost = isVideo ? 6 : 2;

  const cleanupAndLeave = () => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    pcRef.current?.close();
    onLeave();
  };

  useEffect(() => {
    if (!userId) return;
    supabase.from('profiles').select('gender').eq('id', userId).single().then(({ data }) => {
      if (data) setUserGender(data.gender);
    });
  }, [userId]);

  useEffect(() => {
    let active = true;
    const pc = new RTCPeerConnection(ICE_SERVERS);
    pcRef.current = pc;
    const channel = supabase.channel(`webrtc-room-${roomId}`, { config: { broadcast: { self: false } } });
    channelRef.current = channel;

    pc.onicecandidate = (e) => {
      if (e.candidate) channel.send({ type: 'broadcast', event: 'signal', payload: { sender: userId, candidate: e.candidate } });
    };
    pc.ontrack = (e) => {
      const [remoteStream] = e.streams;
      if (!remoteStream) return;
      setStatusText('Connected • Live');
      if (isCaller && receiverId && !deductedRef.current) {
        deductedRef.current = true;
        supabase.rpc('deduct_call_coins', { caller_uuid: userId, receiver_uuid: receiverId, call_type: callType === 'video' ? 'video' : 'voice' }).then(() => onCoinsDeducted?.());
      }
      if (remoteVideoRef.current) { remoteVideoRef.current.srcObject = remoteStream; remoteVideoRef.current.play().catch(() => {}); }
      if (remoteAudioRef.current) { remoteAudioRef.current.srcObject = remoteStream; remoteAudioRef.current.play().catch(() => {}); }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') setStatusText('Connected • Live');
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'closed' || pc.connectionState === 'failed') {
        cleanupAndLeave();
      }
    };

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: isVideo ? { facingMode: 'user' } : false });
        if (!active) { stream.getTracks().forEach((t) => t.stop()); return; }
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      } catch {
        setStatusText('Mic/Camera permission needed');
      }

      channel.on('broadcast', { event: 'signal' }, async ({ payload }) => {
        if (!payload || payload.sender === userId) return;
        if (payload.hangup) {
          cleanupAndLeave();
          return;
        }
        try {
          if (payload.ready) {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            channel.send({ type: 'broadcast', event: 'signal', payload: { sender: userId, sdp: pc.localDescription } });
          } else if (payload.sdp) {
            await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
            if (payload.sdp.type === 'offer') {
              const answer = await pc.createAnswer();
              await pc.setLocalDescription(answer);
              channel.send({ type: 'broadcast', event: 'signal', payload: { sender: userId, sdp: pc.localDescription } });
            }
          } else if (payload.candidate) {
            await pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
          }
        } catch {}
      }).subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setStatusText('Waiting for partner...');
          channel.send({ type: 'broadcast', event: 'signal', payload: { sender: userId, ready: true } });
        }
      });
    })();

    return () => {
      active = false;
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      pc.close();
      supabase.removeChannel(channel);
    };
  }, [roomId, userId, isVideo]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!statusText.startsWith('Connected')) return;
      setSeconds((prev) => {
        const next = prev + 1;
        if (next % intervalSec === 0) {
          if ((userGender === 'woman' || userGender === 'female')) setEarnedRoses((r) => r + roseRate);
          else setSpentCoins((c) => c + coinCost);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [statusText, intervalSec, roseRate, coinCost, userGender]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    localStreamRef.current?.getAudioTracks().forEach((t) => { t.enabled = !next; });
  };

  const toggleCamera = () => {
    const next = !camOff;
    setCamOff(next);
    localStreamRef.current?.getVideoTracks().forEach((t) => { t.enabled = !next; });
  };

  const handleEndCall = async () => {
    if (channelRef.current) {
      await channelRef.current.send({ type: 'broadcast', event: 'signal', payload: { sender: userId, hangup: true } });
    }
    await supabase.from('call_sessions').update({ status: 'ended' }).eq('room_id', roomId);
    cleanupAndLeave();
  };

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-slate-950 text-white p-6">
      <audio ref={remoteAudioRef} autoPlay playsInline />
      <div className="z-10 flex flex-col items-center gap-2 mt-4">
        <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-4 py-1 text-xs font-bold text-emerald-300">
          {statusText} • {mins}:{secs}
        </span>
        <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-amber-300">
          {userGender === 'female' ? (
            <><Sparkles className="h-3.5 w-3.5" /><span>Earned Roses: {earnedRoses}</span></>
          ) : (
            <><Coins className="h-3.5 w-3.5" /><span>Coins: {spentCoins} ({intervalSec}s = {coinCost} Coins)</span></>
          )}
        </div>
      </div>

      {isVideo ? (
        <div className="relative w-full max-w-md flex-1 my-4 overflow-hidden rounded-3xl border-2 border-emerald-500/40 bg-slate-900 shadow-2xl">
          <video ref={remoteVideoRef} autoPlay playsInline className="h-full w-full object-cover" />
          <div className="absolute bottom-3 right-3 h-32 w-24 overflow-hidden rounded-2xl border-2 border-white/70 bg-slate-800 shadow-lg">
            <video ref={localVideoRef} autoPlay muted playsInline className="h-full w-full object-cover scale-x-[-1]" />
          </div>
        </div>
      ) : (
        <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-4 border-emerald-500/40 bg-slate-900 shadow-2xl">
          <div className="text-5xl font-extrabold text-emerald-500">{(userName || 'T')[0].toUpperCase()}</div>
        </div>
      )}

      <div className="z-10 mb-6 flex items-center gap-5">
        <button type="button" onClick={toggleMute} className={`rounded-full p-4 transition ${muted ? 'bg-amber-500 text-slate-950' : 'bg-white/15 text-white'}`}>
          {muted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
        </button>
        {isVideo && (
          <button type="button" onClick={toggleCamera} className={`rounded-full p-4 transition ${camOff ? 'bg-amber-500 text-slate-950' : 'bg-white/15 text-white'}`}>
            {camOff ? <VideoOff className="h-6 w-6" /> : <Video className="h-6 w-6" />}
          </button>
        )}
        <button type="button" onClick={handleEndCall} className="flex items-center gap-2 rounded-full bg-red-600 px-8 py-4 font-bold text-white shadow-lg">
          <PhoneOff className="h-6 w-6" /> End Call
        </button>
      </div>
    </div>
  );
}
