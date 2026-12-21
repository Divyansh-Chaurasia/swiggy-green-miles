import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Search,
  Mic,
  User,
  Heart,
  Star,
  Leaf,
  Zap,
  Tag,
  PartyPopper,
  LayoutGrid,
  RotateCcw,
  Utensils,
  ShoppingBag,
  ChevronRight,
  Flame,
  Navigation,
} from 'lucide-react';
import { QUICK_CATEGORIES, RESTAURANTS } from '../data/campusData.js';
import { FoodVisual } from './FoodVisual.jsx';
import { VegIcon } from './VegIcon.jsx';
import { PhoneStatusBar } from './PhoneStatusBar.jsx';

const CATEGORY_ICONS = {
  all: LayoutGrid,
  '99-store': Tag,
  offers: Flame,
  party: PartyPopper,
  bolt: Zap,
  'south-indian': Utensils,
};

export function HomeScreen({
  greenMiles,
  cartCount,
  cartTotal,
  activeOrder,
  onSelectRestaurant,
  onOpenAccount,
  onOpenProfile,
  onOpenCart,
  onOpenRewards,
  onTrackActiveOrder,
}) {
  const [activeTab, setActiveTab] = useState('food');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [likedIds, setLikedIds] = useState({});

  const filteredRestaurants = useMemo(() => {
    return RESTAURANTS.filter((r) => {
      if (vegOnly && !r.isPureVeg) return false;
      if (activeCategory !== 'all' && !r.categories.includes(activeCategory)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = r.name.toLowerCase().includes(q);
        const matchCuisine = r.cuisine.toLowerCase().includes(q);
        const matchDish = r.menu.some((m) => m.name.toLowerCase().includes(q));
        return matchName || matchCuisine || matchDish;
      }
      return true;
    });
  }, [activeCategory, vegOnly, searchQuery]);

  const toggleLike = (e, id) => {
    e.stopPropagation();
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-white text-[#02060C]">
      {/* Scrollable body */}
      <div className="no-scrollbar flex-1 overflow-y-auto pb-[96px]">
        {/* Dark festive emerald header inspired by attached Swiggy screenshot */}
        <div className="bg-gradient-to-b from-[#041A0E] via-[#09321C] to-[#0B4023] pb-3.5 text-white">
          <PhoneStatusBar dark />

          {/* Top address + profile row */}
          <div className="flex items-center justify-between px-4 pt-1.5">
            <button
              type="button"
              onClick={onOpenCart}
              className="flex min-w-0 flex-col items-start text-left"
            >
              <div className="flex items-center gap-1">
                <span className="text-[16px] font-extrabold tracking-tight text-white">
                  VNIT Nagpur
                </span>
                <ChevronDown className="h-4 w-4 text-white/80" />
              </div>
              <span className="max-w-[205px] truncate text-[11px] font-medium text-white/70">
                M.S.S. Hostel, South Ambazari Rd...
              </span>
            </button>

            <div className="flex items-center gap-2">
              {/* Green Miles live balance pill */}
              <button
                type="button"
                onClick={onOpenProfile}
                className="flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-200 backdrop-blur-sm transition active:scale-95"
              >
                <Leaf className="h-3 w-3 text-emerald-400" />
                <span>{greenMiles}</span>
              </button>

              {/* Profile icon button linking to intermediate Swiggy Account screen */}
              <button
                type="button"
                onClick={onOpenAccount}
                aria-label="Open Account and Green Miles"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
              >
                <User className="h-[18px] w-[18px]" />
                <span className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full border-[1.5px] border-[#062413] bg-[#16A34A]" />
              </button>
            </div>
          </div>

          {/* Food / Dineout / Scenes curved folder tabs */}
          <div className="mt-3 grid grid-cols-3 gap-1.5 px-3">
            {[
              { id: 'food', label: 'Food', icon: '🍔' },
              { id: 'dineout', label: 'Dineout', icon: '🍽️' },
              { id: 'scenes', label: 'Scenes', icon: '✨' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center rounded-t-[16px] py-2 text-[11.5px] font-bold transition ${
                    active
                      ? 'bg-gradient-to-b from-[#166534] to-[#0B4023] text-white border border-b-0 border-emerald-400/35 shadow-inner'
                      : 'bg-white/5 text-white/75 border border-b-0 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <span className="text-[18px] leading-none">{tab.icon}</span>
                  <span className="mt-1">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search bar + VEG toggle */}
          <div className="mt-2.5 flex items-center gap-2 px-3.5">
            <div className="flex h-[44px] flex-1 items-center gap-2 rounded-[14px] bg-white px-3 shadow-sm">
              <Search className="h-4 w-4 shrink-0 text-[#686B78]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Try 'Masala Dosa'"
                className="w-full bg-transparent text-[13px] font-medium text-[#02060C] placeholder:text-[#686B78] focus:outline-none"
              />
              <span className="h-4 w-[1px] bg-neutral-200" />
              <Mic className="h-4 w-4 shrink-0 text-[#FC8019]" />
            </div>

            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              className="flex h-[44px] w-[58px] shrink-0 flex-col items-center justify-center rounded-[14px] bg-white px-1.5 shadow-sm"
            >
              <span className="text-[8.5px] font-extrabold tracking-wider text-[#02060C]">
                VEG
              </span>
              <div className="mt-0.5 flex items-center gap-1">
                <VegIcon isVeg size={11} />
                <div
                  className={`relative h-3.5 w-6 rounded-full transition-colors ${
                    vegOnly ? 'bg-[#1BA672]' : 'bg-neutral-300'
                  }`}
                >
                  <span
                    className={`absolute top-[2px] h-2.5 w-2.5 rounded-full bg-white shadow transition-transform ${
                      vegOnly ? 'left-[11px]' : 'left-[2px]'
                    }`}
                  />
                </div>
              </div>
            </button>
          </div>

          {/* Quick category horizontal strip */}
          <div className="no-scrollbar mt-1.5 flex gap-4 overflow-x-auto px-4 pb-1 pt-3">
            {QUICK_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id] || LayoutGrid;
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className="relative flex shrink-0 flex-col items-center gap-1 pb-1.5"
                >
                  <div
                    className={`relative flex h-8 w-8 items-center justify-center rounded-full transition ${
                      active ? 'bg-white/20 text-white' : 'text-white/75'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                    {cat.badge && (
                      <span className="absolute -right-2 -top-1.5 whitespace-nowrap rounded bg-[#16A34A] px-1 py-[1px] text-[7px] font-extrabold leading-none text-white">
                        {cat.badge}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[10.5px] font-semibold whitespace-nowrap ${
                      active ? 'text-white' : 'text-white/75'
                    }`}
                  >
                    {cat.label}
                  </span>
                  {active && (
                    <span className="absolute bottom-0 h-[2.5px] w-7 rounded-full bg-white" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Campus Green Miles Hero Promo Banner */}
          <div className="mt-2.5 px-3.5">
            <button
              type="button"
              onClick={onOpenProfile}
              className="flex w-full items-center justify-between gap-3 rounded-[16px] border border-emerald-400/40 bg-gradient-to-r from-[#0F5132] via-[#157347] to-[#1BA672] px-3.5 py-2.5 text-left shadow-md transition active:scale-[0.98]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-emerald-100 ring-1 ring-white/25">
                  <Leaf className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12.5px] font-extrabold text-white">
                      Swiggy Green Miles
                    </span>
                    <span className="rounded bg-white/20 px-1.5 py-[1px] text-[8.5px] font-bold uppercase text-emerald-100">
                      VNIT
                    </span>
                  </div>
                  <p className="truncate text-[10.5px] font-medium text-emerald-100/95">
                    {greenMiles < 400
                      ? `${400 - greenMiles} Miles left to unlock Free Cold Coffee!`
                      : 'Free Cold Coffee unlocked! Tap to claim'}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-white/90" />
            </button>
          </div>
        </div>

        {/* Main white discovery section */}
        <div className="bg-white pt-4">
          {/* Horizontal Top Rated Near You cards */}
          <div className="px-4">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-[15.5px] font-extrabold tracking-tight text-[#02060C]">
                Top rated near you
              </h2>
              <span className="text-[11px] font-bold text-[#1BA672]">
                Campus Pickups
              </span>
            </div>

            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
              {RESTAURANTS.map((rest) => {
                const liked = !!likedIds[rest.id];
                return (
                  <button
                    key={rest.id}
                    type="button"
                    onClick={() => onSelectRestaurant(rest)}
                    className="w-[126px] shrink-0 text-left transition active:scale-[0.97]"
                  >
                    <div className="relative h-[132px] w-full overflow-hidden rounded-[18px] bg-neutral-100 shadow-sm">
                      <FoodVisual
                        visualKey={rest.visual}
                        alt={rest.name}
                        className="h-full w-full"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                      {/* Top pills */}
                      <div className="absolute left-2 right-2 top-2 flex items-center justify-between">
                        {rest.isOne && (
                          <span className="rounded-full bg-white px-1.5 py-[1px] text-[9px] font-black lowercase text-[#E23744] shadow-sm">
                            one
                          </span>
                        )}
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => toggleLike(e, rest.id)}
                          onKeyDown={(e) => e.key === 'Enter' && toggleLike(e, rest.id)}
                          className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm"
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              liked ? 'fill-red-500 text-red-500' : 'text-white'
                            }`}
                          />
                        </span>
                      </div>

                      {/* Bottom offer overlay */}
                      <div className="absolute bottom-2 left-2.5 right-2">
                        <div className="text-[14px] font-black leading-none tracking-tight text-white">
                          {rest.offerTop}
                        </div>
                        <div className="mt-0.5 text-[10px] font-bold text-white/90">
                          {rest.offerBottom}
                        </div>
                      </div>
                    </div>

                    <div className="mt-1.5 truncate text-[13px] font-extrabold text-[#02060C]">
                      {rest.name}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-[#02060C]">
                      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#1BA672] text-white">
                        <Star className="h-2 w-2 fill-white" />
                      </span>
                      <span>{rest.rating}</span>
                      <span className="text-[#686B78]">• {rest.eta}</span>
                    </div>
                    <div className="truncate text-[10.5px] font-medium text-[#686B78]">
                      {rest.cuisine}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Divider */}
          <div className="my-3 h-2 w-full bg-[#F2F3F5]" />

          {/* Vertical restaurant list */}
          <div className="px-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[14.5px] font-extrabold tracking-tight text-[#02060C]">
                {filteredRestaurants.length} restaurants around VNIT
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF3] px-2 py-0.5 text-[10px] font-bold text-[#16A34A]">
                <Leaf className="h-3 w-3" /> Green Hubs
              </span>
            </div>

            {filteredRestaurants.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-200 py-8 text-center">
                <p className="text-[13px] font-bold text-[#686B78]">
                  No restaurants match your filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setVegOnly(false);
                    setActiveCategory('all');
                  }}
                  className="mt-2 text-[12px] font-bold text-[#FC8019]"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRestaurants.map((rest) => (
                  <button
                    key={rest.id}
                    type="button"
                    onClick={() => onSelectRestaurant(rest)}
                    className="flex w-full gap-3 rounded-[18px] bg-white text-left transition active:scale-[0.985]"
                  >
                    <div className="relative h-[108px] w-[100px] shrink-0 overflow-hidden rounded-[16px] bg-neutral-100 shadow-sm">
                      <FoodVisual
                        visualKey={rest.visual}
                        alt={rest.name}
                        className="h-full w-full"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                      <div className="absolute bottom-1.5 left-2 right-1.5 text-white">
                        <div className="text-[11px] font-black leading-tight">
                          {rest.offerTop}
                        </div>
                        <div className="text-[9.5px] font-bold opacity-95">
                          {rest.offerBottom}
                        </div>
                      </div>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-center py-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="truncate text-[15px] font-extrabold text-[#02060C]">
                          {rest.name}
                        </h4>
                        {rest.isPureVeg && (
                          <VegIcon isVeg size={13} className="mt-1" />
                        )}
                      </div>

                      <div className="mt-0.5 flex items-center gap-1.5 text-[12px] font-bold text-[#02060C]">
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1BA672] text-white">
                          <Star className="h-2.5 w-2.5 fill-white" />
                        </span>
                        <span>
                          {rest.rating} ({rest.ratingsCount})
                        </span>
                        <span className="text-[#686B78]">• {rest.eta}</span>
                      </div>

                      <p className="mt-0.5 truncate text-[12px] font-medium text-[#686B78]">
                        {rest.cuisine}
                      </p>
                      <p className="text-[11.5px] font-medium text-[#686B78]">
                        Mate Square • {rest.distanceKm} km • {rest.costForTwo}
                      </p>

                      <div className="mt-1.5 flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF3] px-2 py-[2px] text-[9.5px] font-bold text-[#16A34A]">
                          <Leaf className="h-2.5 w-2.5" /> Up to +120 Green Miles
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Active Order Track Pill (shown if user tapped "Go to Home" from Order Placed) */}
      {activeOrder && activeOrder.status === 'pending' && cartCount === 0 && (
        <div className="absolute bottom-[68px] left-3 right-3 z-20">
          <button
            type="button"
            onClick={onTrackActiveOrder}
            className="flex w-full items-center justify-between rounded-[14px] bg-[#0D5C2E] px-4 py-2.5 text-white shadow-lg transition active:scale-[0.98]"
          >
            <div className="flex min-w-0 items-center gap-2.5 text-left">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-300 animate-pulse" />
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-extrabold">
                  Rider arrived at {activeOrder.pickupPoint}
                </div>
                <div className="truncate text-[10px] font-medium text-emerald-100">
                  {activeOrder.eligible
                    ? `+${activeOrder.miles} Green Miles pending`
                    : activeOrder.restaurantName}
                </div>
              </div>
            </div>
            <div className="ml-2 flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-extrabold">
              <Navigation className="h-3 w-3" />
              Track
            </div>
          </button>
        </div>
      )}

      {/* Floating View Cart bar if user already added items */}
      {cartCount > 0 && (
        <div className="absolute bottom-[68px] left-3 right-3 z-20">
          <button
            type="button"
            onClick={onOpenCart}
            className="flex w-full items-center justify-between rounded-[14px] bg-[#1BA672] px-4 py-2.5 text-white shadow-lg transition active:scale-[0.98]"
          >
            <div className="text-left">
              <div className="text-[12.5px] font-extrabold">
                {cartCount} {cartCount === 1 ? 'item' : 'items'} | ₹{cartTotal}
              </div>
              <div className="text-[10px] font-medium text-emerald-100">
                Earn Green Miles at checkout
              </div>
            </div>
            <div className="flex items-center gap-1 text-[13px] font-extrabold">
              <ShoppingBag className="h-4 w-4" />
              View Cart
            </div>
          </button>
        </div>
      )}

      {/* Authentic Swiggy Bottom Navigation Bar */}
      <nav className="absolute bottom-0 left-0 right-0 z-20 grid h-[60px] grid-cols-5 items-center border-t border-[#E9E9EB] bg-white px-2 pb-1">
        <button
          type="button"
          className="flex flex-col items-center justify-center gap-0.5 text-[#FC8019]"
        >
          <Utensils className="h-[19px] w-[19px] stroke-[2.2]" />
          <span className="text-[9.5px] font-extrabold">Food</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveCategory('bolt')}
          className="flex flex-col items-center justify-center gap-0.5 text-[#686B78] hover:text-[#02060C]"
        >
          <Zap className="h-[19px] w-[19px] stroke-[2]" />
          <span className="text-[9.5px] font-semibold">Bolt</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveCategory('99-store')}
          className="flex flex-col items-center justify-center gap-0.5 text-[#686B78] hover:text-[#02060C]"
        >
          <span className="text-[14px] font-black leading-[19px] tracking-tighter">
            99
          </span>
          <span className="text-[9.5px] font-semibold">99 store</span>
        </button>
        <button
          type="button"
          onClick={onOpenProfile}
          className="flex flex-col items-center justify-center gap-0.5 text-[#1BA672]"
        >
          <Leaf className="h-[19px] w-[19px] stroke-[2.2]" />
          <span className="text-[9.5px] font-bold">Green</span>
        </button>
        <button
          type="button"
          onClick={() => onSelectRestaurant(RESTAURANTS[0])}
          className="flex flex-col items-center justify-center gap-0.5 text-[#686B78] hover:text-[#02060C]"
        >
          <RotateCcw className="h-[18px] w-[18px] stroke-[2]" />
          <span className="text-[9.5px] font-semibold">Reorder</span>
        </button>
      </nav>
    </div>
  );
}
