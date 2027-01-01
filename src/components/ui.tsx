import { ProfileAvatar } from "./ScenicAvatar";
import type { ReactNode } from 'react';

export function Avatar({ src, name, size = "md" }: { src?: string | null; name?: string | null; size?: "sm" | "md" | "lg" }) {
  const cls = size === "sm" ? "h-10 w-10" : size === "lg" ? "h-24 w-24" : "h-16 w-16";
  return (
    <div className={`${cls} overflow-hidden rounded-full bg-emerald-100 ring-2 ring-white shadow-sm`}>
      <ProfileAvatar name={name} photoUrl={src} className="h-full w-full object-cover" />
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  'w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200';

export function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition active:scale-95 ${
        selected
          ? 'border-emerald-500 bg-emerald-500 text-white shadow'
          : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
      }`}
    >
      {label}
    </button>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-500" />
      {label && <p className="text-sm font-medium text-slate-500">{label}</p>}
    </div>
  );
}
