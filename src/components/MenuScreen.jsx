import React, { useState } from 'react';
import {
  ArrowLeft,
  Star,
  Leaf,
  Plus,
  Minus,
  ShoppingBag,
  Clock,
  MapPin,
  Search,
} from 'lucide-react';
import { PhoneStatusBar } from './PhoneStatusBar.jsx';
import { VegIcon } from './VegIcon.jsx';
import { FoodVisual } from './FoodVisual.jsx';

export function MenuScreen({
  restaurant,
  cart,
  onBack,
  onAddItem,
  onUpdateQty,
  onOpenCart,
}) {
  const [vegOnly, setVegOnly] = useState(false);

  if (!restaurant) return null;

  const menuItems = restaurant.menu.filter((item) => (!vegOnly ? true : item.isVeg));
  const cartCount = cart.reduce((acc, i) => acc + i.qty, 0);
  const cartTotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);

  const getQty = (itemId) => {
    const found = cart.find((i) => i.id === itemId);
    return found ? found.qty : 0;
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-[#F2F3F5] text-[#02060C]">
      <div className="bg-white">
        <PhoneStatusBar />
        <div className="flex items-center justify-between px-4 py-2">
          <button
            type="button"
            onClick={onBack}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-neutral-100"
          >
            <ArrowLeft className="h-5 w-5 text-[#02060C]" />
          </button>
          <span className="text-[12px] font-bold text-[#686B78]">Menu</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-full text-[#686B78]">
            <Search className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Scrollable menu body */}
      <div className="no-scrollbar flex-1 overflow-y-auto pb-[92px]">
        {/* Restaurant Summary Card */}
        <div className="rounded-b-[24px] bg-white px-4 pb-4 pt-1 shadow-sm">
          <div className="rounded-[20px] border border-[#E9E9EB] bg-white p-4 shadow-swiggy-card">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-[19px] font-extrabold tracking-tight text-[#02060C]">
                  {restaurant.name}
                </h1>
                <p className="mt-0.5 text-[12px] font-medium text-[#686B78]">
                  {restaurant.cuisine}
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-[8px] bg-[#1BA672] px-2 py-1 text-white">
                <Star className="h-3 w-3 fill-white" />
                <span className="text-[12px] font-extrabold">{restaurant.rating}</span>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-3 border-t border-dashed border-[#E9E9EB] pt-2.5 text-[11.5px] font-semibold text-[#02060C]">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#686B78]" />
                {restaurant.eta}
              </span>
              <span className="text-neutral-300">•</span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#FC8019]" />
                {restaurant.distanceKm} km from hostel
              </span>
            </div>

            {/* Subtle Green Miles badge */}
            <div className="mt-2.5 flex items-center gap-1.5 rounded-[10px] bg-[#ECFDF3] px-2.5 py-1.5 text-[11px] font-bold text-[#16A34A]">
              <Leaf className="h-3.5 w-3.5 shrink-0" />
              <span>Green Hub Pickup eligible · Earn up to +120 Green Miles</span>
            </div>
          </div>

          {/* Filter pills */}
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-bold transition ${
                vegOnly
                  ? 'border-[#1BA672] bg-[#ECFDF3] text-[#1BA672]'
                  : 'border-[#E9E9EB] bg-white text-[#02060C]'
              }`}
            >
              <VegIcon isVeg size={12} />
              Pure Veg
            </button>
            <span className="rounded-full border border-[#E9E9EB] bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#686B78]">
              Bestseller
            </span>
            <span className="rounded-full border border-emerald-200 bg-[#ECFDF3] px-3 py-1.5 text-[11.5px] font-bold text-[#16A34A]">
              {restaurant.offerTop} {restaurant.offerBottom}
            </span>
          </div>
        </div>

        {/* Menu list */}
        <div className="mt-2.5 bg-white px-4 py-4">
          <h2 className="mb-3 text-[15px] font-extrabold text-[#02060C]">
            Recommended ({menuItems.length})
          </h2>

          <div className="divide-y divide-[#E9E9EB]">
            {menuItems.map((item) => {
              const qty = getQty(item.id);
              return (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 py-4 first:pt-1"
                >
                  <div className="min-w-0 flex-1 pr-1">
                    <div className="flex items-center gap-1.5">
                      <VegIcon isVeg={item.isVeg} size={13} />
                      {item.bestseller && (
                        <span className="text-[10.5px] font-extrabold text-[#FC8019]">
                          Bestseller
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 text-[14.5px] font-extrabold leading-snug text-[#02060C]">
                      {item.name}
                    </h3>
                    <div className="mt-0.5 text-[13.5px] font-extrabold text-[#02060C]">
                      ₹{item.price}
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[11px] font-bold text-[#1BA672]">
                      <Star className="h-3 w-3 fill-[#1BA672]" />
                      <span>{item.rating}</span>
                      <span className="font-medium text-[#686B78]">({item.votes})</span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-[#686B78]">
                      {item.description}
                    </p>
                  </div>

                  {/* Right photo + Add / Stepper */}
                  <div className="relative w-[112px] shrink-0 pb-3">
                    <div className="h-[104px] w-[112px] overflow-hidden rounded-[16px] bg-neutral-100 shadow-sm">
                      <FoodVisual
                        visualKey={item.visual}
                        alt={item.name}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => onAddItem(restaurant.id, item)}
                          className="h-[34px] w-[86px] rounded-[10px] border border-[#D4D5D9] bg-white text-[13px] font-extrabold text-[#1BA672] shadow-md transition hover:bg-[#ECFDF3] active:scale-95"
                        >
                          ADD
                        </button>
                      ) : (
                        <div className="flex h-[34px] w-[86px] items-center justify-between rounded-[10px] border border-[#1BA672] bg-white px-2 text-[#1BA672] shadow-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            className="p-0.5 active:scale-90"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5 stroke-[3]" />
                          </button>
                          <span className="text-[13px] font-extrabold">{qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            className="p-0.5 active:scale-90"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5 stroke-[3]" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating Cart Bar */}
      {cartCount > 0 && (
        <div className="absolute bottom-4 left-3.5 right-3.5 z-20">
          <button
            type="button"
            onClick={onOpenCart}
            className="flex w-full items-center justify-between rounded-[16px] bg-[#1BA672] px-4 py-3.5 text-white shadow-xl transition hover:bg-[#169162] active:scale-[0.98]"
          >
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-extrabold">
                {cartCount} {cartCount === 1 ? 'item' : 'items'} added
              </span>
              <span className="text-white/50">|</span>
              <span className="text-[14px] font-extrabold">₹{cartTotal}</span>
            </div>
            <span className="flex items-center gap-1.5 text-[14px] font-extrabold">
              View Cart
              <ShoppingBag className="h-4 w-4" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
