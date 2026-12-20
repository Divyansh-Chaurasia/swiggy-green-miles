import React from 'react';
import {
  ArrowLeft,
  Bike,
  Leaf,
  PackageCheck,
  MapPin,
  Store,
} from 'lucide-react';
import { PhoneStatusBar } from './PhoneStatusBar.jsx';
import { RoutePreviewMap } from './RoutePreviewMap.jsx';
import swiggyLogo from '../assets/swiggy-logo.png';

export function TrackingScreen({ orderSummary, onBack, onCompletePickup }) {
  if (!orderSummary) return null;

  const isGreen = orderSummary.eligible;

  return (
    <div className="flex h-full w-full flex-col bg-[#F2F3F5] text-[#02060C]">
      {/* Header */}
      <div className="z-10 shrink-0 bg-white shadow-sm">
        <PhoneStatusBar />
        <div className="flex items-center justify-between px-3.5 pb-2.5 pt-1">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Order Placed"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-neutral-100 active:scale-95"
            >
              <ArrowLeft className="h-5 w-5 text-[#02060C]" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-[15.5px] font-extrabold tracking-tight text-[#02060C]">
                Track Order
              </h1>
              <p className="truncate text-[11px] font-medium text-[#686B78]">
                {orderSummary.restaurantName} • {orderSummary.itemCount}{' '}
                {orderSummary.itemCount === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>

          <img src={swiggyLogo} alt="Swiggy" className="h-7 w-7 rounded-lg object-contain shrink-0" />
        </div>
      </div>

      {/* Scrollable Tracking Content */}
      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-3.5 pb-24 pt-3.5">
        {/* Direct Live Status Banner (no fake countdown) */}
        <div
          className={`rounded-[20px] p-4 text-white shadow-md ${
            isGreen
              ? 'bg-gradient-to-br from-[#0D5C2E] via-[#16A34A] to-[#1BA672]'
              : 'bg-gradient-to-br from-[#EA580C] to-[#FC8019]'
          }`}
        >
          <div className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-wider text-white/85">
            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
            Live Status
          </div>
          <h2 className="mt-1.5 text-[18px] font-extrabold leading-snug tracking-tight">
            Delivery partner has arrived at {orderSummary.pickupPoint}
          </h2>
          <p className="mt-1 text-[11.5px] font-medium text-white/90">
            Meet your rider at the pickup pin to collect your order.
          </p>
        </div>

        {/* Compact Leaflet Route Preview Map with real OSRM roads */}
        <RoutePreviewMap
          pickupCoords={orderSummary.pickupCoords}
          pickupName={orderSummary.pickupPoint}
          eligible={isGreen}
          heightClass="h-[245px]"
          showLegend
        />

        {/* Compact Order / Rider Details Card */}
        <div className="rounded-[20px] bg-white p-3.5 shadow-swiggy-card">
          <div className="flex items-center justify-between border-b border-[#F2F3F5] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF3E8] text-[#FC8019]">
                <Bike className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[13.5px] font-extrabold text-[#02060C]">
                  Rohan K. • Swiggy Partner
                </div>
                <div className="text-[11px] font-medium text-[#686B78]">
                  Waiting at {orderSummary.pickupPoint}
                </div>
              </div>
            </div>
            <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[10px] font-extrabold text-[#16A34A]">
              ARRIVED
            </span>
          </div>

          <div className="mt-3 space-y-2 text-[12px]">
            <div className="flex items-center gap-2 text-[#4B5563]">
              <Store className="h-3.5 w-3.5 shrink-0 text-[#FC8019]" />
              <span>
                Picked up from <strong>{orderSummary.restaurantName}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 text-[#4B5563]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
              <span>
                Actual pickup pin: <strong>{orderSummary.pickupPoint}</strong>
              </span>
            </div>
            {isGreen && (
              <div className="mt-2 flex items-center justify-between rounded-[12px] border border-[#BBF7D0] bg-[#ECFDF3] px-3 py-2 text-[11.5px] font-bold text-[#0D5C2E]">
                <span className="flex items-center gap-1.5">
                  <Leaf className="h-3.5 w-3.5 text-[#16A34A]" />
                  Estimated reward: +{orderSummary.miles} Miles
                </span>
                <span className="text-[#166534]">~{orderSummary.co2SavedG} g CO₂</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Single Primary Bottom Action Button */}
      <div className="absolute bottom-0 left-0 right-0 z-20 border-t border-[#E9E9EB] bg-white px-4 py-3.5 shadow-swiggy-sheet">
        <button
          type="button"
          onClick={onCompletePickup}
          className={`flex h-[50px] w-full items-center justify-center gap-2 rounded-[14px] text-[14.5px] font-extrabold text-white shadow-md transition active:scale-[0.98] ${
            isGreen ? 'bg-[#16A34A] hover:bg-[#15803D]' : 'bg-[#FC8019] hover:bg-[#E66E0C]'
          }`}
        >
          <PackageCheck className="h-5 w-5" />
          Order Received / Complete Pickup
        </button>
      </div>
    </div>
  );
}
