import React from 'react';
import {
  Check,
  Leaf,
  MapPin,
  Clock,
  Home,
  Navigation,
  Bike,
  Info,
} from 'lucide-react';
import { PhoneStatusBar } from './PhoneStatusBar.jsx';

export function OrderPlacedScreen({
  orderSummary,
  onTrackOrder,
  onGoHome,
}) {
  if (!orderSummary) return null;

  const isGreen = orderSummary.eligible;

  return (
    <div className="flex h-full w-full flex-col bg-[#F2F3F5] text-[#02060C]">
      <div className={isGreen ? 'bg-[#16A34A] text-white' : 'bg-[#FC8019] text-white'}>
        <PhoneStatusBar dark />
        <div className="px-5 pb-6 pt-3 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-lg">
            <Check
              className={`h-8 w-8 stroke-[3.5] ${
                isGreen ? 'text-[#16A34A]' : 'text-[#FC8019]'
              }`}
            />
          </div>
          <h1 className="mt-3 text-[20px] font-extrabold tracking-tight">
            {isGreen ? 'Green Order Placed!' : 'Order Placed!'}
          </h1>
          <p className="mt-1 text-[12px] font-medium text-white/90">
            {orderSummary.restaurantName} • {orderSummary.itemCount}{' '}
            {orderSummary.itemCount === 1 ? 'item' : 'items'}
          </p>
        </div>
      </div>

      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 pb-6 pt-4">
        {/* Pickup Summary Card */}
        <div className="rounded-[20px] bg-white p-4 shadow-swiggy-card">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                isGreen ? 'bg-[#ECFDF3] text-[#16A34A]' : 'bg-orange-50 text-[#FC8019]'
              }`}
            >
              <Bike className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#686B78]">
                Selected Pickup Point
              </div>
              <div className="text-[16px] font-extrabold text-[#02060C]">
                {orderSummary.pickupPoint}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold text-[#4B5563]">
                <Clock className="h-3.5 w-3.5" />
                Rider heading to {orderSummary.pickupPoint}
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-[12px] bg-[#F9FAFB] px-3 py-2 text-[11.5px] font-medium text-[#4B5563]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FC8019]" />
            <span>
              Original order location: <strong>M.S.S. Hostel, VNIT Nagpur</strong>
            </span>
          </div>
        </div>

        {/* Pending Green Miles Card (when eligible) */}
        {isGreen && (
          <div className="rounded-[20px] border border-[#BBF7D0] bg-[#ECFDF3] p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white shadow-sm">
                  <Leaf className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[14.5px] font-extrabold text-[#0D5C2E]">
                    +{orderSummary.miles} Green Miles pending
                  </div>
                  <div className="text-[11.5px] font-semibold text-[#166534]">
                    ~{orderSummary.co2SavedG} g CO₂ saved • {orderSummary.savedKm} km shorter ride
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-[10px] border border-[#16A34A]/20 bg-white/80 px-2.5 py-2 text-[11px] font-medium leading-snug text-[#166534]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
              <span>
                Displayed Green Miles may vary based on the actual pickup location.
              </span>
            </div>
          </div>
        )}

        {/* Standard confirmation note if normal pickup */}
        {!isGreen && (
          <div className="rounded-[20px] bg-white p-4 shadow-swiggy-card">
            <div className="text-[13.5px] font-extrabold text-[#02060C]">
              Preparing your order
            </div>
            <p className="mt-1 text-[12px] text-[#686B78]">
              Track your order to follow your delivery partner to {orderSummary.pickupPoint}.
            </p>
          </div>
        )}

        {/* Two Action Buttons: Track Order & Go to Home */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={onTrackOrder}
            className={`flex h-[50px] w-full items-center justify-center gap-2 rounded-[14px] text-[14.5px] font-extrabold text-white shadow-md transition active:scale-[0.98] ${
              isGreen ? 'bg-[#16A34A] hover:bg-[#15803D]' : 'bg-[#FC8019] hover:bg-[#E66E0C]'
            }`}
          >
            <Navigation className="h-4 w-4" />
            Track Order
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="flex h-[46px] w-full items-center justify-center gap-2 rounded-[14px] border border-[#D4D5D9] bg-white text-[13.5px] font-bold text-[#02060C] transition hover:bg-neutral-50 active:scale-[0.98]"
          >
            <Home className="h-4 w-4" />
            Go to Home
          </button>
        </div>
      </div>
    </div>
  );
}
