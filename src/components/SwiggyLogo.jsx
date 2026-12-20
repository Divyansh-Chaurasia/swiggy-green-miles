import React from 'react';

/**
 * Exact compact Swiggy orange rounded-square S-pin logo mark matching brand assets.
 */
export function SwiggyPinLogo({ size = 32, badge = true, showText = false }) {
  const iconSize = badge ? Math.round(size * 0.72) : size;
  const markColor = badge ? '#FFFFFF' : '#FC8019';

  const mark = (
    <svg
      width={iconSize}
      height={iconSize}
      viewBox="0 0 100 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Swiggy"
    >
      {/* Smooth iconic Swiggy teardrop outer shape */}
      <path
        d="M50 4C24.6 4 6 22.8 6 47.2C6 60.8 11.4 72.1 19.6 81.4C21.7 83.8 26.8 89.8 31.8 95.3L47.5 112.1C48.8 113.5 51.2 113.5 52.5 112.1L68.2 95.3C73.2 89.8 78.3 83.8 80.4 81.4C88.6 72.1 94 60.8 94 47.2C94 22.8 75.4 4 50 4Z"
        fill={markColor}
      />
      {/* Top-right S cutout notch matching uploaded Swiggy logo */}
      <path
        d="M51 27.5V51.5C51 54 53 56 55.5 56H83.5"
        stroke={badge ? '#FC8019' : '#FFFFFF'}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bottom-left S cutout notch matching uploaded Swiggy logo */}
      <path
        d="M49 91.5V69.5C49 67 47 65 44.5 65H18.5"
        stroke={badge ? '#FC8019' : '#FFFFFF'}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (badge) {
    return (
      <div
        className="flex shrink-0 items-center justify-center rounded-[10px] bg-[#FC8019] shadow-sm select-none"
        style={{ width: size, height: size }}
        aria-label="Swiggy"
      >
        {mark}
      </div>
    );
  }

  return (
    <div className="inline-flex shrink-0 items-center gap-1.5 select-none">
      {mark}
      {showText && (
        <span className="text-[15px] font-extrabold tracking-tight text-[#FC8019]">
          Swiggy
        </span>
      )}
    </div>
  );
}
