import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Terminal } from 'lucide-react';
import {
  INITIAL_PROFILE_STATE,
  INITIAL_RESTAURANT_ID,
  ORDER_LOCATION_LABEL,
  RESTAURANTS,
} from './data/campusData.js';
import { HomeScreen } from './components/HomeScreen.jsx';
import { MenuScreen } from './components/MenuScreen.jsx';
import { CartScreen } from './components/CartScreen.jsx';
import { PickupMapScreen } from './components/PickupMapScreen.jsx';
import { CelebrationOverlay } from './components/CelebrationOverlay.jsx';
import { OrderPlacedScreen } from './components/OrderPlacedScreen.jsx';
import { TrackingScreen } from './components/TrackingScreen.jsx';
import { OrderDeliveredScreen } from './components/OrderDeliveredScreen.jsx';
import { AccountScreen } from './components/AccountScreen.jsx';
import { ProfileScreen } from './components/ProfileScreen.jsx';
import { McpTraceDrawer } from './components/McpTraceDrawer.jsx';

const STORAGE_KEY = 'swiggy_green_miles_profile_v1';

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROFILE_STATE;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.greenMiles === 'number' && Array.isArray(parsed?.rewards)) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_PROFILE_STATE;
}

function formatTimeNow() {
  return new Date().toLocaleTimeString('en-IN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function formatWalkDate() {
  return new Date().toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home' | 'menu' | 'cart' | 'pickup-map' | 'order-placed' | 'tracking' | 'order-delivered' | 'account' | 'profile'
  const [profile, setProfile] = useState(loadProfile);
  const [selectedRestaurant, setSelectedRestaurant] = useState(
    RESTAURANTS.find((r) => r.id === INITIAL_RESTAURANT_ID) || RESTAURANTS[0]
  );
  const [cart, setCart] = useState([]);
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [celebrationData, setCelebrationData] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);
  const [showMcpDrawer, setShowMcpDrawer] = useState(true);
  const [traces, setTraces] = useState([]);
  const traceSeqRef = useRef(1);
  const homeLoggedRef = useRef(false);

  // Persist profile state strictly in localStorage (no backend/db)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore quota errors
    }
  }, [profile]);

  const logTrace = useCallback((toolName, args, result, tag = null) => {
    const id = traceSeqRef.current++;
    setTraces((prev) => [
      ...prev,
      {
        id,
        time: formatTimeNow(),
        toolName,
        args,
        result,
        tag,
      },
    ]);
  }, []);

  // Log initial get_restaurants on Home load
  useEffect(() => {
    if (homeLoggedRef.current) return;
    homeLoggedRef.current = true;
    logTrace(
      'get_restaurants',
      {
        location: ORDER_LOCATION_LABEL,
        campus_id: 'vnit-nagpur',
        filter: { veg_only: false, sort_by: 'rating' },
      },
      {
        count: RESTAURANTS.length,
        green_hubs_available: 3,
        restaurants: RESTAURANTS.map((r) => ({
          id: r.id,
          name: r.name,
          rating: r.rating,
          eta: r.eta,
          pure_veg: r.isPureVeg,
        })),
      }
    );
  }, [logTrace]);

  const handleSelectRestaurant = (restaurant) => {
    setSelectedRestaurant(restaurant);
    setScreen('menu');
    logTrace(
      'get_menu',
      {
        restaurant_id: restaurant.id,
        restaurant_name: restaurant.name,
      },
      {
        restaurant_id: restaurant.id,
        items_count: restaurant.menu.length,
        sample_items: restaurant.menu.slice(0, 3).map((m) => ({
          id: m.id,
          name: m.name,
          price_inr: m.price,
          is_veg: m.isVeg,
        })),
      }
    );
  };

  const handleAddItem = (restaurantId, item) => {
    setCart((prev) => {
      const sameRest = prev.length === 0 || prev[0].restaurantId === restaurantId;
      const base = sameRest ? prev : [];
      const existing = base.find((i) => i.id === item.id);
      if (existing) {
        return base.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...base,
        {
          id: item.id,
          restaurantId,
          name: item.name,
          price: item.price,
          isVeg: item.isVeg,
          qty: 1,
          visual: item.visual,
        },
      ];
    });
  };

  const handleAddAddon = (addon) => {
    const restId = selectedRestaurant?.id || RESTAURANTS[0].id;
    handleAddItem(restId, addon);
  };

  const handleUpdateQty = (itemId, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === itemId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const handleOpenProfile = () => {
    setScreen('profile');
    logTrace(
      'get_green_profile',
      {
        user_id: 'divyansh_vnit',
        campus: 'VNIT Nagpur',
      },
      {
        user_name: profile.userName,
        tier: profile.tier,
        green_miles_balance: profile.greenMiles,
        co2_saved_g: Math.round(profile.co2SavedKg * 1000),
        rider_km_saved: Number(profile.riderKmSaved.toFixed(2)),
        verified_walks: profile.verifiedWalks,
        unlocked_rewards: profile.rewards
          .filter((r) => profile.greenMiles >= r.costMiles && r.status !== 'claimed')
          .map((r) => r.id),
      }
    );
  };

  const handleConfirmPickup = (pickupSelection) => {
    // Save selected pickup point and return to Cart WITHOUT placing the order or awarding miles
    setSelectedPickup(pickupSelection);
    setScreen('cart');
  };

  const handlePayNow = () => {
    if (!selectedPickup) {
      setScreen('pickup-map');
      return;
    }

    const evalRes = selectedPickup.evaluation;
    const itemCount = cart.reduce((acc, i) => acc + i.qty, 0) || 1;
    const restaurantName = selectedRestaurant?.name || RESTAURANTS[0].name;

    // Place order with miles strictly pending until user completes pickup on TrackingScreen
    setActiveOrder({
      restaurantName,
      itemCount,
      pickupPoint: selectedPickup.name,
      pickupCoords: selectedPickup.coords,
      eligible: evalRes.eligible,
      miles: evalRes.greenMiles,
      origKm: evalRes.origKm,
      actualKm: evalRes.actualKm,
      savedKm: evalRes.savedKm,
      co2SavedG: evalRes.co2SavedG,
      rupeesSaved: evalRes.rupeesSaved,
      riderSavedM: evalRes.riderSavedM,
      status: 'pending',
    });
    setCart([]);
    setCelebrationData(null);
    setScreen('order-placed');
  };

  const handleCompletePickup = () => {
    if (!activeOrder || activeOrder.status === 'delivered') return;

    const isEligible = activeOrder.eligible;
    const awardedMiles = isEligible ? activeOrder.miles : 0;
    const awardedCo2G = isEligible ? activeOrder.co2SavedG : 0;
    const awardedSavedKm = isEligible ? activeOrder.savedKm : 0;
    const awardedRupees = isEligible ? activeOrder.rupeesSaved : 0;

    // Fire verify_green_pickup ONLY when user completes pickup on TrackingScreen
    logTrace(
      'verify_green_pickup',
      {
        pickup_point: activeOrder.pickupPoint,
        actual_pickup_coords: {
          lat: activeOrder.pickupCoords[0],
          lng: activeOrder.pickupCoords[1],
        },
        orig_rider_km: activeOrder.origKm,
        actual_rider_km: activeOrder.actualKm,
        rider_saved_m: activeOrder.riderSavedM,
        delivery_confirmed: true,
      },
      {
        eligible: isEligible,
        co2_saved_g: awardedCo2G,
        rupees_saved: awardedRupees,
        green_miles_awarded: awardedMiles,
        new_balance: profile.greenMiles + awardedMiles,
        status: isEligible ? 'verified_and_credited' : 'normal_pickup_completed',
      },
      isEligible ? 'CREDITED' : 'NORMAL'
    );

    const newWalk = {
      id: `walk-${Date.now()}`,
      pickupPoint: activeOrder.pickupPoint,
      restaurant: activeOrder.restaurantName,
      date: formatWalkDate(),
      miles: awardedMiles,
      savedKm: awardedSavedKm,
      co2SavedG: awardedCo2G,
      rupeesSaved: awardedRupees,
      status: isEligible ? 'verified' : 'normal',
    };

    // Credit miles & stats into Profile state
    setProfile((prev) => ({
      ...prev,
      greenMiles: prev.greenMiles + awardedMiles,
      co2SavedKg: Number((prev.co2SavedKg + awardedCo2G / 1000).toFixed(3)),
      riderKmSaved: Number((prev.riderKmSaved + awardedSavedKm).toFixed(1)),
      verifiedWalks: isEligible ? prev.verifiedWalks + 1 : prev.verifiedWalks,
      walks: [newWalk, ...prev.walks],
    }));

    setActiveOrder((prev) => (prev ? { ...prev, status: 'delivered' } : prev));
    setScreen('order-delivered');

    if (isEligible) {
      setCelebrationData({
        co2SavedG: awardedCo2G,
        rupeesSaved: awardedRupees,
      });
    } else {
      setCelebrationData(null);
    }
  };

  const handleDismissCelebration = useCallback(() => {
    setCelebrationData(null);
    setScreen('order-delivered');
  }, []);

  const handleClaimReward = (reward) => {
    setProfile((prev) => ({
      ...prev,
      rewards: prev.rewards.map((r) =>
        r.id === reward.id ? { ...r, status: 'claimed' } : r
      ),
    }));

    logTrace(
      'claim_reward',
      {
        reward_id: reward.id,
        partner: reward.partner,
        miles_required: reward.costMiles,
      },
      {
        reward_id: reward.id,
        coupon_code: reward.couponCode,
        miles_redeemed: reward.costMiles,
        remaining_balance: Math.max(0, profile.greenMiles - reward.costMiles),
        lifetime_milestone_balance: profile.greenMiles,
        status: 'claimed',
      },
      'CLAIMED'
    );
  };

  const handleResetDemo = () => {
    setProfile(INITIAL_PROFILE_STATE);
    localStorage.removeItem(STORAGE_KEY);
    setCart([]);
    setSelectedPickup(null);
    setCelebrationData(null);
    setActiveOrder(null);
    setScreen('home');
    setTraces([]);
    traceSeqRef.current = 1;
    logTrace(
      'get_restaurants',
      {
        location: ORDER_LOCATION_LABEL,
        campus_id: 'vnit-nagpur',
        demo_reset: true,
      },
      {
        count: RESTAURANTS.length,
        seed_green_miles: INITIAL_PROFILE_STATE.greenMiles,
        status: 'demo_reset_complete',
      }
    );
  };

  const cartCount = cart.reduce((acc, i) => acc + i.qty, 0);
  const cartTotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-neutral-950 p-4 lg:p-6">
      {/* Sleek Floating Top-Right Toggle Pill for MCP Trace Drawer */}
      <button
        type="button"
        onClick={() => setShowMcpDrawer((v) => !v)}
        className="fixed right-5 top-4 z-50 hidden items-center gap-2 rounded-full border border-emerald-500/40 bg-[#07140b]/95 px-3.5 py-2 font-mono text-[11.5px] font-bold text-emerald-300 shadow-xl backdrop-blur-md transition hover:border-emerald-400 hover:bg-[#0c2313] active:scale-95 lg:inline-flex"
      >
        <Terminal className="h-3.5 w-3.5 text-emerald-400" />
        {showMcpDrawer ? 'Hide MCP Trace' : 'Show MCP Trace'}
      </button>

      {/* Side-by-side clean desktop recording stage (phone centers cleanly when drawer hidden) */}
      <div className="flex flex-col items-center justify-center gap-6 transition-all duration-300 lg:flex-row lg:items-center lg:gap-8">
        {/* Centered 390px × 844px Phone Frame */}
        <div className="relative h-[844px] w-[390px] shrink-0 overflow-hidden rounded-[40px] border-[10px] border-neutral-800 bg-white shadow-2xl ring-1 ring-white/10">
          {screen === 'home' && (
            <HomeScreen
              greenMiles={profile.greenMiles}
              cartCount={cartCount}
              cartTotal={cartTotal}
              activeOrder={activeOrder}
              onSelectRestaurant={handleSelectRestaurant}
              onOpenAccount={() => setScreen('account')}
              onOpenProfile={handleOpenProfile}
              onOpenCart={() => setScreen('cart')}
              onOpenRewards={handleOpenProfile}
              onTrackActiveOrder={() => setScreen('tracking')}
            />
          )}

          {screen === 'menu' && (
            <MenuScreen
              restaurant={selectedRestaurant}
              cart={cart}
              onBack={() => setScreen('home')}
              onAddItem={handleAddItem}
              onUpdateQty={handleUpdateQty}
              onOpenCart={() => setScreen('cart')}
            />
          )}

          {screen === 'cart' && (
            <CartScreen
              restaurant={selectedRestaurant}
              cart={cart}
              selectedPickup={selectedPickup}
              onBack={() => setScreen('menu')}
              onAddItemsClick={() => setScreen('menu')}
              onUpdateQty={handleUpdateQty}
              onAddAddon={handleAddAddon}
              onOpenPickupMap={() => setScreen('pickup-map')}
              onPayNow={handlePayNow}
            />
          )}

          {screen === 'pickup-map' && (
            <PickupMapScreen
              restaurant={selectedRestaurant}
              onBack={() => setScreen('cart')}
              onConfirmPickup={handleConfirmPickup}
              onLogTrace={logTrace}
            />
          )}

          {screen === 'order-placed' && (
            <OrderPlacedScreen
              orderSummary={activeOrder}
              onTrackOrder={() => setScreen('tracking')}
              onGoHome={() => setScreen('home')}
            />
          )}

          {screen === 'tracking' && (
            <TrackingScreen
              orderSummary={activeOrder}
              onBack={() => setScreen('order-placed')}
              onCompletePickup={handleCompletePickup}
            />
          )}

          {screen === 'order-delivered' && (
            <OrderDeliveredScreen
              orderSummary={activeOrder}
              greenMilesTotal={profile.greenMiles}
              onOpenProfile={handleOpenProfile}
              onBackHome={() => {
                setSelectedPickup(null);
                setActiveOrder(null);
                setScreen('home');
              }}
            />
          )}

          {screen === 'account' && (
            <AccountScreen
              profile={profile}
              onBack={() => setScreen('home')}
              onOpenGreenMiles={handleOpenProfile}
            />
          )}

          {screen === 'profile' && (
            <ProfileScreen
              profile={profile}
              onBack={() => setScreen('account')}
              onClaimReward={handleClaimReward}
            />
          )}

          {/* Full-screen solid green celebration overlay (only on eligible pickup completion) */}
          {celebrationData && (
            <CelebrationOverlay
              co2SavedG={celebrationData.co2SavedG}
              rupeesSaved={celebrationData.rupeesSaved}
              onDismiss={handleDismissCelebration}
            />
          )}
        </div>

        {/* Toggleable Side-by-Side Swiggy MCP Trace Drawer */}
        {showMcpDrawer && (
          <McpTraceDrawer
            traces={traces}
            onClear={() => setTraces([])}
            onResetDemo={handleResetDemo}
          />
        )}
      </div>
    </div>
  );
}
