import React from 'react';
import {
  PackageCheck,
  Leaf,
  ArrowRight,
  Home,
  Calculator,
} from 'lucide-react';
import { PhoneStatusBar } from './PhoneStatusBar.jsx';
import { RoutePreviewMap } from './RoutePreviewMap.jsx';

export function OrderDeliveredScreen({
  orderSummary,
  greenMilesTotal,
  onOpenProfile,
  onBackHome,
}) {
  if (!orderSummary) return null;

  const isGreen = orderSummary.eligible;

  return (
    <div className="flex h-full w-full flex-col bg-[#F2F3F5] text-[#02060C]">
      {/* Header */}
      <div className={isGreen ? 'bg-[#16A34A] text-white' : 'bg-[#FC8019] text-white'}>
        <PhoneStatusBar dark />
        <div className="px-5 pb-5 pt-2.5 text-center">
          <div className="mx-auto flex h-13 w-13 h-[52px] w-[52px] items-center justify-center rounded-full bg-white shadow-lg">
            <PackageCheck
              className={`h-7 w-7 stroke-[2.4] ${
                isGreen ? 'text-[#16A34A]' : 'text-[#FC8019]'
              }`}
            />
          </div>
          <h1 className="mt-2.5 text-[20px] font-extrabold tracking-tight">
            Order Delivered!
          </h1>
          <p className="mt-0.5 text-[12px] font-medium text-white/90">
            {orderSummary.restaurantName} • Received at {orderSummary.pickupPoint}
          </p>
        </div>
      </div>

      {/* Scrollable Summary */}
      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-3.5 pb-6 pt-3.5">
        {isGreen ? (
          <>
            {/* Compact Final Map Preview */}
            <RoutePreviewMap
              pickupCoords={orderSummary.pickupCoords}
              pickupName={orderSummary.pickupPoint}
              eligible
              heightClass="h-[175px]"
              showLegend
            />

            {/* Green Miles Calculation Breakdown Card */}
            <div className="rounded-[20px] border border-[#BBF7D0] bg-white p-4 shadow-swiggy-card">
              <div className="flex items-center justify-between border-b border-[#E9E9EB] pb-2.5">
                <div className="flex items-center gap-2 text-[13.5px] font-extrabold text-[#0D5C2E]">
                  <Calculator className="h-4 w-4 text-[#16A34A]" />
                  Green Miles Calculation
                </div>
                <span className="rounded-full bg-[#ECFDF3] px-2 py-0.5 text-[9.5px] font-extrabold text-[#16A34A]">
                  VERIFIED
                </span>
              </div>

              <div className="mt-3 space-y-2 text-[12.5px]">
                <div className="flex items-center justify-between text-[#4B5563]">
                  <span>Original rider distance</span>
                  <span className="font-bold text-[#02060C]">
                    {orderSummary.origKm.toFixed(2)} km
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#4B5563]">
                  <span>Actual rider distance</span>
                  <span className="font-bold text-[#02060C]">
                    {orderSummary.actualKm.toFixed(2)} km
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#4B5563]">
                  <span>Rider distance saved</span>
                  <span className="font-extrabold text-[#16A34A]">
                    {orderSummary.riderSavedM} m
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#4B5563]">
                  <span>CO₂ saved</span>
                  <span className="font-extrabold text-[#16A34A]">
                    ~{orderSummary.co2SavedG} g
                  </span>
                </div>
              </div>

              {/* Highlighted Final Reward Row */}
              <div className="mt-3.5 rounded-[14px] bg-gradient-to-r from-[#ECFDF3] to-[#DCFCE7] px-3.5 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#16A34A] text-white">
                      <Leaf className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-[14px] font-black text-[#0D5C2E]">
                        +{orderSummary.miles} Green Miles credited
                      </div>
                      <div className="text-[11px] font-semibold text-[#166534]">
                        New balance: {greenMilesTotal} Green Miles
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenProfile}
              className="flex h-[50px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#16A34A] text-[14.5px] font-extrabold text-white shadow-md transition hover:bg-[#15803D] active:scale-[0.98]"
            >
              <Leaf className="h-4 w-4" />
              Open Green Miles Tracker
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        ) : (
          /* Standard Order Delivered Confirmation (0 Miles, no overlay, no warning banner) */
          <div className="rounded-[20px] bg-white p-5 shadow-swiggy-card">
            <h2 className="text-[16px] font-extrabold text-[#02060C]">
              Thanks for ordering with Swiggy!
            </h2>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#686B78]">
              Your order from <strong>{orderSummary.restaurantName}</strong> has been delivered at{' '}
              <strong>{orderSummary.pickupPoint}</strong>.
            </p>
            <div className="mt-4 flex items-center justify-between rounded-[12px] bg-[#F9FAFB] px-3.5 py-2.5 text-[12px] font-bold text-[#4B5563]">
              <span>Green Miles awarded</span>
              <span className="text-[#02060C]">0 Green Miles</span>
            </div>
            <div className="mt-2 flex items-center justify-between rounded-[12px] bg-[#F9FAFB] px-3.5 py-2.5 text-[12px] font-bold text-[#4B5563]">
              <span>CO₂ saved</span>
              <span className="text-[#02060C]">0 g</span>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onBackHome}
          className="flex h-[46px] w-full items-center justify-center gap-2 rounded-[14px] border border-[#D4D5D9] bg-white text-[13.5px] font-bold text-[#02060C] transition hover:bg-neutral-50 active:scale-[0.98]"
        >
          <Home className="h-4 w-4" />
          Back to Swiggy Home
        </button>
      </div>
    </div>
  );
}
