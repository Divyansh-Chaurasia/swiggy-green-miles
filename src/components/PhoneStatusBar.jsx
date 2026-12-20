import React from 'react';
import { Wifi, Signal } from 'lucide-react';

export function PhoneStatusBar({ dark = false }) {
  const textColor = dark ? 'text-white' : 'text-neutral-900';
  const batteryBorder = dark ? 'border-white/70' : 'border-neutral-800';
  const batteryFill = dark ? 'bg-white' : 'bg-neutral-900';

  return (
    <div
      className={`flex h-9 shrink-0 items-center justify-between px-6 pt-1 text-[12.5px] font-bold tracking-tight select-none z-30 ${textColor}`}
    >
      <span>22:17</span>
      {/* Subtle dynamic notch pill */}
      <div className="h-[18px] w-[76px] rounded-full bg-black/90" />
      <div className="flex items-center gap-1.5">
        <Signal className="h-3.5 w-3.5 stroke-[2.5]" />
        <Wifi className="h-3.5 w-3.5 stroke-[2.5]" />
        <div className="flex items-center gap-0.5">
          <div
            className={`relative flex h-[11px] w-[20px] items-center rounded-[3px] border ${batteryBorder} p-[1.5px]`}
          >
            <div className={`h-full w-[72%] rounded-[1.5px] ${batteryFill}`} />
          </div>
          <div className={`h-[4px] w-[1.5px] rounded-r-sm ${batteryFill}`} />
        </div>
      </div>
    </div>
  );
}
