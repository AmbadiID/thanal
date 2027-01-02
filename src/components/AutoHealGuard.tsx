import React, { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  retrying: boolean;
}

export class AutoHealGuard extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, retrying: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true, retrying: true };
  }

  componentDidCatch(error: Error) {
    console.warn("Thanal Auto-Heal triggered:", error);
    // Prevent infinite reload loops (max 2 auto-heals per minute)
    const now = Date.now();
    const lastHeal = Number(sessionStorage.getItem("thanal_last_heal") || "0");
    if (now - lastHeal > 15000) {
      sessionStorage.setItem("thanal_last_heal", String(now));
      // Clear corrupted temporary caches while keeping user login & profile safe
      try {
        Object.keys(sessionStorage).forEach((k) => {
          if (k !== "thanal_last_heal" && k !== "thanal_splashed") {
            sessionStorage.removeItem(k);
          }
        });
      } catch {}
      setTimeout(() => {
        window.location.reload();
      }, 800);
    } else {
      this.setState({ retrying: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-dvh flex-col items-center justify-center bg-emerald-50 p-6 text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
          <h2 className="mt-4 text-lg font-extrabold text-slate-800">
            തണൽ സിസ്റ്റം പുതുക്കുന്നു...
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            ചെറിയൊരു സാങ്കേതിക തടസ്സം പരിഹരിക്കുന്നു, ദയവായി കാത്തിരിക്കുക.
          </p>
          {!this.state.retrying && (
            <button
              onClick={() => {
                sessionStorage.clear();
                window.location.reload();
              }}
              className="mt-5 rounded-full bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow"
            >
              ഇപ്പോൾ ശരിയാക്കുക (Refresh)
            </button>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

// Auto-Update Checker: Checks if a newer version is deployed on Vercel and refreshes smoothly
export function startAutoUpdateWatcher() {
  if (typeof window === "undefined") return;
  let currentEtag: string | null = null;

  const checkUpdate = async () => {
    try {
      const res = await fetch(`/?v=${Date.now()}`, { method: "HEAD", cache: "no-store" });
      const etag = res.headers.get("etag") || res.headers.get("last-modified");
      if (!etag) return;
      if (!currentEtag) {
        currentEtag = etag;
      } else if (currentEtag !== etag) {
        currentEtag = etag;
        // Clear old service worker caches if any and load latest version
        if ("caches" in window) {
          const names = await caches.keys();
          await Promise.all(names.map((n) => caches.delete(n)));
        }
        window.location.reload();
      }
    } catch {}
  };

  setTimeout(checkUpdate, 5000);
  setInterval(checkUpdate, 120000); // Check every 2 minutes silently
}
