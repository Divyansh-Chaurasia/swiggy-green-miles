import React from 'react';
import {
  ArrowLeft,
  MoreVertical,
  ChevronDown,
  ChevronRight,
  MapPin,
  WalletCards,
  RotateCcw,
  Wallet,
  Leaf,
  CreditCard,
  TicketPercent,
  Crown,
  FileText,
  TrainFront,
  Briefcase,
  GraduationCap,
  Bookmark,
} from 'lucide-react';
import { PhoneStatusBar } from './PhoneStatusBar.jsx';

export function AccountScreen({ profile, onBack, onOpenGreenMiles }) {
  const coffeeReward = profile.rewards.find((r) => r.id === 'campus-cold-coffee');
  const coffeeUnlockedUnclaimed =
    coffeeReward &&
    profile.greenMiles >= coffeeReward.costMiles &&
    coffeeReward.status !== 'claimed';
  const neededForCoffee = Math.max(0, 400 - profile.greenMiles);

  const greenSubtitle = coffeeUnlockedUnclaimed
    ? 'Reward Unlocked!'
    : profile.greenMiles < 400
      ? `${profile.greenMiles} Miles · ${neededForCoffee} to Free Coffee`
      : `${profile.greenMiles} Miles earned`;

  const quickActions = [
    { id: 'address', label: 'Saved\nAddress', icon: MapPin },
    { id: 'payments', label: 'Payment\nModes', icon: WalletCards },
    { id: 'refunds', label: 'My\nRefunds', icon: RotateCcw },
    { id: 'money', label: 'Swiggy\nMoney', icon: Wallet },
  ];

  const standardRows = [
    { id: 'hdfc', label: 'Swiggy HDFC Bank Credit Card', icon: CreditCard },
    { id: 'vouchers', label: 'My Vouchers', icon: TicketPercent },
    { id: 'partner', label: 'Partner Rewards', icon: Crown, badge: 'NEW', badgeColor: 'bg-[#FC8019]' },
    { id: 'statements', label: 'Account Statements', icon: FileText },
    { id: 'train', label: 'Order Food on Train', icon: TrainFront },
    { id: 'corporate', label: 'Corporate Rewards', icon: Briefcase },
    { id: 'student', label: 'Student Rewards', icon: GraduationCap },
    { id: 'wishlist', label: 'My Instamart Wishlist', icon: Bookmark },
  ];

  return (
    <div className="relative flex h-full w-full flex-col bg-[#F4F5F7] text-[#02060C]">
      {/* Scrollable Account Body */}
      <div className="no-scrollbar flex-1 overflow-y-auto pb-[82px]">
        {/* Reddish-orange gradient header matching Swiggy Account screenshot */}
        <div
          className="relative overflow-hidden rounded-b-[28px] px-4 pb-6 text-white shadow-sm"
          style={{
            background:
              'linear-gradient(155deg, #D95B3E 0%, #B83D47 58%, #8F2B4C 100%)',
          }}
        >
          {/* Subtle oversized watermark curve matching screenshot */}
          <svg
            className="pointer-events-none absolute -bottom-10 -right-8 h-48 w-48 opacity-[0.09]"
            viewBox="0 0 100 100"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M52 10c-20 0-36 16-36 36 0 24 36 44 36 44s36-20 36-44c0-20-16-36-36-36zm0 48a12 12 0 1 1 0-24 12 12 0 0 1 0 24z" />
          </svg>

          <div className="-mx-4">
            <PhoneStatusBar dark />
          </div>

          {/* Top Bar: Back arrow, Help pill, 3-dot icon */}
          <div className="relative z-10 mt-1 flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Home"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15 active:scale-95"
            >
              <ArrowLeft className="h-5 w-5 text-white stroke-[2.4]" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="rounded-full bg-black/20 px-4 py-1.5 text-[12px] font-bold text-white backdrop-blur-sm transition hover:bg-black/30"
              >
                Help
              </button>
              <button
                type="button"
                aria-label="More options"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15"
              >
                <MoreVertical className="h-4.5 w-4.5 text-white" />
              </button>
            </div>
          </div>

          {/* Name & strictly masked phone number */}
          <div className="relative z-10 mt-8">
            <h1 className="text-[22px] font-extrabold leading-tight tracking-tight text-white">
              {profile.userName}
            </h1>
            <p className="mt-1 text-[13px] font-semibold tracking-wide text-white/80">
              +91 - XXXXXX8700
            </p>
          </div>
        </div>

        {/* Swiggy One Card */}
        <div className="px-3.5 pt-3.5">
          <div className="flex items-center justify-between rounded-[20px] border border-[#EAEBEF] bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(2,6,12,0.04)]">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-gradient-to-r from-[#FC8019] to-[#E23744] bg-clip-text text-[20px] font-black lowercase leading-none tracking-tight text-transparent">
                  one
                </span>
                <span className="rounded-full bg-[#1BA672] px-2.5 py-[3px] text-[9.5px] font-extrabold uppercase tracking-wider text-white">
                  ACTIVE
                </span>
              </div>
              <div className="mt-2 text-[14.5px] font-extrabold text-[#02060C]">
                ₹784 saved in 153 days
              </div>
              <div className="mt-0.5 text-[12px] font-medium text-[#686B78]">
                Explore all Swiggy One benefits
              </div>
            </div>
            <ChevronDown className="h-5 w-5 shrink-0 text-[#9CA3AF]" />
          </div>
        </div>

        {/* 4 Quick-Action Tiles */}
        <div className="mt-3 grid grid-cols-4 gap-2 px-3.5">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className="flex flex-col items-start justify-between rounded-[18px] border border-[#EAEBEF] bg-white p-2.5 text-left shadow-[0_2px_8px_rgba(2,6,12,0.03)] transition active:scale-[0.97]"
              >
                <Icon className="h-[19px] w-[19px] text-[#111827] stroke-[1.9]" />
                <span className="mt-2.5 whitespace-pre-line text-[11px] font-semibold leading-[1.22] text-[#374151]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Menu List Card with Highlighted Green Miles Rewards FIRST */}
        <div className="mt-3 px-3.5">
          <div className="overflow-hidden rounded-[22px] border border-[#EAEBEF] bg-white shadow-[0_2px_10px_rgba(2,6,12,0.04)]">
            {/* Highlighted FIRST Row: Green Miles Rewards */}
            <button
              type="button"
              onClick={onOpenGreenMiles}
              className="flex w-full items-center justify-between gap-3 border-b border-[#D1FAE5] bg-gradient-to-r from-[#ECFDF3] via-[#F0FDF4] to-white px-4 py-3.5 text-left transition hover:bg-[#ECFDF3] active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white shadow-sm">
                  <Leaf className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[13.5px] font-extrabold text-[#0D5C2E]">
                      Green Miles Rewards
                    </span>
                    <span className="rounded bg-[#16A34A] px-1.5 py-[2px] text-[8.5px] font-extrabold uppercase tracking-wider text-white">
                      NEW
                    </span>
                  </div>
                  <p
                    className={`mt-0.5 truncate text-[11.5px] font-bold ${
                      coffeeUnlockedUnclaimed ? 'text-[#16A34A]' : 'text-[#166534]/85'
                    }`}
                  >
                    {greenSubtitle}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#16A34A]" />
            </button>

            {/* Standard Swiggy Account Rows */}
            <div className="divide-y divide-[#F0F1F4]">
              {standardRows.map((row) => {
                const Icon = row.icon;
                return (
                  <button
                    key={row.id}
                    type="button"
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-neutral-50"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <Icon className="h-[19px] w-[19px] shrink-0 text-[#111827] stroke-[1.8]" />
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-[13.5px] font-semibold text-[#374151]">
                          {row.label}
                        </span>
                        {row.badge && (
                          <span
                            className={`rounded px-1.5 py-[2px] text-[8.5px] font-extrabold uppercase tracking-wider text-white ${row.badgeColor}`}
                          >
                            {row.badge}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Black Pill Button at Bottom matching screenshot */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex justify-center bg-gradient-to-t from-[#F4F5F7] via-[#F4F5F7]/90 to-transparent pb-5 pt-4">
        <button
          type="button"
          onClick={onOpenGreenMiles}
          className="pointer-events-auto rounded-full bg-[#02060C] px-6 py-3 text-[12px] font-extrabold uppercase tracking-wider text-white shadow-xl transition hover:bg-neutral-800 active:scale-95"
        >
          BROWSE PAST ORDERS
        </button>
      </div>
    </div>
  );
}
