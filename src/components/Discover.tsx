import { ProfileAvatar } from "./ScenicAvatar";
import { useEffect, useState } from 'react';
import { Heart, X, MapPin, Sparkles, Frown } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/supabase';

type FeedProfile = Pick<
  Profile,
  'id' | 'name' | 'age' | 'gender' | 'district' | 'bio' | 'interests' | 'photo_url'
>;

export default function Discover({ me }: { me: Profile }) {
  const [feed, setFeed] = useState<FeedProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [likeBusy, setLikeBusy] = useState(false);
  const [matchPopup, setMatchPopup] = useState<FeedProfile | null>(null);
  const [swipeAnim, setSwipeAnim] = useState<'like' | 'pass' | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select(
          'id, name, age, gender, district, bio, interests, photo_url',
        )
        .neq('id', me.id);
      if (cancelled) return;
      if (!error && data) {
        const mine = me.gender === 'woman' ? 'man' : me.gender === 'man' ? 'woman' : null;
        let rows = data as FeedProfile[];
        if (mine) rows = rows.filter((p) => p.gender === mine);
        // skip people I already swiped
        const { data: swiped } = await supabase
          .from('swipes')
          .select('swipee_id')
          .eq('swiper_id', me.id);
        if (cancelled) return;
        const seen = new Set((swiped ?? []).map((s) => s.swipee_id));
        rows = rows.filter((p) => !seen.has(p.id));
        setFeed(rows);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [me.id, me.gender]);

  async function decide(direction: 'like' | 'pass') {
    const target = feed[0];
    if (!target || likeBusy) return;
    setLikeBusy(true);
    setSwipeAnim(direction);
    const { data: matchRow, error } = await supabase
      .from('swipes')
      .insert({ swiper_id: me.id, swipee_id: target.id, direction })
      .select('id');
    if (!error) {
      if (direction === 'like') {
        // check whether a match was created for this pair
        const other = target.id;
        const low = me.id < other ? me.id : other;
        const high = me.id < other ? other : me.id;
        const { data: m } = await supabase
          .from('matches')
          .select('id')
          .eq('user_a', low)
          .eq('user_b', high)
          .maybeSingle();
        if (m) setMatchPopup(target);
      }
      setFeed((f) => f.slice(1));
    }
    setTimeout(() => {
      setSwipeAnim(null);
      setLikeBusy(false);
    }, 280);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-2">
        <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900">
          <Sparkles className="h-6 w-6 text-emerald-500" />
          Discover
        </h2>
      </div>

      <div className="relative mx-auto mt-4 w-full max-w-md flex-1 px-5 pb-3">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-500" />
          </div>
        ) : feed.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <Frown className="h-14 w-14 text-emerald-300" />
            <div>
              <p className="font-bold text-slate-700">You're all caught up</p>
              <p className="mt-1 text-sm text-slate-500">
                No new profiles right now. Check back soon — new Malayalis join every day.
              </p>
            </div>
          </div>
        ) : (
          feed
            .slice(0, 2)
            .reverse()
            .map((p, idx) => {
              const isTop = idx === 0;
              return (
                <div
                  key={p.id}
                  className={`absolute inset-x-5 bottom-3 top-0 ${
                    isTop && swipeAnim
                      ? swipeAnim === 'like'
                        ? 'pointer-events-none translate-x-32 rotate-12 opacity-0 transition duration-300'
                        : 'pointer-events-none -translate-x-32 -rotate-12 opacity-0 transition duration-300'
                      : ''
                  }`}
                  style={!isTop ? { transform: 'scale(0.96) translateY(8px)' } : undefined}
                >
                  <div
                    className={`h-full overflow-hidden rounded-3xl bg-white shadow-xl shadow-emerald-900/10 ring-1 ring-emerald-100 ${
                      isTop ? 'transition duration-300' : ''
                    } ${!isTop ? 'pointer-events-none' : ''}`}
                  >
                    {p.photo_url ? (
                      <ProfileAvatar name={p.name} photoUrl={p.photo_url} 
                        alt={p.name}
                        className="h-[62%] w-full object-cover"
                       />
                    ) : (
                      <div className="flex h-[62%] w-full items-center justify-center bg-gradient-to-br from-emerald-200 to-orange-200">
                        <span className="text-6xl font-extrabold text-emerald-600/70">
                          {p.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div className="space-y-2 p-4">
                      <div className="flex items-baseline gap-2">
                        <h3 className="truncate text-2xl font-extrabold text-slate-900">
                          {p.name}
                        </h3>
                        <span className="text-lg font-semibold text-slate-500">{p.age}</span>
                      </div>
                      <p className="flex items-center gap-1 text-sm font-medium text-slate-500">
                        <MapPin className="h-4 w-4 text-emerald-400" />
                        {p.district}, Kerala
                      </p>
                      {p.bio && (
                        <p className="line-clamp-2 text-sm text-slate-600">{p.bio}</p>
                      )}
                      {p.interests?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {p.interests.slice(0, 3).map((i) => (
                            <span
                              key={i}
                              className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700"
                            >
                              {i}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
        )}
      </div>

      {feed.length > 0 && (
        <div className="safe-bottom flex items-center justify-center gap-8 px-5 pb-2">
          <button
            type="button"
            aria-label="Pass"
            disabled={likeBusy}
            onClick={() => decide('pass')}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-slate-500 shadow-lg ring-1 ring-slate-200 transition hover:bg-slate-50 hover:text-slate-600 active:scale-90 disabled:opacity-50"
          >
            <X className="h-8 w-8" strokeWidth={2.5} />
          </button>
          <button
            type="button"
            aria-label="Like"
            disabled={likeBusy}
            onClick={() => decide('like')}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-orange-500 text-white shadow-lg shadow-emerald-500/40 transition hover:shadow-xl active:scale-90 disabled:opacity-50"
          >
            <Heart className="h-8 w-8 fill-current" />
          </button>
        </div>
      )}

      {matchPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-900/60 p-6 backdrop-blur-sm">
          <div className="animate-pop-in w-full max-w-sm rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-orange-500 p-8 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white/20">
              <Heart className="h-10 w-10 animate-heart-burst fill-white text-white" />
            </div>
            <h3 className="text-3xl font-extrabold text-white">It's a match!</h3>
            <p className="mt-2 text-emerald-100">
              You and {matchPopup.name} liked each other. Say a big hi!
            </p>
            {matchPopup.photo_url && (
              <ProfileAvatar name={matchPopup.name} photoUrl={matchPopup.photo_url} 
                alt={matchPopup.name}
                className="mx-auto mt-5 h-24 w-24 rounded-full object-cover ring-4 ring-white/60"
               />
            )}
            <button
              type="button"
              onClick={() => setMatchPopup(null)}
              className="mt-6 w-full rounded-xl bg-white py-3 font-bold text-emerald-600 shadow transition active:scale-95"
            >
              Keep swiping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
