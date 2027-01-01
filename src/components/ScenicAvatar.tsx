import React, { useState } from "react";

export const AVATAR_STYLES = [
  { id: "av_0", label: "Sunset Beach" },
  { id: "av_1", label: "Pink Lotus" },
  { id: "av_2", label: "Misty Hills" },
  { id: "av_3", label: "Butterfly Garden" },
  { id: "av_4", label: "Starry Night" },
  { id: "av_5", label: "Golden Horizon" },
  { id: "av_6", label: "Emerald Lake" },
  { id: "av_7", label: "Cherry Blossom" },
];

export function getScenicId(name?: string | null, photoUrl?: string | null) {
  if (photoUrl && photoUrl.startsWith("av_")) return photoUrl;
  const idx = (name || "thanal").split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 8;
  return `av_${idx}`;
}

export function isValidHttpPhoto(photoUrl?: string | null) {
  if (!photoUrl) return false;
  if (!photoUrl.startsWith("http")) return false;
  if (photoUrl.includes("dicebear")) return false;
  return true;
}

export function ScenicAvatar({ id, className = "h-full w-full" }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className}>
      <defs>
        <linearGradient id="sg0" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff7e5f"/><stop offset="55%" stopColor="#feb47b"/><stop offset="100%" stopColor="#2b5876"/></linearGradient>
        <linearGradient id="sg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ff9a9e"/><stop offset="100%" stopColor="#fecfef"/></linearGradient>
        <linearGradient id="sg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a1c4fd"/><stop offset="100%" stopColor="#c2e9fb"/></linearGradient>
        <linearGradient id="sg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#84fab0"/><stop offset="100%" stopColor="#8fd3f4"/></linearGradient>
        <linearGradient id="sg4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0f2027"/><stop offset="50%" stopColor="#203a43"/><stop offset="100%" stopColor="#2c5364"/></linearGradient>
        <linearGradient id="sg5" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f6d365"/><stop offset="100%" stopColor="#fda085"/></linearGradient>
        <linearGradient id="sg6" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#43e97b"/><stop offset="100%" stopColor="#38f9d7"/></linearGradient>
        <linearGradient id="sg7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fbc2eb"/><stop offset="100%" stopColor="#a6c1ee"/></linearGradient>
      </defs>
      {id === "av_0" && (<><rect width="200" height="200" fill="url(#sg0)" /><circle cx="100" cy="112" r="34" fill="#fff3b0" opacity="0.95" /><path d="M0 128 Q50 122 100 128 T200 128 L200 200 L0 200 Z" fill="#1d3557" /><path d="M20 142 Q60 138 95 142 M110 152 Q150 148 185 152 M45 168 Q100 164 155 168" stroke="#feb47b" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" /></>)}
      {id === "av_1" && (<><rect width="200" height="200" fill="url(#sg1)" /><circle cx="100" cy="100" r="78" fill="#ffffff" opacity="0.2" /><ellipse cx="100" cy="148" rx="68" ry="18" fill="#2d6a4f" opacity="0.85" /><path d="M100 52 C82 82 82 118 100 138 C118 118 118 82 100 52 Z" fill="#f72585" /><path d="M100 64 C70 86 64 118 94 138 C86 112 90 86 100 64 Z" fill="#ff4d6d" /><path d="M100 64 C130 86 136 118 106 138 C114 112 110 86 100 64 Z" fill="#ff4d6d" /><circle cx="100" cy="105" r="7" fill="#ffd166" /></>)}
      {id === "av_2" && (<><rect width="200" height="200" fill="url(#sg2)" /><circle cx="145" cy="52" r="22" fill="#ffffff" opacity="0.85" /><path d="M0 135 L55 75 L115 135 Z" fill="#52b788" /><path d="M75 135 L140 62 L200 135 Z" fill="#40916c" /><path d="M0 155 Q65 110 130 150 T200 140 L200 200 L0 200 Z" fill="#1b4332" /></>)}
      {id === "av_3" && (<><rect width="200" height="200" fill="url(#sg3)" /><circle cx="48" cy="152" r="24" fill="#ff758f" opacity="0.8" /><circle cx="155" cy="145" r="28" fill="#ffd166" opacity="0.85" /><g transform="translate(100,92) rotate(-12)"><path d="M0 0 C-38 -36 -58 4 -12 12 C-48 24 -26 52 0 18 Z" fill="#7209b7" /><path d="M0 0 C38 -36 58 4 12 12 C48 24 26 52 0 18 Z" fill="#b5179e" /><circle cx="-22" cy="-6" r="5" fill="#fde047" /><circle cx="22" cy="-6" r="5" fill="#fde047" /><rect x="-2.5" y="-14" width="5" height="34" rx="2.5" fill="#1e1b4b" /></g></>)}
      {id === "av_4" && (<><rect width="200" height="200" fill="url(#sg4)" /><circle cx="138" cy="54" r="20" fill="#fef08a" /><circle cx="146" cy="49" r="17" fill="#132a35" /><circle cx="42" cy="42" r="2" fill="#ffffff" /><circle cx="78" cy="30" r="1.5" fill="#ffffff" /><circle cx="105" cy="68" r="2" fill="#ffffff" /><path d="M0 155 Q55 128 115 152 T200 142 L200 200 L0 200 Z" fill="#081217" /></>)}
      {id === "av_5" && (<><rect width="200" height="200" fill="url(#sg5)" /><circle cx="100" cy="105" r="42" fill="#fffbeb" opacity="0.9" /><path d="M0 145 Q50 120 105 142 T200 135 L200 200 L0 200 Z" fill="#9a3412" opacity="0.85" /></>)}
      {id === "av_6" && (<><rect width="200" height="200" fill="url(#sg6)" /><path d="M0 115 Q50 85 100 110 T200 100 L200 200 L0 200 Z" fill="#047857" /><path d="M0 140 L200 140 L200 200 L0 200 Z" fill="#065f46" /><circle cx="62" cy="54" r="18" fill="#ffffff" opacity="0.6" /></>)}
      {id === "av_7" && (<><rect width="200" height="200" fill="url(#sg7)" /><path d="M15 180 Q75 110 165 65" stroke="#582f0e" strokeWidth="6" fill="none" strokeLinecap="round" /><g fill="#ff4d6d"><circle cx="85" cy="112" r="11" /><circle cx="102" cy="105" r="11" /><circle cx="128" cy="84" r="12" /><circle cx="152" cy="70" r="10" /></g></>)}
    </svg>
  );
}

export function ProfileAvatar({ name, photoUrl, alt, className = "h-full w-full object-cover" }: { name?: string | null; photoUrl?: string | null; alt?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (isValidHttpPhoto(photoUrl) && !failed) {
    return <img src={photoUrl!} alt={alt || name || "Profile"} onError={() => setFailed(true)} className={className} />;
  }
  return <ScenicAvatar id={getScenicId(name, photoUrl)} className={className} />;
}
