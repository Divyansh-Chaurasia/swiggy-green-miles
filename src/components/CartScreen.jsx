import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Plus,
  Minus,
  Leaf,
  Tag,
  Check,
  Navigation,
  Sparkles,
  Utensils,
  MessageSquare,
  MapPin,
} from 'lucide-react';
import { MEAL_ADDONS } from '../data/campusData.js';
import { PhoneStatusBar } from './PhoneStatusBar.jsx';
import { VegIcon } from './VegIcon.jsx';
import { FoodVisual } from './FoodVisual.jsx';

export function CartScreen({
  restaurant,
  cart,
  selectedPickup,
  onBack,
  onAddItemsClick,
  onUpdateQty,
  onAddAddon,
  onOpenPickupMap,
  onPayNow,
}) {
  const [addonTab, setAddonTab] = useState('Popular');
  const [cutlery, setCutlery] = useState(true);

  const itemTotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const deliveryFee = 49;
  const platformFee = 10;
  const gst = Math.round(itemTotal * 0.05);
  const greenDiscount =
    selectedPickup && selectedPickup.evaluation?.eligible
      ? selectedPickup.evaluation.rupeesSaved
      : 0;
  const toPay = Math.max(0, itemTotal + platformFee + gst - greenDiscount);
  const totalSaved = deliveryFee + greenDiscount;

  const visibleAddons = MEAL_ADDONS.filter((a) =>
    addonTab === 'Popular' ? true : a.category === addonTab
  );

  return (
    <div className="relative flex h-full w-full flex-col bg-[#F2F3F5] text-[#02060C]">
      {/* Sticky Top Header matching Screenshot 2 */}
      <div className="z-10 bg-white shadow-sm">
        <PhoneStatusBar />
        <div className="flex items-center gap-2.5 px-3 pb-2.5 pt-1">
          <button
            type="button"
            onClick={onBack}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-neutral-100"
          >
            <ArrowLeft className="h-5 w-5 text-[#02060C]" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13.5px] font-bold text-[#686B78]">
              {restaurant?.name || 'Anna South Indian'}
            </div>
            <div className="flex items-center gap-1 truncate text-[12px] font-extrabold text-[#02060C]">
              <Navigation className="h-3 w-3 shrink-0 fill-[#02060C]" />
              <span>VNIT Nagpur</span>
              <span className="truncate font-medium text-[#686B78]">
                | M.S.S. Hostel, South Amb...
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#686B78]" />
            </div>
          </div>
        </div>

        {/* Swiggy One savings banner */}
        <div className="mx-3 mb-2.5 flex items-center gap-1.5 rounded-[10px] border border-[#BBF7D0] bg-[#ECFDF3] px-3 py-1.5 text-[11.5px] font-bold text-[#1BA672]">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>₹{totalSaved} saved! With Swiggy One{greenDiscount > 0 ? ' + Green Miles' : ' benefits'}</span>
        </div>
      </div>

      {/* Scrollable Cart Content */}
      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-3 pb-[100px] pt-3">
        {cart.length === 0 ? (
          <div className="rounded-[20px] bg-white p-8 text-center shadow-swiggy-card">
            <p className="text-[14px] font-extrabold text-[#02060C]">
              Your cart is empty
            </p>
            <p className="mt-1 text-[12px] text-[#686B78]">
              Add Masala Dosa or Pav Bhaji to try Green Miles pickup!
            </p>
            <button
              type="button"
              onClick={onAddItemsClick}
              className="mt-4 rounded-xl bg-[#FC8019] px-5 py-2.5 text-[13px] font-extrabold text-white"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            {/* Items card matching Screenshot 2 */}
            <div className="rounded-[20px] bg-white p-3.5 shadow-swiggy-card">
              <div className="space-y-3.5">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2.5"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2">
                      <VegIcon isVeg={item.isVeg} size={13} className="mt-1" />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold leading-snug text-[#02060C]">
                          {item.name}
                        </div>
                        <button
                          type="button"
                          onClick={onAddItemsClick}
                          className="mt-0.5 flex items-center text-[10.5px] font-semibold text-[#686B78]"
                        >
                          Customize <ChevronDown className="ml-0.5 h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="flex h-[30px] w-[76px] items-center justify-between rounded-[8px] border border-[#D4D5D9] bg-white px-1.5 text-[#1BA672] shadow-sm">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label="Decrease"
                          className="p-0.5"
                        >
                          <Minus className="h-3 w-3 stroke-[2.8]" />
                        </button>
                        <span className="text-[12.5px] font-extrabold">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label="Increase"
                          className="p-0.5"
                        >
                          <Plus className="h-3 w-3 stroke-[2.8]" />
                        </button>
                      </div>
                      <span className="w-[44px] text-right text-[13px] font-bold text-[#02060C]">
                        ₹{item.price * item.qty}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action pills row matching Screenshot 2 */}
              <div className="no-scrollbar mt-3.5 flex gap-2 overflow-x-auto border-t border-neutral-100 pt-3">
                <button
                  type="button"
                  onClick={onAddItemsClick}
                  className="flex shrink-0 items-center gap-1 rounded-[10px] border border-[#E9E9EB] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#02060C]"
                >
                  <Plus className="h-3 w-3" /> Add Items
                </button>
                <button
                  type="button"
                  className="flex shrink-0 items-center gap-1 rounded-[10px] border border-[#E9E9EB] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#02060C]"
                >
                  <MessageSquare className="h-3 w-3" /> Cooking requests
                </button>
                <button
                  type="button"
                  onClick={() => setCutlery((c) => !c)}
                  className="flex shrink-0 items-center gap-1.5 rounded-[10px] border border-[#E9E9EB] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#02060C]"
                >
                  <span
                    className={`flex h-3.5 w-3.5 items-center justify-center rounded-[4px] ${
                      cutlery ? 'bg-[#FC8019] text-white' : 'border border-neutral-300'
                    }`}
                  >
                    {cutlery && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                  <Utensils className="h-3 w-3" /> Cutlery
                </button>
              </div>
            </div>

            {/* COMPLETE YOUR MEAL card matching Screenshot 2 */}
            <div className="rounded-[20px] bg-white p-3.5 shadow-swiggy-card">
              <div className="text-[10.5px] font-extrabold uppercase tracking-widest text-[#686B78]">
                Complete Your Meal
              </div>

              <div className="mt-2.5 flex items-center gap-2 rounded-full bg-[#F2F3F5] p-1">
                {['Popular', 'Desserts', 'Sides'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setAddonTab(tab)}
                    className={`flex-1 rounded-full py-1.5 text-[11.5px] font-bold transition ${
                      addonTab === tab
                        ? 'bg-[#02060C] text-white shadow-sm'
                        : 'text-[#686B78]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1">
                {visibleAddons.map((addon) => (
                  <div
                    key={addon.id}
                    className="w-[88px] shrink-0 text-left"
                  >
                    <div className="relative h-[78px] w-[88px] overflow-hidden rounded-[12px] bg-neutral-100">
                      <FoodVisual
                        visualKey={addon.visual}
                        alt={addon.name}
                        className="h-full w-full"
                      />
                      <button
                        type="button"
                        onClick={() => onAddAddon(addon)}
                        className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-md bg-white text-[#1BA672] shadow-md active:scale-90"
                        aria-label={`Add ${addon.name}`}
                      >
                        <Plus className="h-3.5 w-3.5 stroke-[3]" />
                      </button>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1">
                      <VegIcon isVeg size={10} />
                      <span className="truncate text-[10.5px] font-bold text-[#02060C]">
                        {addon.name}
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-[#02060C]">
                      ₹{addon.price}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SAVINGS CORNER card matching Screenshot 2 */}
            <div className="rounded-[20px] bg-white px-3.5 py-3 shadow-swiggy-card">
              <div className="mb-2 text-[10.5px] font-extrabold uppercase tracking-widest text-[#686B78]">
                Savings Corner
              </div>
              <div className="flex items-center justify-between border-b border-[#F2F3F5] pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FC8019] text-white">
                    <Tag className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[13px] font-bold text-[#02060C]">
                    Apply Coupon
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 text-[#686B78]" />
              </div>
              <div className="flex items-center justify-between pt-2.5 text-[12px]">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#E23744] px-1 py-[1px] text-[8px] font-black lowercase text-white">
                    one
                  </span>
                  <span className="font-semibold text-[#02060C]">
                    Free delivery savings of ₹49
                  </span>
                </div>
                <span className="font-bold text-[#1BA672]">✓ Applied</span>
              </div>
            </div>

            {/* PROMINENT SWIGGY GREEN MILES CALLOUT CARD (Above "To Pay") */}
            <div
              className={`rounded-[20px] border-2 p-3.5 shadow-sm transition ${
                selectedPickup && !selectedPickup.evaluation?.eligible
                  ? 'border-neutral-200 bg-white'
                  : 'border-[#16A34A]/50 bg-gradient-to-br from-[#ECFDF3] via-white to-[#ECFDF3]'
              }`}
            >
              {selectedPickup ? (
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-sm ${
                        selectedPickup.evaluation?.eligible
                          ? 'bg-gradient-to-br from-[#16A34A] to-[#0D5C2E]'
                          : 'bg-[#FC8019]'
                      }`}
                    >
                      {selectedPickup.evaluation?.eligible ? (
                        <Leaf className="h-4 w-4" />
                      ) : (
                        <MapPin className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[12.5px] font-extrabold text-[#02060C]">
                        Pickup: {selectedPickup.name}
                        {selectedPickup.evaluation?.eligible
                          ? ` · +${selectedPickup.evaluation.greenMiles} Green Miles pending`
                          : ' · 0 Miles'}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] font-medium text-[#4B5563]">
                        {selectedPickup.evaluation?.eligible
                          ? `${selectedPickup.evaluation.walkMinutes} min walk · Awarded after pickup`
                          : 'Normal pickup selected · No Green Miles earned'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenPickupMap}
                    className="shrink-0 rounded-[10px] border border-[#FC8019]/40 bg-[#FFF3E8] px-3 py-1.5 text-[11.5px] font-extrabold text-[#FC8019] transition hover:bg-[#FC8019] hover:text-white active:scale-95"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#16A34A] to-[#0D5C2E] text-white shadow-sm">
                      <Leaf className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13.5px] font-extrabold text-[#0D5C2E]">
                          Swiggy Green Miles
                        </span>
                        <span className="rounded-full bg-[#16A34A]/15 px-1.5 py-[1px] text-[9px] font-extrabold uppercase text-[#16A34A]">
                          VNIT Hub
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] font-medium leading-snug text-[#4B5563]">
                        Walk 3–6 min to a campus Green Hub, cut emissions & earn Green Miles!
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenPickupMap}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-[12px] bg-[#FC8019] py-2.5 text-[13px] font-extrabold text-white shadow-sm transition hover:bg-[#E66E0C] active:scale-[0.98]"
                  >
                    <MapPin className="h-4 w-4" />
                    Choose a pickup point
                  </button>
                </>
              )}
            </div>

            {/* Bill Details & "To Pay" Card */}
            <div className="rounded-[20px] bg-white p-3.5 shadow-swiggy-card">
              <div className="mb-2 text-[10.5px] font-extrabold uppercase tracking-widest text-[#686B78]">
                Bill Details
              </div>
              <div className="space-y-1.5 text-[12px] font-medium text-[#4B5563]">
                <div className="flex justify-between">
                  <span>Item Total</span>
                  <span className="font-semibold text-[#02060C]">₹{itemTotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee (1.6 km)</span>
                  <span>
                    <span className="mr-1 line-through text-neutral-400">₹{deliveryFee}</span>
                    <span className="font-bold text-[#1BA672]">FREE</span>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Platform Fee</span>
                  <span className="font-semibold text-[#02060C]">₹{platformFee}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST & Restaurant Charges</span>
                  <span className="font-semibold text-[#02060C]">₹{gst}</span>
                </div>
                {greenDiscount > 0 && (
                  <div className="flex justify-between font-bold text-[#16A34A]">
                    <span>Green Hub Eco Discount</span>
                    <span>-₹{greenDiscount}</span>
                  </div>
                )}
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-[#E9E9EB] pt-2.5 text-[14px] font-extrabold text-[#02060C]">
                <span>To Pay</span>
                <span>₹{toPay}</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Sticky Bottom Pay Bar matching Screenshot 2 */}
      {cart.length > 0 && (
        <div className="absolute bottom-0 left-0 right-0 z-20 flex h-[74px] items-center justify-between border-t border-[#E9E9EB] bg-white px-4 shadow-swiggy-sheet">
          <div>
            <div className="flex items-center gap-1 text-[9.5px] font-extrabold uppercase tracking-wider text-[#686B78]">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-gradient-to-tr from-blue-500 via-red-500 to-green-500" />
              Pay Using ▲
            </div>
            <div className="mt-0.5 text-[13.5px] font-extrabold text-[#02060C]">
              Google Pay
            </div>
          </div>

          <button
            type="button"
            onClick={onPayNow}
            className="h-[46px] min-w-[172px] rounded-[14px] bg-[#1BA672] px-5 text-[15px] font-extrabold text-white shadow-md transition hover:bg-[#169162] active:scale-[0.98]"
          >
            Pay ₹{toPay}
          </button>
        </div>
      )}
    </div>
  );
}
