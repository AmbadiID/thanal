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

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: "stun:https://google.com" },
    { urls: "stun:stun.relay.metered.ca:80" },
    { urls: "turn:global.relay.metered.ca:80", username: "a673c6c4f10f41c8bf38128a", credential: "iUA26EO/trcoMlR7" },
    { urls: "turn:global.relay.metered.ca:80?transport=tcp", username: "a673c6c4f10f41c8bf38128a", credential: "iUA26EO/trcoMlR7" },
    { urls: "turn:global.relay.metered.ca:443", username: "a673c6c4f10f41c8bf38128a", credential: "iUA26EO/trcoMlR7" },
    { urls: "turns:global.relay.metered.ca:443?transport=tcp", username: "a673c6c4f10f41c8bf38128a", credential: "iUA26EO/trcoMlR7" }
  ]
};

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
  const connectedRef = useRef(false);

  const isVideo = callType === 'video';
  const intervalSec = isVideo ? 15 : 10;
  const roseRate = isVideo ? 3 : 1;
  const coinCost = isVideo ? 6 : 2;

  const cleanupAndLeave = () => {
    try { localStreamRef.current?.getTracks().forEach((t) => t.stop()); } catch {}
    try { pcRef.current?.close(); } catch {}
    try { if (channelRef.current) supabase.removeChannel(channelRef.current); } catch {}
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
    connectedRef.current = false;
    let pc: RTCPeerConnection; try { pc = new RTCPeerConnection(ICE_SERVERS); } catch { pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:https://google.com' }] }); }
    pcRef.current = pc;
    const pendingCandidates: RTCIceCandidateInit[] = [];
    let makingOffer = false;
    let readyPingTimer: any = null;
    let disconnectTimer: any = null;

    const channel = supabase.channel(`webrtc-room-${roomId}`, { config: { broadcast: { self: false } } });
    channelRef.current = channel;

    const sendSignal = (payload: any) => {
      if (!active) return;
      channel.send({ type: 'broadcast', event: 'signal', payload: { sender: userId, ...payload } }).catch(() => {});
    };

    const makeOffer = async () => {
      if (makingOffer || pc.signalingState !== 'stable') return;
      try {
        makingOffer = true;
        const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: isVideo });
        if (pc.signalingState !== 'stable') return;
        await pc.setLocalDescription(offer);
        sendSignal({ sdp: pc.localDescription });
      } catch (e) {
        console.warn('Offer error:', e);
      } finally {
        makingOffer = false;
      }
    };

    pc.onicecandidate = (e) => {
      if (e.candidate) sendSignal({ candidate: e.candidate.toJSON() });
    };

    pc.ontrack = (e) => {
      const [remoteStream] = e.streams;
      if (!remoteStream) return;
      connectedRef.current = true;
      if (readyPingTimer) clearInterval(readyPingTimer);
      setStatusText('Connected • Live');
      if (isCaller && receiverId && !deductedRef.current) {
        deductedRef.current = true;
        supabase.rpc('deduct_call_coins', { caller_uuid: userId, receiver_uuid: receiverId, call_type: callType === 'video' ? 'video' : 'voice' }).then(() => onCoinsDeducted?.());
      }
      if (remoteVideoRef.current) { remoteVideoRef.current.srcObject = remoteStream; remoteVideoRef.current.play().catch(() => {}); }
      if (remoteAudioRef.current) { remoteAudioRef.current.srcObject = remoteStream; remoteAudioRef.current.play().catch(() => {}); }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        connectedRef.current = true;
        if (disconnectTimer) clearTimeout(disconnectTimer);
        if (readyPingTimer) clearInterval(readyPingTimer);
        setStatusText('Connected • Live');
      } else if (pc.connectionState === 'disconnected') {
        setStatusText('Reconnecting...');
        try { pc.restartIce(); } catch {}
        disconnectTimer = setTimeout(() => {
          if (pc.connectionState !== 'connected' && active) cleanupAndLeave();
        }, 7000);
      } else if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        if (active) cleanupAndLeave();
      }
    };

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
          video: isVideo ? { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } : false
        });
        if (!active) { stream.getTracks().forEach((t) => t.stop()); return; }
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      } catch {
        setStatusText('Mic/Camera permission needed');
      }

      channel.on('broadcast', { event: 'signal' }, async ({ payload }) => {
        if (!payload || payload.sender === userId || !active) return;
        if (payload.hangup) {
          cleanupAndLeave();
          return;
        }
        try {
          if (payload.ready) {
            // Deterministic role: caller initiates offer, receiver replies with ready-ack
            if (isCaller || userId > payload.sender) {
              await makeOffer();
            } else {
              sendSignal({ readyAck: true });
            }
          } else if (payload.readyAck) {
            await makeOffer();
          } else if (payload.sdp) {
            const desc = new RTCSessionDescription(payload.sdp);
            // Handle glare safely
            if (desc.type === 'offer' && pc.signalingState !== 'stable') {
              if (isCaller || userId > payload.sender) return;
              await pc.setLocalDescription({ type: 'rollback' });
            }
            await pc.setRemoteDescription(desc);
            while (pendingCandidates.length > 0) {
              const cand = pendingCandidates.shift();
              if (cand) await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
            }
            if (desc.type === 'offer') {
              const answer = await pc.createAnswer();
              await pc.setLocalDescription(answer);
              sendSignal({ sdp: pc.localDescription });
            }
          } else if (payload.candidate) {
            if (pc.remoteDescription && pc.remoteDescription.type) {
              await pc.addIceCandidate(new RTCIceCandidate(payload.candidate)).catch(() => {});
            } else {
              pendingCandidates.push(payload.candidate);
            }
          }
        } catch (err) {
          console.warn('WebRTC signal error:', err);
        }
      }).subscribe((status) => {
        if (status === 'SUBSCRIBED' && active) {
          setStatusText('Waiting for partner...');
          sendSignal({ ready: true });
          // Retry handshake every 1.5s until connected so signal is NEVER missed
          readyPingTimer = setInterval(() => {
            if (!connectedRef.current && active) {
              sendSignal({ ready: true });
            } else if (readyPingTimer) {
              clearInterval(readyPingTimer);
            }
          }, 1500);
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
