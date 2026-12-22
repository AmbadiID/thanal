import { useEffect, useState } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Match, Profile } from '@/lib/supabase';

export interface MatchWithProfile extends Match {
  profile: Pick<
    Profile,
    'id' | 'name' | 'age' | 'district' | 'bio' | 'interests' | 'photo_url'
  >;
}

type MatchRow = Match & {
  other: Match['user_a'] | Match['user_b'];
};

export default function Matches({
  me,
  onOpenChat,
}: {
  me: Profile;
  onOpenChat: (match: MatchWithProfile) => void;
}) {
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [profiles, setProfiles] = useState<Map<string, MatchWithProfile['profile']>>(
    new Map(),
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .or(`user_a.eq.${me.id},user_b.eq.${me.id}`)
        .order('created_at', { ascending: false });
      if (cancelled) return;
      if (error || !data) {
        setMatches([]);
        setLoading(false);
        return;
      }
      const rows = data as MatchRow[];
      setMatches(rows);
      const otherIds = rows.map((m) => (m.user_a === me.id ? m.user_b : m.user_a));
      if (otherIds.length > 0) {
        const { data: profs } = await supabase
          .from('profiles')
          .select('id, name, age, district, bio, interests, photo_url')
          .in('id', otherIds);
        if (cancelled) return;
        const map = new Map(
          ((profs ?? []) as MatchWithProfile['profile'][]).map((p) => [p.id, p]),
        );
        setProfiles(map);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [me.id]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-rose-200 border-t-rose-500" />
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
        <Heart className="h-14 w-14 text-rose-300" />
        <p className="font-bold text-slate-700">No matches yet</p>
        <p className="text-sm text-slate-500">
          Keep swiping in Discover — when someone likes you back, they'll show up here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-2">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Matches</h2>
      </div>
      <div className="mt-4 space-y-3 px-5 pb-4">
        {matches.map((m) => {
          const otherId = m.user_a === me.id ? m.user_b : m.user_a;
          const p = profiles.get(otherId);
          if (!p) return null;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onOpenChat({ ...m, profile: p })}
              className="flex w-full items-center gap-4 rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-rose-100 transition hover:ring-rose-300 active:scale-[0.98]"
            >
              {p.photo_url ? (
                <img
                  src={p.photo_url}
                  alt={p.name}
                  className="h-14 w-14 rounded-full object-cover ring-2 ring-rose-200"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-200 text-xl font-bold text-rose-700">
                  {p.name.charAt(0)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-slate-900">
                  {p.name}, {p.age}
                </p>
                <p className="truncate text-sm text-slate-500">{p.district}, Kerala</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow">
                <MessageCircle className="h-5 w-5 fill-current" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
