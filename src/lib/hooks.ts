import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import type { Profile } from "./supabase";

export function getSavedProfile(userId?: string): Profile | null {
  try {
    if (userId) {
      const p = localStorage.getItem(`thanal_prof_${userId}`);
      if (p) return JSON.parse(p);
    }
    const last = localStorage.getItem("thanal_last_profile");
    if (last) {
      const parsed = JSON.parse(last);
      if (!userId || parsed.id === userId) return parsed;
    }
  } catch {}
  return null;
}

export function saveProfileLocally(p: Profile | null, userId?: string) {
  try {
    if (p && p.id) {
      localStorage.setItem(`thanal_prof_${p.id}`, JSON.stringify(p));
      localStorage.setItem("thanal_last_profile", JSON.stringify(p));
    } else if (userId) {
      localStorage.removeItem(`thanal_prof_${userId}`);
      localStorage.removeItem("thanal_last_profile");
    }
  } catch {}
}

export function useProfile(userId: string | undefined) {
  const [profile, setProfileState] = useState<Profile | null>(() => getSavedProfile(userId));
  const [loading, setLoading] = useState<boolean>(() => (userId ? !getSavedProfile(userId) : false));

  const setProfile = (p: Profile | null) => {
    setProfileState(p);
    saveProfileLocally(p, userId);
  };

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    let active = true;
    const cached = getSavedProfile(userId);
    if (cached) {
      setProfileState(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }

    // Failsafe timeout: NEVER let spinner hang for more than 2.5 seconds
    const timer = setTimeout(() => {
      if (active) setLoading(false);
    }, 2500);

    supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        clearTimeout(timer);
        if (!error && data) {
          setProfile(data as Profile);
        }
        setLoading(false);
      });

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [userId]);

  return { profile, loading, setProfile };
}

export async function uploadProfilePhoto(userId: string, file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
  if (error) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  return data.publicUrl;
}
