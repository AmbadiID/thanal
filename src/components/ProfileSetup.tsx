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

const AVATAR_CHOICES = [
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//w3.org%22%20viewBox%3D%220%200%20100%20100%22%3E%3Crect%20width%3D%22100%22%20height%3D%22100%22%20fill%3D%22%23ffe4e6%22/%3E%3Cpath%20d%3D%22M24%2055%20C24%2022%2076%2022%2076%2055%20L78%2088%20L22%2088%20Z%22%20fill%3D%22%2327272a%22/%3E%3Cpath%20d%3D%22M24%2096%20C24%2076%2076%2076%2076%2096%20Z%22%20fill%3D%22%23e11d48%22/%3E%3Crect%20x%3D%2243%22%20y%3D%2263%22%20width%3D%2214%22%20height%3D%2214%22%20rx%3D%226%22%20fill%3D%22%23f8c8a0%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2248%22%20r%3D%2220%22%20fill%3D%22%23f8c8a0%22/%3E%3Cpath%20d%3D%22M28%2045%20Q50%2024%2072%2045%20Q65%2034%2050%2036%20Q35%2034%2028%2045%20Z%22%20fill%3D%22%2327272a%22/%3E%3Ccircle%20cx%3D%2243%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2257%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2238%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Cpath%20d%3D%22M44%2055%20Q50%2061%2056%2055%22%20stroke%3D%22%23be123c%22%20stroke-width%3D%222.4%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2242%22%20r%3D%221.5%22%20fill%3D%22%23be123c%22/%3E%3C/svg%3E",
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//w3.org%22%20viewBox%3D%220%200%20100%20100%22%3E%3Crect%20width%3D%22100%22%20height%3D%22100%22%20fill%3D%22%23ffedd5%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2220%22%20r%3D%2211%22%20fill%3D%22%233f2e21%22/%3E%3Cpath%20d%3D%22M26%2052%20C26%2024%2074%2024%2074%2052%20Z%22%20fill%3D%22%233f2e21%22/%3E%3Cpath%20d%3D%22M24%2096%20C24%2076%2076%2076%2076%2096%20Z%22%20fill%3D%22%23ea580c%22/%3E%3Crect%20x%3D%2243%22%20y%3D%2263%22%20width%3D%2214%22%20height%3D%2214%22%20rx%3D%226%22%20fill%3D%22%23eab38f%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2248%22%20r%3D%2220%22%20fill%3D%22%23eab38f%22/%3E%3Cpath%20d%3D%22M28%2045%20Q50%2026%2072%2045%20Q62%2035%2050%2036%20Q38%2035%2028%2045%20Z%22%20fill%3D%22%233f2e21%22/%3E%3Ccircle%20cx%3D%2243%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2257%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2238%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Cpath%20d%3D%22M44%2055%20Q50%2061%2056%2055%22%20stroke%3D%22%23be123c%22%20stroke-width%3D%222.4%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2242%22%20r%3D%221.5%22%20fill%3D%22%23be123c%22/%3E%3C/svg%3E",
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//w3.org%22%20viewBox%3D%220%200%20100%20100%22%3E%3Crect%20width%3D%22100%22%20height%3D%22100%22%20fill%3D%22%23fce7f3%22/%3E%3Cpath%20d%3D%22M24%2055%20C24%2022%2076%2022%2076%2055%20L78%2088%20L22%2088%20Z%22%20fill%3D%22%2318181b%22/%3E%3Cpath%20d%3D%22M24%2096%20C24%2076%2076%2076%2076%2096%20Z%22%20fill%3D%22%23db2777%22/%3E%3Crect%20x%3D%2243%22%20y%3D%2263%22%20width%3D%2214%22%20height%3D%2214%22%20rx%3D%226%22%20fill%3D%22%23fad2b4%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2248%22%20r%3D%2220%22%20fill%3D%22%23fad2b4%22/%3E%3Cpath%20d%3D%22M28%2045%20Q50%2024%2072%2045%20Q65%2034%2050%2036%20Q35%2034%2028%2045%20Z%22%20fill%3D%22%2318181b%22/%3E%3Ccircle%20cx%3D%2243%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2257%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2238%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Cpath%20d%3D%22M44%2055%20Q50%2061%2056%2055%22%20stroke%3D%22%23be123c%22%20stroke-width%3D%222.4%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22/%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2256%22%20r%3D%222.5%22%20fill%3D%22%23facc15%22/%3E%3Ccircle%20cx%3D%2270%22%20cy%3D%2256%22%20r%3D%222.5%22%20fill%3D%22%23facc15%22/%3E%3C/svg%3E",
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//w3.org%22%20viewBox%3D%220%200%20100%20100%22%3E%3Crect%20width%3D%22100%22%20height%3D%22100%22%20fill%3D%22%23e0e7ff%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2220%22%20r%3D%2211%22%20fill%3D%22%231e1b4b%22/%3E%3Cpath%20d%3D%22M26%2052%20C26%2024%2074%2024%2074%2052%20Z%22%20fill%3D%22%231e1b4b%22/%3E%3Cpath%20d%3D%22M24%2096%20C24%2076%2076%2076%2076%2096%20Z%22%20fill%3D%22%234f46e5%22/%3E%3Crect%20x%3D%2243%22%20y%3D%2263%22%20width%3D%2214%22%20height%3D%2214%22%20rx%3D%226%22%20fill%3D%22%23e2a77f%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2248%22%20r%3D%2220%22%20fill%3D%22%23e2a77f%22/%3E%3Cpath%20d%3D%22M28%2045%20Q50%2026%2072%2045%20Q62%2035%2050%2036%20Q38%2035%2028%2045%20Z%22%20fill%3D%22%231e1b4b%22/%3E%3Ccircle%20cx%3D%2243%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2257%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2238%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Cpath%20d%3D%22M44%2055%20Q50%2061%2056%2055%22%20stroke%3D%22%23be123c%22%20stroke-width%3D%222.4%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22/%3E%3C/svg%3E",
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//w3.org%22%20viewBox%3D%220%200%20100%20100%22%3E%3Crect%20width%3D%22100%22%20height%3D%22100%22%20fill%3D%22%23dbeafe%22/%3E%3Cpath%20d%3D%22M27%2046%20C27%2022%2073%2022%2073%2046%20Z%22%20fill%3D%22%2318181b%22/%3E%3Cpath%20d%3D%22M24%2096%20C24%2076%2076%2076%2076%2096%20Z%22%20fill%3D%22%232563eb%22/%3E%3Crect%20x%3D%2243%22%20y%3D%2263%22%20width%3D%2214%22%20height%3D%2214%22%20rx%3D%226%22%20fill%3D%22%23e0ac69%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2248%22%20r%3D%2220%22%20fill%3D%22%23e0ac69%22/%3E%3Cpath%20d%3D%22M27%2044%20Q42%2026%2073%2042%20Q64%2025%2046%2026%20Q32%2027%2027%2044%20Z%22%20fill%3D%22%2318181b%22/%3E%3Ccircle%20cx%3D%2243%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2257%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2238%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Cpath%20d%3D%22M44%2055%20Q50%2061%2056%2055%22%20stroke%3D%22%23be123c%22%20stroke-width%3D%222.4%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22/%3E%3C/svg%3E",
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//w3.org%22%20viewBox%3D%220%200%20100%20100%22%3E%3Crect%20width%3D%22100%22%20height%3D%22100%22%20fill%3D%22%23fef3c7%22/%3E%3Cpath%20d%3D%22M27%2046%20C27%2022%2073%2022%2073%2046%20Z%22%20fill%3D%22%2327272a%22/%3E%3Cpath%20d%3D%22M24%2096%20C24%2076%2076%2076%2076%2096%20Z%22%20fill%3D%22%23d97706%22/%3E%3Crect%20x%3D%2243%22%20y%3D%2263%22%20width%3D%2214%22%20height%3D%2214%22%20rx%3D%226%22%20fill%3D%22%23d49a6a%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2248%22%20r%3D%2220%22%20fill%3D%22%23d49a6a%22/%3E%3Cpath%20d%3D%22M27%2044%20Q42%2026%2073%2042%20Q64%2025%2046%2026%20Q32%2027%2027%2044%20Z%22%20fill%3D%22%2327272a%22/%3E%3Ccircle%20cx%3D%2243%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2257%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2238%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Cpath%20d%3D%22M44%2055%20Q50%2061%2056%2055%22%20stroke%3D%22%23be123c%22%20stroke-width%3D%222.4%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22/%3E%3Crect%20x%3D%2236%22%20y%3D%2243%22%20width%3D%2211%22%20height%3D%227%22%20rx%3D%222%22%20fill%3D%22none%22%20stroke%3D%22%231e293b%22%20stroke-width%3D%221.8%22/%3E%3Crect%20x%3D%2253%22%20y%3D%2243%22%20width%3D%2211%22%20height%3D%227%22%20rx%3D%222%22%20fill%3D%22none%22%20stroke%3D%22%231e293b%22%20stroke-width%3D%221.8%22/%3E%3Cline%20x1%3D%2247%22%20y1%3D%2246%22%20x2%3D%2253%22%20y2%3D%2246%22%20stroke%3D%22%231e293b%22%20stroke-width%3D%221.8%22/%3E%3C/svg%3E",
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//w3.org%22%20viewBox%3D%220%200%20100%20100%22%3E%3Crect%20width%3D%22100%22%20height%3D%22100%22%20fill%3D%22%23dcfce7%22/%3E%3Cpath%20d%3D%22M27%2046%20C27%2022%2073%2022%2073%2046%20Z%22%20fill%3D%22%231c1917%22/%3E%3Cpath%20d%3D%22M24%2096%20C24%2076%2076%2076%2076%2096%20Z%22%20fill%3D%22%23059669%22/%3E%3Crect%20x%3D%2243%22%20y%3D%2263%22%20width%3D%2214%22%20height%3D%2214%22%20rx%3D%226%22%20fill%3D%22%23eab68c%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2248%22%20r%3D%2220%22%20fill%3D%22%23eab68c%22/%3E%3Cpath%20d%3D%22M27%2044%20Q42%2026%2073%2042%20Q64%2025%2046%2026%20Q32%2027%2027%2044%20Z%22%20fill%3D%22%231c1917%22/%3E%3Ccircle%20cx%3D%2243%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2257%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2238%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Cpath%20d%3D%22M44%2055%20Q50%2061%2056%2055%22%20stroke%3D%22%23be123c%22%20stroke-width%3D%222.4%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22/%3E%3C/svg%3E",
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//w3.org%22%20viewBox%3D%220%200%20100%20100%22%3E%3Crect%20width%3D%22100%22%20height%3D%22100%22%20fill%3D%22%23f3e8ff%22/%3E%3Cpath%20d%3D%22M27%2046%20C27%2022%2073%2022%2073%2046%20Z%22%20fill%3D%22%2309090b%22/%3E%3Cpath%20d%3D%22M24%2096%20C24%2076%2076%2076%2076%2096%20Z%22%20fill%3D%22%237c3aed%22/%3E%3Crect%20x%3D%2243%22%20y%3D%2263%22%20width%3D%2214%22%20height%3D%2214%22%20rx%3D%226%22%20fill%3D%22%23c68642%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2248%22%20r%3D%2220%22%20fill%3D%22%23c68642%22/%3E%3Cpath%20d%3D%22M27%2044%20Q42%2026%2073%2042%20Q64%2025%2046%2026%20Q32%2027%2027%2044%20Z%22%20fill%3D%22%2309090b%22/%3E%3Ccircle%20cx%3D%2243%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2257%22%20cy%3D%2247%22%20r%3D%222.3%22%20fill%3D%22%231e293b%22/%3E%3Ccircle%20cx%3D%2238%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%2253%22%20r%3D%223%22%20fill%3D%22%23fb7185%22%20opacity%3D%220.45%22/%3E%3Cpath%20d%3D%22M44%2055%20Q50%2061%2056%2055%22%20stroke%3D%22%23be123c%22%20stroke-width%3D%222.4%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22/%3E%3C/svg%3E",
];

const getAnimatedAvatar = (name: string, gender: string) => {
  const idx = (name || "a").split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 4;
  return gender === "man" ? AVATAR_CHOICES[4 + idx] : AVATAR_CHOICES[idx];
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
                <img src={(photoUrl && !photoUrl.includes("dicebear")) ? photoUrl : getAnimatedAvatar(name, gender)} alt={name} className="h-full w-full object-cover animate-[bounce_3s_infinite]" />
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
                {AVATAR_CHOICES.map((av, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={async () => {
                      setPhotoUrl(av);
                      setShowAvatars(false);
                      await supabase.from("profiles").update({ photo_url: av }).eq("id", userId);
                    }}
                    className={`h-14 w-14 overflow-hidden rounded-full border-2 transition hover:scale-105 ${photoUrl === av ? "border-rose-500 ring-2 ring-rose-300" : "border-white"}`}
                  >
                    <img src={av} alt="Avatar" className="h-full w-full object-cover" />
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
              {AVATAR_CHOICES.map((av, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPhotoUrl(av)}
                  className={`h-14 w-14 overflow-hidden rounded-full border-2 transition hover:scale-105 ${photoUrl === av ? "border-rose-500 ring-2 ring-rose-300" : "border-slate-200"}`}
                >
                  <img src={av} alt="Avatar" className="h-full w-full object-cover" />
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
