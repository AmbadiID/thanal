import { ScenicAvatar } from "./ScenicAvatar";
import { useState } from 'react';
import { Heart, Leaf, ShieldCheck, Sparkles, Lock, Mail, User, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import LegalModal, { type LegalTab } from '@/components/LegalModal';

export default function Auth({ onSignedIn }: { onSignedIn: () => void }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);

  async function handleGoogleLogin() {
    setError(null);
    setBusy(true);
    try {
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      });
      if (err) throw err;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    if (!email) { setError("ആദ്യം മുകളിൽ നിങ്ങളുടെ Email നൽകുക."); return; }
    setError(null); setBusy(true);
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    setBusy(false);
    if (err) setError(err.message);
    else alert("പാസ്‌വേഡ് മാറ്റാനുള്ള ലിങ്ക് നിങ്ങളുടെ ഇമെയിലിലേക്ക് അയച്ചിട്ടുണ്ട്!");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name } },
        });
        if (err) throw err;
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password }); if (err && err.message.includes("Invalid login")) { await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } }); throw new Error("നിങ്ങളുടെ ഇമെയിലിലേക്ക് ഒരു Login Link അയച്ചിട്ടുണ്ട്! Gmail തുറന്ന് ആ ലിങ്കിൽ ക്ലിക്ക് ചെയ്താൽ പാസ്‌വേഡ് ഇല്ലാതെ നേരിട്ട് കയറാം."); }
        if (err) throw err;
      }
      onSignedIn();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      setError(
        message.includes('already registered')
          ? 'ഈ ഇമെയിൽ ഇതിനകം രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട് — Sign In ചെയ്യുക.'
          : message.includes('Invalid login')
            ? 'പാസ്‌വേഡ് തെറ്റാണ്! Google വഴിയാണ് അക്കൗണ്ട് തുടങ്ങിയതെങ്കിൽ മുകളിലെ Continue with Google അമർത്തുക, അല്ലെങ്കിൽ Forgot Password അമർത്തി പാസ്‌വേഡ് മാറ്റുക.'
            : message,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col justify-between overflow-hidden bg-gradient-to-br from-[#042410] via-[#0a4a24] to-[#15803d] px-5 py-8">
      {/* Decorative Glowing Orbs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-purple-600/30 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-white/10 blur-2xl" />

      <div className="relative z-10 mx-auto my-auto w-full max-w-md">
        {/* Brand Header */}
        <div className="mb-6 text-center">
          <div className="relative mx-auto mb-3 h-24 w-24 overflow-hidden rounded-full bg-white shadow-2xl shadow-emerald-950/30 ring-4 ring-white/50">
            <svg viewBox="0 0 120 120" className="h-full w-full"><rect width="120" height="120" fill="#052e16"/><circle cx="60" cy="56" r="42" fill="#fef08a" opacity="0.25"/><ellipse cx="60" cy="42" rx="38" ry="18" fill="#166534"/><ellipse cx="42" cy="48" rx="24" ry="14" fill="#15803d"/><ellipse cx="78" cy="48" rx="24" ry="14" fill="#15803d"/><ellipse cx="60" cy="36" rx="30" ry="15" fill="#65a30d"/><ellipse cx="68" cy="40" rx="20" ry="11" fill="#84cc16"/><path d="M57 84 Q58 66 56 52 L44 43 M59 57 L60 41 M63 84 Q62 66 64 52 L76 43" stroke="#27170c" strokeWidth="4" strokeLinecap="round" fill="none"/><path d="M56 85 Q58 70 57 55 L63 55 Q62 70 64 85 Z" fill="#1c1008"/><path d="M22 90 Q60 74 98 90 Q80 98 60 98 Q40 98 22 90 Z" fill="#4d7c0f"/><path d="M84 68 Q94 60 100 64 Q94 72 84 68 Z" fill="#a3e635"/></svg>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white drop-shadow-sm">
            തണൽ <span className="text-2xl font-extrabold text-amber-200">• Thanal</span>
          </h1>
          <p className="mt-1 text-sm font-medium text-emerald-100">
            Where Malayali hearts find shade & real connections
          </p>

          {/* Trust & Welcome Bonus Pills */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <span className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              100% Selfie Verified
            </span>
            <span className="flex items-center gap-1 rounded-full bg-amber-400/25 px-3 py-1 text-[11px] font-bold text-amber-100 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              10 Free Welcome Coins
            </span>
          </div>
        </div>

        {/* Modern Glassmorphic Card */}
        <div className="rounded-[32px] border border-white/40 bg-white/95 p-6 shadow-2xl shadow-emerald-950/30 backdrop-blur-xl">
          {/* Segmented Mode Switcher */}
          <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl bg-emerald-50/90 p-1.5">
            {(['signin', 'signup'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setError(null);
                }}
                className={`rounded-xl py-2.5 text-xs font-extrabold tracking-wide transition-all ${
                  mode === m
                    ? 'bg-gradient-to-r from-emerald-700 to-green-600 text-white shadow-md shadow-emerald-500/25'
                    : 'text-slate-500 hover:text-emerald-600'
                }`}
              >
                {m === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {/* Primary Google Button */}
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleLogin}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-3.5 text-sm font-bold text-slate-800 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50/40 active:scale-[0.98] disabled:opacity-60"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              or with email
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* Email & Password Form */}
          <form onSubmit={submit} className="space-y-3.5">
            {mode === 'signup' && (
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Full Name"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 py-3 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-200"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 py-3 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-200"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 py-3 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-200"
              />
            </div>

            {mode === "signin" && (
              <div className="text-right">
                <button type="button" onClick={handleForgotPassword} className="text-xs font-bold text-emerald-600 hover:underline">
                  Set / Forgot Password?
                </button>
              </div>
            )}

            {error && (
              <p className="rounded-2xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-600 ring-1 ring-red-100">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-700 via-green-600 to-lime-600 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-500/30 transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
            >
              <span>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign In Now' : 'Join Thanal Free'}</span>
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
          <a
            href="/Thanal.apk"
            download="Thanal.apk"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-emerald-600/30 bg-emerald-50 py-3 text-sm font-extrabold text-emerald-800 transition hover:bg-emerald-100 active:scale-[0.98]"
          >
            <span>📲 Download Android App (APK)</span>
          </a>
        </div>
      </div>

      {/* Footer & Legal Links */}
      <div className="relative z-10 mt-6 text-center">
        <p className="text-xs font-medium text-emerald-100/90">
          Made with ❤️ for Malayalis • Safe & Private
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-white/95">
          <button type="button" onClick={() => setLegalTab('terms')} className="hover:underline">Terms</button>
          <span>•</span>
<button type="button" onClick={() => setLegalTab('privacy')} className="hover:underline">Privacy</button>
          <span>•</span>
          <button type="button" onClick={() => setLegalTab('refund')} className="hover:underline">Refund Policy</button>
          <span>•</span>
          <button type="button" onClick={() => setLegalTab('contact')} className="hover:underline">Contact Us</button>
        </div>
      </div>
      {legalTab && <LegalModal tab={legalTab} onSelectTab={setLegalTab} onClose={() => setLegalTab(null)} />}
    </div>
  );
}
