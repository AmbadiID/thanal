import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setFading(true), 2400);
    const t2 = setTimeout(() => onFinish(), 2900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-rose-600 via-pink-600 to-amber-500 text-white transition-all duration-500 ${
        fading ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <style>{`
        @keyframes hugLeft {
          0%, 100% { transform: translateX(0px) rotate(0deg) scale(1); }
          50% { transform: translateX(4px) rotate(6deg) scale(1.06); }
        }
        @keyframes hugRight {
          0%, 100% { transform: translateX(0px) rotate(0deg) scale(1); }
          50% { transform: translateX(-4px) rotate(-6deg) scale(1.06); }
        }
        @keyframes heartPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        .animate-hug-left { animation: hugLeft 2s ease-in-out infinite; transform-origin: center; }
        .animate-hug-right { animation: hugRight 2s ease-in-out infinite; transform-origin: center; }
        .animate-heart-pulse { animation: heartPulse 1.6s ease-in-out infinite; transform-origin: center; }
      `}</style>

      <div className="relative flex items-center justify-center">
        <div className="absolute h-40 w-40 rounded-full bg-white/20 animate-ping" />
        <div className="absolute h-36 w-36 rounded-full bg-white/15 animate-pulse" />

        {/* Animated Embracing Red Heart & Tree Emblem */}
        <div className="relative h-28 w-28 flex items-center justify-center rounded-[2rem] bg-white p-2 shadow-2xl ring-4 ring-white/40">
          <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
            {/* Soft Glow */}
            <circle cx="50" cy="50" r="42" fill="#fff1f2" />

            {/* Red Heart */}
            <path
              className="animate-heart-pulse"
              d="M50 82 C50 82 16 60 16 36 C16 24 25 16 36 16 C43 16 48 20 50 25 C52 20 57 16 64 16 C75 16 84 24 84 36 C84 60 50 82 50 82 Z"
              fill="#f43f5e"
            />

            {/* Tree Trunk & Embracing Branches */}
            <g className="animate-hug-left">
              <path
                d="M47 78 Q46 58 34 45 Q28 39 24 41 Q33 49 43 62"
                fill="none"
                stroke="#ffffff"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle cx="28" cy="38" r="6" fill="#34d399" />
              <circle cx="37" cy="31" r="7" fill="#10b981" />
            </g>

            <g className="animate-hug-right">
              <path
                d="M53 78 Q54 58 66 45 Q72 39 76 41 Q67 49 57 62"
                fill="none"
                stroke="#ffffff"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle cx="72" cy="38" r="6" fill="#34d399" />
              <circle cx="63" cy="31" r="7" fill="#10b981" />
            </g>

            {/* Center Trunk & Crown */}
            <path d="M50 80 L50 44" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="50" cy="28" r="8" fill="#059669" />
          </svg>
        </div>
      </div>

      <div className="mt-7 text-center space-y-1.5 px-6">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-bold tracking-wider uppercase backdrop-blur-sm">
          <Sparkles className="h-3 w-3 text-amber-200" />
          <span>Welcome to</span>
        </div>
        <h1 className="text-4xl font-black tracking-tight drop-shadow-md">
          തണൽ • Thanal
        </h1>
        <p className="text-xs font-medium text-rose-100">
          കേരളത്തിന്റെ സ്വന്തം സൗഹൃദ വേദി
        </p>
      </div>

      <div className="absolute bottom-12 flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-white animate-bounce [animation-delay:-0.3s]" />
        <span className="h-2 w-2 rounded-full bg-white animate-bounce [animation-delay:-0.15s]" />
        <span className="h-2 w-2 rounded-full bg-white animate-bounce" />
      </div>
    </div>
  );
}
