import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setFading(true), 2600);
    const t2 = setTimeout(() => onFinish(), 3100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#031c0c] via-[#062b14] to-[#021007] text-white transition-all duration-500 overflow-hidden ${
        fading ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <style>{`
        @keyframes introReveal {
          0% { opacity: 0; transform: scale(0.85) translateY(20px); }
          100% { opacity: 1; transform: scale(1) translateY(0px); }
        }
        @keyframes gentleFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-6px) scale(1.025); }
        }
        @keyframes sunGlow {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.85; transform: scale(1.18); }
        }
        .animate-intro-reveal {
          animation: introReveal 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards,
                     gentleFloat 3s ease-in-out 0.9s infinite;
        }
        .animate-sun-glow {
          animation: sunGlow 2.8s ease-in-out infinite;
        }
      `}</style>

      {/* Golden Sunbeam & Emerald Glow */}
      <div className="absolute h-80 w-80 rounded-full bg-amber-400/20 blur-3xl animate-sun-glow pointer-events-none" />
      <div className="absolute h-64 w-64 rounded-full bg-emerald-400/20 blur-2xl animate-pulse pointer-events-none" />

      {/* Animated Thanal Intro Card */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6">
        <div className="animate-intro-reveal relative w-64 sm:w-72 aspect-[3/4] rounded-[2rem] overflow-hidden shadow-[0_20px_60px_rgba(16,185,129,0.4)] ring-2 ring-emerald-400/30 bg-[#04210e]">
          <img
            src="/thanal-intro.png"
            alt="തണൽ • Thanal - Together Always..."
            className="w-[110%] max-w-none h-full object-cover object-left"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none" />
        </div>

        <div className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/25 px-4 py-1 text-xs font-semibold tracking-wider text-emerald-200 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
          <span>കേരളത്തിന്റെ സ്വന്തം സൗഹൃദ വേദി</span>
        </div>
      </div>

      {/* Bottom Loading Dots */}
      <div className="absolute bottom-10 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-amber-300 animate-bounce [animation-delay:-0.3s]" />
        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.15s]" />
        <span className="h-2 w-2 rounded-full bg-lime-300 animate-bounce" />
      </div>
    </div>
  );
}
