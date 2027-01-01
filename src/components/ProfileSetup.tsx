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
  { id: "av_0", bg: "#ffe4e6", skin: "#f8c8a0", hair: "#27272a", style: "long", shirt: "#e11d48", bindi: true },
  { id: "av_1", bg: "#ffedd5", skin: "#eab38f", hair: "#3f2e21", style: "bun", shirt: "#ea580c", bindi: true },
  { id: "av_2", bg: "#fce7f3", skin: "#fad2b4", hair: "#18181b", style: "long", shirt: "#db2777", bindi: true },
  { id: "av_3", bg: "#e0e7ff", skin: "#e2a77f", hair: "#1e1b4b", style: "bun", shirt: "#4f46e5", bindi: false },
  { id: "av_4", bg: "#dbeafe", skin: "#e0ac69", hair: "#18181b", style: "short", shirt: "#2563eb", glasses: false },
  { id: "av_5", bg: "#fef3c7", skin: "#d49a6a", hair: "#27272a", style: "short", shirt: "#d97706", glasses: true },
  { id: "av_6", bg: "#dcfce7", skin: "#eab68c", hair: "#1c1917", style: "short", shirt: "#059669", glasses: false },
  { id: "av_7", bg: "#f3e8ff", skin: "#c68642", hair: "#09090b", style: "short", shirt: "#7c3aed", glasses: true },
];

function CartoonAvatar({ id, className = "" }: { id: string; className?: string }) {
  const a = AVATAR_STYLES.find((x) => x.id === id) || AVATAR_STYLES[0];
  return (
    <svg viewBox="0 0 100 100" className={className}>
      <rect width="100" height="100" fill={a.bg} />
      {a.style === "long" && <path d="M24 55 C24 22 76 22 76 55 L78 88 L22 88 Z" fill={a.hair} />}
      {a.style === "bun" && <><circle cx="50" cy="20" r="11" fill={a.hair} /><path d="M26 52 C26 24 74 24 74 52 Z" fill={a.hair} /></>}
      {a.style === "short" && <path d="M27 46 C27 22 73 22 73 46 Z" fill={a.hair} />}
      <path d="M24 96 C24 76 76 76 76 96 Z" fill={a.shirt} />
      <rect x="43" y="63" width="14" height="14" rx="6" fill={a.skin} />
      <circle cx="50" cy="48" r="20" fill={a.skin} />
      {a.style === "long" && <path d="M28 45 Q50 24 72 45 Q65 34 50 36 Q35 34 28 45 Z" fill={a.hair} />}
      {a.style === "bun" && <path d="M28 45 Q50 26 72 45 Q62 35 50 36 Q38 35 28 45 Z" fill={a.hair} />}
      {a.style === "short" && <path d="M27 44 Q42 26 73 42 Q64 25 46 26 Q32 27 27 44 Z" fill={a.hair} />}
      <circle cx="43" cy="47" r="2.4" fill="#1e293b" />
      <circle cx="57" cy="47" r="2.4" fill="#1e293b" />
      <circle cx="38" cy="53" r="3" fill="#fb7185" opacity="0.45" />
      <circle cx="62" cy="53" r="3" fill="#fb7185" opacity="0.45" />
      <path d="M44 55 Q50 61 56 55" stroke="#be123c" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {a.bindi && <circle cx="50" cy="41.5" r="1.6" fill="#be123c" />}
      {a.glasses && (
        <g stroke="#1e293b" strokeWidth="1.8" fill="none">
          <rect x="36" y="43" width="11" height="7" rx="2" />
          <rect x="53" y="43" width="11" height="7" rx="2" />
          <line x1="47" y1="46" x2="53" y2="46" />
        </g>
      )}
    </svg>
  );
}

const getAnimatedAvatar = (name: string, gender: string) => {
  const idx = (name || "a").split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 4;
  return gender === "man" ? `av_${4 + idx}` : `av_${idx}`;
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
  onDone: () => void;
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
      const { error } = await supabase
        .from('profiles')
        .upsert(payload, { onConflict: 'id' })
        .select()
        .maybeSingle();
      if (error) throw error;
      if (existing) setIsEditing(false); else onDone();
    } catch (err) {
      setErrors({
        form: JSON.stringify(err) + ' - ' + String(err),
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh bg-gradient-to-b from-rose-50 to-orange-50">
      {existing && <ProfileTopAndDrawer name={name} district={district} earnings={Number((existing as any)?.earnings ?? 0)} coins={Number((existing as any)?.coins ?? 0)} onOpenWallet={onOpenWallet} onOpenLegal={setLegalTab} onEditProfile={() => setIsEditing(true)} />}
      {existing && !isEditing ? (
        <div className="mx-auto max-w-lg px-5 py-8">
          <div className="flex flex-col items-center rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-rose-100">
            <div className="relative">
              <div className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-rose-400 via-amber-400 to-pink-500 opacity-75 blur-sm animate-pulse"></div>
              <div className="relative h-28 w-28 overflow-hidden rounded-full ring-4 ring-white bg-rose-100 flex items-center justify-center shadow-md">
                {(photoUrl && photoUrl.startsWith("http") && !photoUrl.includes("dicebear")) ? (
                  <img src={photoUrl} alt={name} className="h-full w-full object-cover" />
                ) : (
                  <CartoonAvatar id={(photoUrl && photoUrl.startsWith("av_")) ? photoUrl : getAnimatedAvatar(name, gender)} className="h-full w-full animate-[bounce_3s_infinite]" />
                )}
              </div>
              <span className="absolute -bottom-1 right-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow">Live</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAvatars(!showAvatars)}
              className="mt-3 rounded-full bg-rose-50 px-3.5 py-1 text-xs font-bold text-rose-600 ring-1 ring-rose-200 hover:bg-rose-100 transition"
            >
              ✨ അവതാർ മാറ്റുക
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
                    className={`h-14 w-14 overflow-hidden rounded-full border-2 transition hover:scale-105 ${photoUrl === av.id ? "border-rose-500 ring-2 ring-rose-300" : "border-white"}`}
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
                {interests.map((item) => <span key={item} className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">{item}</span>)}
              </div>
            )}
          </div>

          {gender === "woman" ? (
            <div className="mt-5 grid grid-cols-2 gap-3 text-left">
              <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-rose-100">
                <p className="text-xs font-extrabold text-rose-600">💬 100% സൗജന്യ ചാറ്റ്</p>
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
              <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-rose-100">
                <p className="text-xs font-extrabold text-rose-600">🎁 ചാറ്റ് & ഗിഫ്റ്റുകൾ</p>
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
          <div className="flex flex-col items-center gap-3 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-rose-100">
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
              className="group relative h-28 w-28 overflow-hidden rounded-full ring-4 ring-rose-200 transition hover:ring-rose-400"
            >
              {photoUrl ? (
                <img src={photoUrl} alt="Profile" onError={() => setPhotoUrl(null)} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-rose-100">
                  <Camera className="h-9 w-9 text-rose-400" />
                </div>
              )}
              {photoBusy && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <Loader2 className="h-7 w-7 animate-spin text-white" />
                </div>
              )}
              <div className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-rose-500 text-white shadow group-hover:bg-rose-600">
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
                  className={`h-14 w-14 overflow-hidden rounded-full border-2 transition hover:scale-105 ${photoUrl === av.id ? "border-rose-500 ring-2 ring-rose-300" : "border-slate-200"}`}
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

          <div className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-rose-100">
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
                        ? 'border-rose-500 bg-rose-500 text-white shadow'
                        : 'border-slate-200 text-slate-600 hover:border-rose-300'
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
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 py-4 font-bold text-white shadow-lg shadow-rose-500/30 transition hover:shadow-xl active:scale-[0.98] disabled:opacity-60"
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
          <button type="button" onClick={() => setLegalTab("terms")} className="hover:text-rose-500 underline">Terms</button>
          <button type="button" onClick={() => setLegalTab("privacy")} className="hover:text-rose-500 underline">Privacy Policy</button>
          <button type="button" onClick={() => setLegalTab("guidelines")} className="hover:text-rose-500 underline">Guidelines</button>
          <button type="button" onClick={() => setLegalTab("safety")} className="hover:text-rose-500 underline">Safety</button>
          <button type="button" onClick={() => setLegalTab("refund")} className="hover:text-rose-500 underline">Refund Policy</button>
          <button type="button" onClick={() => setLegalTab("contact")} className="hover:text-rose-500 underline">Contact Us</button>
        </div>
        {legalTab && <LegalModal tab={legalTab} onSelectTab={setLegalTab} onClose={() => setLegalTab(null)} />}
      </div>
      )}
    </div>
  );
}
