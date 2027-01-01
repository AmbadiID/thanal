import { ProfileAvatar } from "./ScenicAvatar";
import React, { useEffect, useState } from 'react';
import { Clock, Shuffle, Plus, Check, PhoneCall } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/supabase';
import { Avatar, Spinner } from './ui';

type RecentUser = {
  id: string;
  name: string;
  district?: string;
  photo_url?: string | null;
  timeLabel: string;
  isOnline: boolean;
  isFriend: boolean;
  matchRow?: any;
};

export default function Recents({
  me,
  onlineIds = [],
  onRandomConnect,
  onOpenChat,
}: {
  me: Profile;
  onlineIds?: string[];
  onRandomConnect: () => void;
  onOpenChat: (match: any) => void;
}) {
  const [items, setItems] = useState<RecentUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const { data: matchData } = await supabase
          .from('matches')
          .select('*')
          .or(`user_a.eq.${me.id},user_b.eq.${me.id}`)
          .order('created_at', { ascending: false });

        const rows = matchData || [];
        const otherIds = rows.map((r: any) => (r.user_a === me.id ? r.user_b : r.user_a));

        const { data: profData } = await supabase
          .from('profiles')
          .select('*')
          .neq('id', me.id)
          .limit(30);

        if (cancelled) return;

        const allProfiles = profData || [];
        const profMap = new Map(allProfiles.map((p: any) => [p.id, p]));

        const list: RecentUser[] = [];
        const seen = new Set<string>();

        rows.forEach((r: any, idx: number) => {
          const oid = r.user_a === me.id ? r.user_b : r.user_a;
          const p = profMap.get(oid);
          if (p && !seen.has(oid)) {
            seen.add(oid);
            const dt = r.created_at
              ? new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : 'Recently';
            list.push({
              id: p.id,
              name: p.name || 'User',
              district: p.district || 'Kerala',
              photo_url: p.photo_url,
              timeLabel: dt,
              isOnline: onlineIds.includes(p.id),
              isFriend: true,
              matchRow: { ...r, profile: p },
            });
          }
        });

        allProfiles.forEach((p: any, idx: number) => {
          if (!seen.has(p.id)) {
            seen.add(p.id);
            list.push({
              id: p.id,
              name: p.name || 'User',
              district: p.district || 'Kerala',
              photo_url: p.photo_url,
              timeLabel: 'Yesterday',
              isOnline: onlineIds.includes(p.id),
              isFriend: otherIds.includes(p.id),
            });
          }
        });

        setItems(list);
      } catch {
        setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [me.id, onlineIds.join(",")]);

  const handleAddFriend = async (user: RecentUser) => {
    if (user.isFriend && user.matchRow) {
      onOpenChat(user.matchRow);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === user.id ? { ...item, isFriend: true } : item))
    );
    try {
      await supabase.from('matches').insert({
        user_a: me.id,
        user_b: user.id,
      });
    } catch {
      // ignore if already exists
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 pt-4 pb-24">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-extrabold text-slate-900">Recents</h1>
        <button
          type="button"
          onClick={onRandomConnect}
          className="flex items-center gap-2 rounded-full border-2 border-cyan-500 bg-white px-4 py-1.5 text-sm font-bold text-cyan-600 shadow-sm active:scale-95 transition"
        >
          <span>Random</span>
          <Shuffle className="h-4 w-4" />
        </button>
      </div>

      <div className="flex justify-center mb-4">
        <span className="rounded-full bg-slate-200/80 px-3 py-1 text-xs font-semibold text-slate-600">
          Recent Activity
        </span>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm border border-slate-100">
          <Clock className="mx-auto h-10 w-10 text-slate-300 mb-2" />
          <p className="text-sm font-semibold text-slate-600">No recent calls yet</p>
          <p className="text-xs text-slate-400 mt-1">Tap Random above to start talking!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between rounded-2xl bg-white p-3 shadow-sm border border-slate-100"
            >
              <div
                onClick={() => u.matchRow && onOpenChat(u.matchRow)}
                className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
              >
                <Avatar src={u.photo_url ?? null} name={u.name} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{u.name}</p>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                    <span>{u.district}</span>
                    <span>•</span>
                    <PhoneCall className="h-3 w-3 text-emerald-400" />
                    <span>{u.timeLabel}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleAddFriend(u)}
                  title={u.isFriend ? 'Added' : 'Add Friend'}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                    u.isFriend
                      ? 'bg-slate-200 text-slate-600'
                      : 'bg-cyan-500 text-white shadow-sm hover:bg-cyan-600'
                  }`}
                >
                  {u.isFriend ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </button>

                <span
                  className={`rounded-full px-3.5 py-1 text-xs font-bold ${
                    u.isOnline
                      ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {u.isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
