import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import type { Profile } from "./supabase";

export function useProfile(userId: string | undefined) {
  const [profile, setProfileState] = useState<Profile | null>(() => {
    if (!userId) return null;
    try {
      const cached = localStorage.getItem(`thanal_prof_${userId}`);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(!!userId);

  const setProfile = (p: Profile | null) => {
    setProfileState(p);
    if (userId) {
      try {
        if (p) localStorage.setItem(`thanal_prof_${userId}`, JSON.stringify(p));
        else localStorage.removeItem(`thanal_prof_${userId}`);
      } catch {}
    }
  };

  useEffect(() => {
    if (!userId) {
      setProfileState(null);
      setLoading(false);
      return;
    }
    let active = true;
    try {
      const cached = localStorage.getItem(`thanal_prof_${userId}`);
      if (cached) {
        setProfileState(JSON.parse(cached));
        setLoading(false);
      } else {
        setLoading(true);
      }
    } catch {
      setLoading(true);
    }

    supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) {
          setProfile(data as Profile);
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  return { profile, loading, setProfile };
}
