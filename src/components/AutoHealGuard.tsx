import React, { Component, type ReactNode } from "react";

interface Props { children: ReactNode; }
interface State { hasError: boolean; }

export class AutoHealGuard extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch() {
    const now = Date.now();
    const lastHeal = Number(sessionStorage.getItem("thanal_last_heal") || "0");
    if (now - lastHeal > 8000) {
      sessionStorage.setItem("thanal_last_heal", String(now));
      try {
        Object.keys(sessionStorage).forEach((k) => {
          if (k !== "thanal_last_heal" && k !== "thanal_splashed") sessionStorage.removeItem(k);
        });
      } catch {}
      setTimeout(() => window.location.reload(), 400);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-dvh flex-col items-center justify-center bg-emerald-50 p-6 text-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
          <p className="mt-3 text-sm font-bold text-emerald-800">തണൽ ലോഡ് ചെയ്യുന്നു...</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function startAutoUpdateWatcher() {
  if (typeof window === "undefined") return;
  let currentEtag: string | null = null;
  const checkUpdate = async () => {
    try {
      const res = await fetch(`/?v=${Date.now()}`, { method: "HEAD", cache: "no-store" });
      const etag = res.headers.get("etag") || res.headers.get("last-modified");
      if (!etag) return;
      if (!currentEtag) currentEtag = etag;
      else if (currentEtag !== etag) {
        currentEtag = etag;
        if ("caches" in window) {
          const names = await caches.keys();
          await Promise.all(names.map((n) => caches.delete(n)));
        }
        window.location.reload();
      }
    } catch {}
  };
  setTimeout(checkUpdate, 4000);
  setInterval(checkUpdate, 90000);
}
