import { ProfileTopAndDrawer } from './ProfileMenuDrawer';
import LegalModal, { type LegalTab } from './LegalModal';
import React, { useRef, useState } from 'react';
import { Camera, Check, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/supabase';
import { GENDERS, INTEREST_OPTIONS, KERALA_DISTRICTS } from '../lib/constants';
import { uploadProfilePhoto } from '../lib/hooks';
import { Chip, Field, inputClass } from './ui';
import { LiveSelfieVerification } from './LiveSelfieVerification';
type Errors = Partial<Record<'name' | 'age' | 'photo' | 'form', string>>;
const FREE_AVATARS = [
  "https://dicebear.com",
  "https://dicebear.com",
  "https://dicebear.com",
  "https://dicebear.com",
  "https://dicebear.com",
  "https://dicebear.com",
  "https://dicebear.com",
  "https://dicebear.com",
  "https://dicebear.com",
  "https://dicebear.com",
  "https://dicebear.com",
  "https://dicebear.com",
];

const AVATAR_STYLES = [
  { id: "av_0", label: "Sunset Beach" },
  { id: "av_1", label: "Pink Lotus" },
  { id: "av_2", label: "Misty Hills" },
  { id: "av_3", label: "Butterfly Garden" },
  { id: "av_4", label: "Starry Night" },
  { id: "av_5", label: "Golden Horizon" },
  { id: "av_6", label: "Emerald Lake" },
  { id: "av_7", label: "Cherry Blossom" },
];

function CartoonAvatar({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className}>
      <defs>
        <linearGradient id="g0" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff7e5f"/><stop offset="55%" stopColor="#feb47b"/><stop offset="100%" stopColor="#2b5876"/></linearGradient>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ff9a9e"/><stop offset="100%" stopColor="#fecfef"/></linearGradient>
        <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a1c4fd"/><stop offset="100%" stopColor="#c2e9fb"/></linearGradient>
        <linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#84fab0"/><stop offset="100%" stopColor="#8fd3f4"/></linearGradient>
        <linearGradient id="g4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0f2027"/><stop offset="50%" stopColor="#203a43"/><stop offset="100%" stopColor="#2c5364"/></linearGradient>
        <linearGradient id="g5" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f6d365"/><stop offset="100%" stopColor="#fda085"/></linearGradient>
        <linearGradient id="g6" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#43e97b"/><stop offset="100%" stopColor="#38f9d7"/></linearGradient>
        <linearGradient id="g7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fbc2eb"/><stop offset="100%" stopColor="#a6c1ee"/></linearGradient>
      </defs>

      {id === "av_0" && (
        <>
          <rect width="200" height="200" fill="url(#g0)" />
          <circle cx="100" cy="112" r="34" fill="#fff3b0" opacity="0.95" />
          <path d="M0 128 Q50 122 100 128 T200 128 L200 200 L0 200 Z" fill="#1d3557" />
          <path d="M20 142 Q60 138 95 142 M110 152 Q150 148 185 152 M45 168 Q100 164 155 168" stroke="#feb47b" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          <path d="M62 72 Q68 66 74 72 Q80 66 86 72" stroke="#4a1c1c" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M118 58 Q123 53 128 58 Q133 53 138 58" stroke="#4a1c1c" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}

      {id === "av_1" && (
        <>
          <rect width="200" height="200" fill="url(#g1)" />
          <circle cx="100" cy="100" r="78" fill="#ffffff" opacity="0.2" />
          <ellipse cx="100" cy="148" rx="68" ry="18" fill="#2d6a4f" opacity="0.85" />
          <path d="M100 52 C82 82 82 118 100 138 C118 118 118 82 100 52 Z" fill="#f72585" />
          <path d="M100 64 C70 86 64 118 94 138 C86 112 90 86 100 64 Z" fill="#ff4d6d" />
          <path d="M100 64 C130 86 136 118 106 138 C114 112 110 86 100 64 Z" fill="#ff4d6d" />
          <path d="M100 80 C55 96 52 126 88 140 C76 120 82 98 100 80 Z" fill="#ff758f" />
          <path d="M100 80 C145 96 148 126 112 140 C124 120 118 98 100 80 Z" fill="#ff758f" />
          <circle cx="100" cy="105" r="7" fill="#ffd166" />
        </>
      )}

      {id === "av_2" && (
        <>
          <rect width="200" height="200" fill="url(#g2)" />
          <circle cx="145" cy="52" r="22" fill="#ffffff" opacity="0.85" />
          <path d="M0 135 L55 75 L115 135 Z" fill="#52b788" />
          <path d="M75 135 L140 62 L200 135 Z" fill="#40916c" />
          <path d="M0 155 Q65 110 130 150 T200 140 L200 200 L0 200 Z" fill="#1b4332" />
          <ellipse cx="95" cy="136" rx="85" ry="12" fill="#ffffff" opacity="0.45" />
        </>
      )}

      {id === "av_3" && (
        <>
          <rect width="200" height="200" fill="url(#g3)" />
          <circle cx="48" cy="152" r="24" fill="#ff758f" opacity="0.8" />
          <circle cx="155" cy="145" r="28" fill="#ffd166" opacity="0.85" />
          <g transform="translate(100,92) rotate(-12)">
            <path d="M0 0 C-38 -36 -58 4 -12 12 C-48 24 -26 52 0 18 Z" fill="#7209b7" />
            <path d="M0 0 C38 -36 58 4 12 12 C48 24 26 52 0 18 Z" fill="#b5179e" />
            <circle cx="-22" cy="-6" r="5" fill="#fde047" />
            <circle cx="22" cy="-6" r="5" fill="#fde047" />
            <rect x="-2.5" y="-14" width="5" height="34" rx="2.5" fill="#1e1b4b" />
          </g>
        </>
      )}

      {id === "av_4" && (
        <>
          <rect width="200" height="200" fill="url(#g4)" />
          <circle cx="138" cy="54" r="20" fill="#fef08a" />
          <circle cx="146" cy="49" r="17" fill="#132a35" />
          <circle cx="42" cy="42" r="2" fill="#ffffff" /><circle cx="78" cy="30" r="1.5" fill="#ffffff" />
          <circle cx="105" cy="68" r="2" fill="#ffffff" /><circle cx="55" cy="85" r="1.8" fill="#ffffff" />
          <circle cx="168" cy="92" r="2" fill="#ffffff" /><circle cx="32" cy="110" r="1.5" fill="#ffffff" />
          <path d="M0 155 Q55 128 115 152 T200 142 L200 200 L0 200 Z" fill="#081217" />
        </>
      )}

      {id === "av_5" && (
        <>
          <rect width="200" height="200" fill="url(#g5)" />
          <circle cx="100" cy="105" r="42" fill="#fffbeb" opacity="0.9" />
          <path d="M0 145 Q50 120 105 142 T200 135 L200 200 L0 200 Z" fill="#9a3412" opacity="0.85" />
          <path d="M0 165 Q70 145 140 168 T200 160 L200 200 L0 200 Z" fill="#431407" />
        </>
      )}

      {id === "av_6" && (
        <>
          <rect width="200" height="200" fill="url(#g6)" />
          <path d="M0 115 Q50 85 100 110 T200 100 L200 200 L0 200 Z" fill="#047857" />
          <path d="M0 140 L200 140 L200 200 L0 200 Z" fill="#065f46" />
          <ellipse cx="100" cy="168" rx="75" ry="16" fill="#a7f3d0" opacity="0.45" />
          <circle cx="62" cy="54" r="18" fill="#ffffff" opacity="0.6" />
          <circle cx="80" cy="58" r="14" fill="#ffffff" opacity="0.6" />
        </>
      )}

      {id === "av_7" && (
        <>
          <rect width="200" height="200" fill="url(#g7)" />
          <path d="M15 180 Q75 110 165 65" stroke="#582f0e" strokeWidth="6" fill="none" strokeLinecap="round" />
          <g fill="#ff4d6d">
            <circle cx="85" cy="112" r="11" /><circle cx="102" cy="105" r="11" />
            <circle cx="128" cy="84" r="12" /><circle cx="152" cy="70" r="10" />
            <circle cx="62" cy="135" r="10" />
          </g>
          <g fill="#fff0f3">
            <circle cx="85" cy="112" r="4" /><circle cx="102" cy="105" r="4" />
            <circle cx="128" cy="84" r="4" /><circle cx="152" cy="70" r="3.5" />
          </g>
        </>
      )}
    </svg>
  );
}

const getAnimatedAvatar = (name: string, gender: string) => {
  const idx = (name || "a").split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 8;
  return `av_${idx}`;
};

export default function ProfileSetup({
  userId,
  email,
  existing,
  onDone,
  onOpenWallet,
}: {
  userId: string;
  email: string;
  existing: Profile | null;
  onDone: (saved?: Profile) => void;
  onOpenWallet?: () => void;
}) {
  const [isEditing, setIsEditing] = useState(!existing);
  const [showAvatars, setShowAvatars] = useState(false);
  const [name, setName] = useState(existing?.name ?? '');
  const [age, setAge] = useState(existing?.age ? String(existing.age) : '');
  const [gender, setGender] = useState<Profile['gender'] | ''>(existing?.gender ?? '');
  const [district, setDistrict] = useState(existing?.district ?? '');
  const [bio, setBio] = useState(existing?.bio ?? '');
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);
  const [interests, setInterests] = useState<string[]>(existing?.interests ?? []);
  const [photoUrl, setPhotoUrl] = useState<string | null>(existing?.photo_url ?? null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoUnlocked, setPhotoUnlocked] = useState<boolean>(Boolean((existing as any)?.photo_unlocked || ((existing as any)?.earnings ?? 0) >= 99));
  const [busy, setBusy] = useState(false);
  const [isSelfieVerified, setIsSelfieVerified] = useState(Boolean(existing));

  const [errors, setErrors] = useState<Errors>({});
  const fileRef = useRef<HTMLInputElement>(null);
  function toggleInterest(item: string) {
    setInterests((prev) =>
      prev.includes(item)
        ? prev.filter((i) => i !== item)
        : prev.length >= 6
          ? prev
          : [...prev, item],
    );
  }

  async function handlePhoto(file: File) {
    if (file.size > 8 * 1024 * 1024) {
      setErrors((e) => ({ ...e, photo: 'Photo must be under 8 MB.' }));
      return;
    }
    setPhotoBusy(true);
      setPhotoUrl(URL.createObjectURL(file));
    setErrors((e) => ({ ...e, photo: undefined }));
    try {
      const url = await uploadProfilePhoto(userId, file);
      setPhotoUrl(url);
    } catch {
      setErrors((e) => ({ ...e, photo: 'Could not upload photo. Please try again.' }));
    } finally {
      setPhotoBusy(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (name.trim().length < 2) next.name = 'Please enter your name.';
    const ageNum = Number(age);
    if (!ageNum || ageNum < 18 || ageNum > 100) next.age = 'Age must be between 18 and 100.';
    if (!gender) next.form = 'Please pick a gender.';
    if (!district) next.form = 'Please pick your district.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    if (!isSelfieVerified && !existing) {
  setErrors({ form: 'ദയവായി Live Selfie Verification പൂർത്തിയാക്കുക.' });
  return;
}
    setBusy(true);
    try {
      const payload = {
        id: userId,
        email,
        name: name.trim(),
        age: ageNum,
        gender,
        district,
        bio: bio.trim(),
        interests,
        photo_url: photoUrl || getAnimatedAvatar(name.trim(), gender),
      };
      const { data: savedData, error } = await supabase
        .from('profiles')
        .upsert(payload, { onConflict: 'id' })
        .select()
        .maybeSingle();
      if (error) throw error;
      try {
        localStorage.setItem(`thanal_prof_${userId}`, JSON.stringify(payload));
        localStorage.setItem("thanal_last_profile", JSON.stringify(payload));
      } catch {}
      const finalProf = savedData || payload;
      try { localStorage.setItem(`thanal_prof_${userId}`, JSON.stringify(finalProf)); } catch {}
      if (existing) setIsEditing(false);
      onDone(finalProf as any);
    } catch (err) {
      setErrors({
        form: JSON.stringify(err) + ' - ' + String(err),
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh bg-gradient-to-b from-emerald-50 to-orange-50">
      {existing && <ProfileTopAndDrawer name={name} district={district} gender={gender} earnings={Number((existing as any)?.earnings ?? 0)} coins={Number((existing as any)?.coins ?? 0)} onOpenWallet={onOpenWallet} onOpenLegal={setLegalTab} onEditProfile={() => setIsEditing(true)} />}
      {existing && !isEditing ? (
        <div className="mx-auto max-w-lg px-5 py-8">
          <div className="flex flex-col items-center rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-emerald-100">
            <div className="relative">
              <div className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-pink-500 opacity-75 blur-sm "></div>
              <div className="relative h-28 w-28 overflow-hidden rounded-full ring-4 ring-white bg-emerald-100 flex items-center justify-center shadow-md">
                {(photoUrl && photoUrl.startsWith("http") && !photoUrl.includes("dicebear")) ? (
                  <img src={photoUrl} alt={name} className="h-full w-full object-cover" />
                ) : (
                  <CartoonAvatar id={(photoUrl && photoUrl.startsWith("av_")) ? photoUrl : getAnimatedAvatar(name, gender)} className="h-full w-full " />
                )}
              </div>
              <span className="absolute -bottom-1 right-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow">Live</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAvatars(!showAvatars)}
              className="mt-3 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-600 ring-1 ring-emerald-200 hover:bg-emerald-100 transition"
            >
              🌿 പ്രൊഫൈൽ തീം മാറ്റുക
            </button>
            {showAvatars && (
              <div className="mt-3 grid grid-cols-4 gap-2.5 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
                {AVATAR_STYLES.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={async () => {
                      setPhotoUrl(av.id);
                      setShowAvatars(false);
                      await supabase.from("profiles").update({ photo_url: av.id }).eq("id", userId);
                    }}
                    className={`h-14 w-14 overflow-hidden rounded-full border-2 transition hover:scale-105 ${photoUrl === av.id ? "border-emerald-500 ring-2 ring-emerald-300" : "border-white"}`}
                  >
                    <CartoonAvatar id={av.id} className="h-full w-full" />
                  </button>
                ))}
              </div>
            )}
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900">{name}{age ? `, ${age}` : ""}</h1>
            {district && <p className="mt-1 text-sm font-medium text-slate-500">{district}</p>}
            {bio && <p className="mt-4 text-sm text-slate-600">{bio}</p>}
            {interests.length > 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {interests.map((item) => <span key={item} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600">{item}</span>)}
              </div>
            )}
          </div>

          {gender === "woman" ? (
            <div className="mt-5 grid grid-cols-2 gap-3 text-left">
              <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-emerald-100">
                <p className="text-xs font-extrabold text-emerald-600">💬 100% സൗജന്യ ചാറ്റ്</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">കോയിനുകളൊന്നും ചെലവാക്കാതെ തന്നെ പരിധിയില്ലാതെ ചാറ്റ് ചെയ്യാം.</p>
              </div>
              <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-pink-100">
                <p className="text-xs font-extrabold text-pink-600">🔒 കർശന സുരക്ഷ</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">ലൈവ് സെൽഫി വെരിഫിക്കേഷൻ വഴി വ്യാജ അക്കൗണ്ടുകളെ തടയുന്നു.</p>
              </div>
              <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-emerald-100">
                <p className="text-xs font-extrabold text-emerald-600">💰 വരുമാന അവസരം</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">കോളുകളിലൂടെയും ഗിഫ്റ്റുകളിലൂടെയും മികച്ച വരുമാനം നേടാം.</p>
              </div>
              <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-amber-100">
                <p className="text-xs font-extrabold text-amber-600">🏦 24 മണിക്കൂറിൽ UPI</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">വാലറ്റിലെ തുക നേരിട്ട് നിങ്ങളുടെ ബാങ്ക് അക്കൗണ്ടിലേക്ക് പിൻവലിക്കാം.</p>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 text-left">
              <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-sky-100">
                <p className="text-xs font-extrabold text-sky-600">✅ 100% വെരിഫൈഡ്</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">ലൈവ് സെൽഫി പരിശോധന പൂർത്തിയാക്കിയ യഥാർത്ഥ പ്രൊഫൈലുകൾ മാത്രം.</p>
              </div>
              <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-amber-100">
                <p className="text-xs font-extrabold text-amber-600">📞 കണക്ട് ആയാൽ മാത്രം</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">മറുതലയ്ക്കൽ കോൾ എടുത്താൽ മാത്രമേ കോയിൻ കുറയുകയുള്ളൂ.</p>
              </div>
              <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-emerald-100">
                <p className="text-xs font-extrabold text-emerald-600">🎁 ചാറ്റ് & ഗിഫ്റ്റുകൾ</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">ഇഷ്ടപ്പെട്ടവരുമായി നേരിട്ട് സംസാരിക്കാനും ഗിഫ്റ്റുകൾ അയക്കാനും സാധിക്കും.</p>
              </div>
              <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-indigo-100">
                <p className="text-xs font-extrabold text-indigo-600">🎙️ ക്ലബ്ബുകൾ & AI സഹായം</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">പുതിയ സൗഹൃദങ്ങൾക്കായി ലൈവ് ക്ലബ്ബുകളും 24/7 AI സപ്പോർട്ടും.</p>
              </div>
            </div>
          )}
        </div>
      ) : (
      <div className="mx-auto max-w-lg px-5 py-8">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {existing ? 'Edit profile' : 'Create your profile'}
          </h1>
          <p className="mt-1 text-slate-500">Show Kerala the real you.</p>
        </header>

        <form onSubmit={save} className="space-y-5">
          <div className="flex flex-col items-center gap-3 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-emerald-100">
            <button
              type="button"
              onClick={async () => {
              if (photoUnlocked) {
                fileRef.current?.click();
                return;
              }
              const bal = Number((existing as any)?.earnings ?? 0);
              if (bal >= 99) {
                await supabase.from("profiles").update({ earnings: bal - 99 }).eq("id", userId);
                setPhotoUnlocked(true);
                fileRef.current?.click();
              } else if (onOpenWallet) {
                onOpenWallet();
              } else {
                alert("Real Photo Upload is a VIP feature! Please add ₹99 to your wallet to unlock.");
              }
            }}
              className="group relative h-28 w-28 overflow-hidden rounded-full ring-4 ring-emerald-200 transition hover:ring-emerald-400"
            >
              {photoUrl ? (
                photoUrl.startsWith("http") || photoUrl.startsWith("data:") || photoUrl.startsWith("/") ? (
                  <img src={photoUrl} alt="Profile" onError={() => setPhotoUrl(null)} className="h-full w-full object-cover" />
                ) : (
                  <CartoonAvatar id={photoUrl} className="h-full w-full" />
                )
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-emerald-100">
                  <Camera className="h-9 w-9 text-emerald-400" />
                </div>
              )}
              {photoBusy && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <Loader2 className="h-7 w-7 animate-spin text-white" />
                </div>
              )}
              <div className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white shadow group-hover:bg-emerald-600">
                <Camera className="h-4.5 w-4.5" />
              </div>
            </button>
            <p className="text-sm text-slate-500">Add a photo or pick an animated avatar below</p>
            <div className="grid grid-cols-4 gap-2.5 pt-1">
              {AVATAR_STYLES.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setPhotoUrl(av.id)}
                  className={`h-14 w-14 overflow-hidden rounded-full border-2 transition hover:scale-105 ${photoUrl === av.id ? "border-emerald-500 ring-2 ring-emerald-300" : "border-slate-200"}`}
                >
                  <CartoonAvatar id={av.id} className="h-full w-full" />
                </button>
              ))}
            </div>
            {errors.photo && <p className="text-sm font-medium text-red-600">{errors.photo}</p>}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handlePhoto(f);
                e.target.value = '';
              }}
            />
          </div>

          <div className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-emerald-100">
            <Field label="Name">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className={inputClass}
              />
              {errors.name && (
                <p className="mt-1 text-sm font-medium text-red-600">{errors.name}</p>
              )}
            </Field>

            <Field label="Age">
              <input
                type="number"
                required
                min={18}
                max={100}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="18–100"
                className={inputClass}
              />
              {errors.age && (
                <p className="mt-1 text-sm font-medium text-red-600">{errors.age}</p>
              )}
            </Field>

            <div>
              <span className="mb-1.5 block text-sm font-semibold text-slate-700">Gender</span>
              <div className="grid grid-cols-3 gap-2">
                {GENDERS.map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setGender(g.value)}
                    className={`rounded-xl border py-2.5 text-sm font-bold transition active:scale-95 ${
                      gender === g.value
                        ? 'border-emerald-500 bg-emerald-500 text-white shadow'
                        : 'border-slate-200 text-slate-600 hover:border-emerald-300'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <Field label="District">
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className={`${inputClass} ${district ? '' : 'text-slate-400'}`}
              >
                <option value="">Choose your district</option>
                {KERALA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Bio">
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Sadhya enthusiast, long beach walks, and a sucker for Malayalam playlists…"
                className={`${inputClass} resize-none`}
              />
              <span className="mt-1 block text-right text-xs text-slate-400">
                {bio.length}/500
              </span>
            </Field>

            <div>
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Interests <span className="font-normal text-slate-400">(pick up to 6)</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((item) => (
                  <Chip
                    key={item}
                    label={item}
                    selected={interests.includes(item)}
                    onClick={() => toggleInterest(item)}
                  />
                ))}
              </div>
            </div>
          </div>
          {(gender === 'man' || gender === 'woman') && !isSelfieVerified && (
            <LiveSelfieVerification
              expectedGender={gender}
              userId={userId}
              onVerified={({ verified }) => {
                if (verified) setIsSelfieVerified(true);
              }}
            />
          )}

          {isSelfieVerified && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-700 text-center">
              ✓ ലൈവ് മുഖപരിശോധനയും ഓഡിയോ പരിശോധനയും വിജയകരമായി പൂർത്തിയായി!
            </div>
          )}
          {errors.form && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {errors.form}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-orange-500 py-4 font-bold text-white shadow-lg shadow-emerald-500/30 transition hover:shadow-xl active:scale-[0.98] disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Check className="h-5 w-5" />
            )}
            {existing ? 'Save changes' : 'Start swiping'}
          </button>
        </form>
        <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-slate-500">
          <button type="button" onClick={() => setLegalTab("terms")} className="hover:text-emerald-500 underline">Terms</button>
          <button type="button" onClick={() => setLegalTab("privacy")} className="hover:text-emerald-500 underline">Privacy Policy</button>
          <button type="button" onClick={() => setLegalTab("guidelines")} className="hover:text-emerald-500 underline">Guidelines</button>
          <button type="button" onClick={() => setLegalTab("safety")} className="hover:text-emerald-500 underline">Safety</button>
          <button type="button" onClick={() => setLegalTab("refund")} className="hover:text-emerald-500 underline">Refund Policy</button>
          <button type="button" onClick={() => setLegalTab("contact")} className="hover:text-emerald-500 underline">Contact Us</button>
        </div>
        {legalTab && <LegalModal tab={legalTab} onSelectTab={setLegalTab} onClose={() => setLegalTab(null)} />}
      </div>
      )}
    </div>
  );
}
