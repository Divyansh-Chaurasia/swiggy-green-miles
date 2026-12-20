import React, { useEffect } from 'react';
import { Check } from 'lucide-react';

/**
 * Full-screen solid green celebration overlay.
 * Auto-dismisses after 2.5 seconds or immediately when tapped.
 */
export function CelebrationOverlay({ co2SavedG = 80, rupeesSaved = 24, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss?.();
    }, 2500);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <button
      type="button"
      onClick={onDismiss}
      aria-label="Tap to continue"
      className="absolute inset-0 z-50 flex h-full w-full flex-col items-center justify-center bg-[#16A34A] px-8 text-center text-white focus:outline-none"
      style={{
        background: 'linear-gradient(160deg, #1BA672 0%, #16A34A 52%, #15803D 100%)',
      }}
    >
      <div className="animate-pop-in flex h-[86px] w-[86px] items-center justify-center rounded-full bg-white shadow-2xl">
        <Check className="h-11 w-11 stroke-[4] text-[#16A34A]" />
      </div>

      <p className="animate-fade-up mt-7 max-w-[290px] text-[20px] font-extrabold leading-[1.35] tracking-tight text-white drop-shadow-sm">
        Congratulations! You saved {co2SavedG} g CO₂ and ₹{rupeesSaved}
      </p>

      <span className="mt-8 rounded-full bg-white/15 px-3.5 py-1 text-[11px] font-semibold text-emerald-50">
        Tap anywhere to continue
      </span>
    </button>
  );
}
