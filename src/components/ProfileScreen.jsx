import React, { useState } from 'react';
import {
  ArrowLeft,
  Leaf,
  Award,
  Check,
  Lock,
  Copy,
  X,
  Gift,
  Footprints,
  Wind,
  Route,
  MapPin,
  Sparkles,
  Coffee,
  Truck,
  BookOpen,
} from 'lucide-react';
import { PhoneStatusBar } from './PhoneStatusBar.jsx';
import { FoodVisual } from './FoodVisual.jsx';

const REWARD_ICONS = {
  'swiggy-free-delivery': Truck,
  'campus-cold-coffee': Coffee,
  'stationery-50-off': BookOpen,
};

export function ProfileScreen({ profile, onBack, onClaimReward }) {
  const [activeCouponModal, setActiveCouponModal] = useState(null);
  const [copied, setCopied] = useState(false);

  // Determine next locked reward for progress bar
  const nextReward =
    profile.rewards.find((r) => profile.greenMiles < r.costMiles) ||
    profile.rewards[profile.rewards.length - 1];

  const milesNeeded = Math.max(0, nextReward.costMiles - profile.greenMiles);
  const progressPct = Math.min(
    100,
    Math.round((profile.greenMiles / nextReward.costMiles) * 100)
  );

  // Also check if an unlocked-but-unclaimed reward exists (like Cold Coffee at 410!)
  const readyToClaimReward = profile.rewards.find(
    (r) => profile.greenMiles >= r.costMiles && r.status !== 'claimed'
  );

  const handleClaimClick = (reward) => {
    if (reward.status !== 'claimed') {
      onClaimReward?.(reward);
    }
    setActiveCouponModal(reward);
    setCopied(false);
  };

  const handleCopyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Fallback ignored in sandboxed iframes
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-[#F2F3F5] text-[#02060C]">
      {/* Header matching Swiggy Account Screen */}
      <div className="bg-white shadow-sm">
        <PhoneStatusBar />
        <div className="flex items-center justify-between px-4 pb-3 pt-1">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-neutral-100"
              aria-label="Back to Home"
            >
              <ArrowLeft className="h-5 w-5 text-[#02060C]" />
            </button>
            <div>
              <h1 className="text-[16.5px] font-extrabold uppercase tracking-tight text-[#02060C]">
                {profile.userName}
              </h1>
              <div className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#ECFDF3] px-2 py-[1px] text-[10.5px] font-extrabold text-[#16A34A]">
                <Award className="h-3 w-3" />
                {profile.tier}
              </div>
            </div>
          </div>

          <span className="rounded-full border border-[#E9E9EB] bg-[#F9FAFB] px-2.5 py-1 text-[10.5px] font-bold text-[#686B78]">
            VNIT
          </span>
        </div>
      </div>

      {/* Scrollable Tracker Body */}
      <div className="no-scrollbar flex-1 space-y-3.5 overflow-y-auto px-3.5 pb-8 pt-3.5">
        {/* Hero Green Miles Card */}
        <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#064E3B] via-[#0D5C2E] to-[#16A34A] p-4 text-white shadow-lg">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-xl" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                <Leaf className="h-3.5 w-3.5 text-emerald-300" />
                Green Miles Balance
              </div>
              {readyToClaimReward && (
                <span className="inline-flex animate-pulse items-center gap-1 rounded-full bg-yellow-300 px-2 py-0.5 text-[9.5px] font-black text-emerald-950">
                  <Sparkles className="h-2.5 w-2.5" /> REWARD UNLOCKED
                </span>
              )}
            </div>

            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-[40px] font-black leading-none tracking-tight">
                {profile.greenMiles}
              </span>
              <span className="text-[14px] font-bold text-emerald-200">
                Green Miles
              </span>
            </div>

            {/* 3 compact stats */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-[12px] bg-white/12 p-2.5 backdrop-blur-sm">
                <div className="flex items-center gap-1 text-emerald-200">
                  <Wind className="h-3 w-3" />
                  <span className="text-[9.5px] font-semibold">CO₂ Saved</span>
                </div>
                <div className="mt-0.5 text-[14.5px] font-extrabold">
                  ~{Math.round(profile.co2SavedKg * 1000).toLocaleString('en-IN')} g
                </div>
              </div>
              <div className="rounded-[12px] bg-white/12 p-2.5 backdrop-blur-sm">
                <div className="flex items-center gap-1 text-emerald-200">
                  <Route className="h-3 w-3" />
                  <span className="text-[9.5px] font-semibold">Rider Saved</span>
                </div>
                <div className="mt-0.5 text-[15px] font-extrabold">
                  {profile.riderKmSaved.toFixed(1)} km
                </div>
              </div>
              <div className="rounded-[12px] bg-white/12 p-2.5 backdrop-blur-sm">
                <div className="flex items-center gap-1 text-emerald-200">
                  <Footprints className="h-3 w-3" />
                  <span className="text-[9.5px] font-semibold">Walks</span>
                </div>
                <div className="mt-0.5 text-[15px] font-extrabold">
                  {profile.verifiedWalks}
                </div>
              </div>
            </div>

            {/* Live Progress Bar toward Next Reward */}
            <div className="mt-4 rounded-[12px] bg-black/20 p-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-emerald-50">
                  {milesNeeded > 0
                    ? `${milesNeeded} more Green Miles needed to unlock ${nextReward.title}`
                    : `All rewards unlocked!`}
                </span>
                <span className="text-emerald-200">{progressPct}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-300 to-lime-300 transition-all duration-700"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Green Miles Rewards Section */}
        <div className="rounded-[20px] bg-white p-3.5 shadow-swiggy-card">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Gift className="h-4 w-4 text-[#FC8019]" />
              <h2 className="text-[14.5px] font-extrabold text-[#02060C]">
                Green Miles Rewards
              </h2>
            </div>
            <span className="text-[10.5px] font-bold text-[#16A34A]">
              Swiggy Perks
            </span>
          </div>

          <div className="space-y-2.5">
            {profile.rewards.map((reward) => {
              const Icon = REWARD_ICONS[reward.id] || Gift;
              const isClaimed = reward.status === 'claimed';
              const isUnlocked = profile.greenMiles >= reward.costMiles && !isClaimed;
              const needed = Math.max(0, reward.costMiles - profile.greenMiles);

              return (
                <div
                  key={reward.id}
                  className={`rounded-[16px] border-2 p-3 transition ${
                    isUnlocked
                      ? 'border-[#16A34A] bg-[#ECFDF3] shadow-sm'
                      : isClaimed
                        ? 'border-[#E9E9EB] bg-[#F9FAFB]'
                        : 'border-[#E9E9EB] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {reward.id === 'campus-cold-coffee' ? (
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[12px] bg-amber-100">
                        <FoodVisual
                          visualKey="coldCoffee"
                          alt={reward.title}
                          className="h-full w-full"
                        />
                      </div>
                    ) : (
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] ${
                          isClaimed
                            ? 'bg-neutral-200 text-neutral-600'
                            : 'bg-orange-50 text-[#FC8019]'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[13.5px] font-extrabold text-[#02060C]">
                          {reward.title}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-[#686B78]">
                        {reward.partner} • {reward.costMiles} Miles
                      </div>
                      <div className="mt-1">
                        {isClaimed ? (
                          <button
                            type="button"
                            onClick={() => handleClaimClick(reward)}
                            className="inline-flex items-center gap-1 rounded-full bg-neutral-200 px-2.5 py-0.5 text-[10px] font-extrabold text-neutral-700"
                          >
                            <Check className="h-3 w-3 text-[#16A34A]" /> Claimed
                          </button>
                        ) : isUnlocked ? (
                          <button
                            type="button"
                            onClick={() => handleClaimClick(reward)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#16A34A] px-3 py-1 text-[11px] font-extrabold text-white shadow-sm transition hover:bg-[#15803D] active:scale-95"
                          >
                            <Sparkles className="h-3 w-3" /> Claim Coupon
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#686B78]">
                            <Lock className="h-3 w-3" /> Locked — {needed} more Miles needed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Green Walks Log */}
        <div className="rounded-[20px] bg-white p-3.5 shadow-swiggy-card">
          <h2 className="mb-2.5 text-[14.5px] font-extrabold text-[#02060C]">
            Recent Green Walks
          </h2>
          <div className="divide-y divide-[#F2F3F5]">
            {profile.walks.map((walk) => {
              const blocked = walk.status === 'anti-cheat' || walk.miles === 0;
              return (
                <div
                  key={walk.id}
                  className="flex items-center justify-between gap-2 py-2.5 first:pt-1 last:pb-1"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        blocked
                          ? 'bg-neutral-100 text-[#686B78]'
                          : 'bg-[#ECFDF3] text-[#16A34A]'
                      }`}
                    >
                      {blocked ? (
                        <MapPin className="h-4 w-4" />
                      ) : (
                        <Leaf className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-bold text-[#02060C]">
                        {walk.pickupPoint}
                      </div>
                      <div className="truncate text-[10.5px] font-medium text-[#686B78]">
                        {walk.restaurant} • {walk.date}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    {blocked ? (
                      <span className="inline-block rounded-full bg-neutral-100 px-2 py-0.5 text-[9.5px] font-bold text-[#686B78]">
                        Normal pickup · 0 Miles
                      </span>
                    ) : (
                      <>
                        <div className="text-[12.5px] font-extrabold text-[#16A34A]">
                          +{walk.miles} Miles
                        </div>
                        <div className="text-[9.5px] font-semibold text-[#686B78]">
                          ~{walk.co2SavedG || 0} g CO₂
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Crisp Coupon Reveal Modal */}
      {activeCouponModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-5 backdrop-blur-[2px]">
          <div className="animate-pop-in relative w-full rounded-[24px] bg-white p-5 text-center shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveCouponModal(null)}
              className="absolute right-3.5 top-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF3] text-[#16A34A] ring-4 ring-[#DCFCE7]">
              <Gift className="h-7 w-7" />
            </div>

            <div className="mt-3 text-[10.5px] font-extrabold uppercase tracking-widest text-[#16A34A]">
              {activeCouponModal.partner} Reward
            </div>
            <h3 className="mt-0.5 text-[20px] font-black text-[#02060C]">
              {activeCouponModal.title}
            </h3>
            <p className="mt-1 text-[12px] text-[#686B78]">
              {activeCouponModal.subtitle}
            </p>

            {/* Coupon Code Box */}
            <div className="mt-4 rounded-[14px] border-2 border-dashed border-[#16A34A] bg-[#ECFDF3] px-4 py-3">
              <div className="text-[9.5px] font-bold uppercase tracking-widest text-[#166534]">
                Coupon Code
              </div>
              <div className="mt-0.5 font-mono text-[20px] font-black tracking-wider text-[#0D5C2E]">
                {activeCouponModal.couponCode}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCopyCode(activeCouponModal.couponCode)}
              className="mt-4 flex h-[46px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#16A34A] text-[14px] font-extrabold text-white shadow-md transition hover:bg-[#15803D] active:scale-[0.98]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 stroke-[3]" />
                  Code Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Code
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveCouponModal(null)}
              className="mt-2.5 text-[12px] font-bold text-[#686B78] hover:text-[#02060C]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
