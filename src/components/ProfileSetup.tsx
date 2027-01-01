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
        photo_url: photoUrl,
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
            <div className="h-28 w-28 overflow-hidden rounded-full ring-4 ring-rose-200 bg-rose-100 flex items-center justify-center">
              {photoUrl ? <img src={photoUrl} alt={name} className="h-full w-full object-cover" /> : <Camera className="h-10 w-10 text-rose-400" />}
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900">{name}{age ? `, ${age}` : ""}</h1>
            {district && <p className="mt-1 text-sm font-medium text-slate-500">{district}</p>}
            {bio && <p className="mt-4 text-sm text-slate-600">{bio}</p>}
            {interests.length > 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {interests.map((item) => <span key={item} className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">{item}</span>)}
              </div>
            )}
          </div>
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
            <p className="text-sm text-slate-500">Add a clear, friendly photo</p>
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
