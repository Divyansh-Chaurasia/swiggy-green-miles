import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import {
  ArrowLeft,
  Footprints,
  Bike,
  Leaf,
  AlertTriangle,
  Crosshair,
  LocateFixed,
} from 'lucide-react';
import {
  CAMPUS_CENTER,
  GREEN_HUBS,
  ORDER_LOCATION_COORDS,
  OUTLET_COORDS,
  OUTLET_LABEL,
} from '../data/campusData.js';
import { evaluateGreenPickup } from '../utils/geo.js';
import { fetchOsrmRoute } from '../utils/routing.js';
import { PhoneStatusBar } from './PhoneStatusBar.jsx';
import swiggyLogo from '../assets/swiggy-logo.png';

// Clean floating pill marker matching Screenshot 4 ("Hostel Gate", "College Canteen", "Main Gate")
function createHubIcon(hub, isSelected) {
  const bg = isSelected ? '#0D5C2E' : '#FFFFFF';
  const textPrimary = isSelected ? '#FFFFFF' : '#111827';
  const textMiles = isSelected ? '#D1FAE5' : '#15803D';
  const textWalk = isSelected ? '#E5E7EB' : '#4B5563';
  const border = isSelected ? '#064E3B' : '#E5E7EB';
  const shadow = isSelected
    ? '0 10px 24px rgba(13, 92, 46, 0.38)'
    : '0 6px 16px rgba(2, 6, 12, 0.14)';
  const scale = isSelected ? 'scale(1.06)' : 'scale(0.98)';
  const dotColor = isSelected ? '#0D5C2E' : '#15803D';

  const html = `
    <div style="
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      transform: ${scale};
      transition: transform 0.18s ease;
      cursor: pointer;
      user-select: none;
    ">
      <div style="
        background: ${bg};
        border: 1.5px solid ${border};
        border-radius: 12px;
        padding: 6px 10px;
        box-shadow: ${shadow};
        white-space: nowrap;
        min-width: 112px;
        text-align: left;
      ">
        <div style="font-size: 12px; font-weight: 800; color: ${textPrimary}; line-height: 1.15;">
          ${hub.name}
        </div>
        <div style="display: flex; align-items: center; gap: 3px; font-size: 10px; font-weight: 700; color: ${textMiles}; margin-top: 2px;">
          <span style="font-size: 9px;">🍃</span>
          <span>+${hub.greenMiles} Green Miles</span>
        </div>
        <div style="font-size: 9.5px; font-weight: 600; color: ${textWalk}; margin-top: 1px;">
          ${hub.walkMinutes} min walk
        </div>
      </div>
      <div style="
        width: 0;
        height: 0;
        border-left: 6px solid transparent;
        border-right: 6px solid transparent;
        border-top: 7px solid ${bg};
        margin-top: -1px;
        filter: drop-shadow(0 2px 1px rgba(0,0,0,0.08));
      "></div>
      <div style="
        width: 10px;
        height: 10px;
        border-radius: 9999px;
        background: ${dotColor};
        border: 2px solid #FFFFFF;
        box-shadow: 0 2px 6px rgba(0,0,0,0.28);
        margin-top: 1px;
      "></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'green-hub-marker',
    iconSize: [130, 74],
    iconAnchor: [65, 69],
  });
}

// Pulsing blue "You" dot matching Screenshot 4
const YOU_ICON = L.divIcon({
  html: `
    <div style="position: relative; width: 48px; height: 54px; display: flex; flex-direction: column; align-items: center;">
      <div style="position: relative; width: 32px; height: 32px;">
        <div class="you-pulse-ring"></div>
        <div style="
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 16px;
          height: 16px;
          border-radius: 9999px;
          background: #2563EB;
          border: 3px solid #FFFFFF;
          box-shadow: 0 2px 8px rgba(37, 99, 235, 0.55);
        "></div>
      </div>
      <div style="
        margin-top: 1px;
        background: #FFFFFF;
        color: #111827;
        font-size: 10px;
        font-weight: 800;
        padding: 1px 7px;
        border-radius: 9999px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.16);
        border: 1px solid #E5E7EB;
        white-space: nowrap;
      ">You</div>
    </div>
  `,
  className: 'you-marker',
  iconSize: [48, 54],
  iconAnchor: [24, 16],
});

// Orange Restaurant Outlet Pin outside campus
const OUTLET_ICON = L.divIcon({
  html: `
    <div style="display: flex; flex-direction: column; align-items: center; white-space: nowrap;">
      <div style="
        background: #FC8019;
        color: #FFFFFF;
        font-size: 9.5px;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 9999px;
        box-shadow: 0 4px 10px rgba(252, 128, 25, 0.45);
        border: 1.5px solid #FFFFFF;
      ">Outlet</div>
      <div style="
        width: 10px;
        height: 10px;
        border-radius: 9999px;
        background: #FC8019;
        border: 2px solid #FFFFFF;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        margin-top: 2px;
      "></div>
    </div>
  `,
  className: 'outlet-marker',
  iconSize: [58, 34],
  iconAnchor: [29, 29],
});

function MapEventsBridge({ isCustomMode, onMoveStart, onCustomMoveEnd, panTarget }) {
  const map = useMap();

  useMapEvents({
    dragstart: () => {
      if (isCustomMode) onMoveStart?.();
    },
    moveend: () => {
      if (isCustomMode) {
        const c = map.getCenter();
        onCustomMoveEnd?.([Number(c.lat.toFixed(5)), Number(c.lng.toFixed(5))]);
      }
    },
  });

  useEffect(() => {
    if (!panTarget) return;
    if (panTarget.type === 'fit-all') {
      const bounds = L.latLngBounds([ORDER_LOCATION_COORDS, OUTLET_COORDS, ...GREEN_HUBS.map((h) => h.coords)]);
      map.fitBounds(bounds, { padding: [36, 36], animate: true });
    } else if (panTarget.type === 'center') {
      map.setView(panTarget.coords, panTarget.zoom ?? 15, { animate: true });
    }
  }, [panTarget, map]);

  return null;
}

export function PickupMapScreen({
  restaurant,
  onBack,
  onConfirmPickup,
  onLogTrace,
}) {
  const [selectedHubId, setSelectedHubId] = useState('college-canteen');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [customCoords, setCustomCoords] = useState([21.1232, 79.0515]);
  const [panTarget, setPanTarget] = useState(null);
  const [riderRoute, setRiderRoute] = useState({
    coords: [OUTLET_COORDS, GREEN_HUBS[1].coords],
    isFallback: true,
  });
  const [walkRoute, setWalkRoute] = useState({
    coords: [ORDER_LOCATION_COORDS, GREEN_HUBS[1].coords],
    isFallback: true,
  });
  const initialLoggedRef = useRef(false);

  const activeHub = useMemo(
    () => (isCustomMode ? null : GREEN_HUBS.find((h) => h.id === selectedHubId) || GREEN_HUBS[1]),
    [isCustomMode, selectedHubId]
  );

  const pickupCoords = isCustomMode ? customCoords : activeHub.coords;
  const pickupName = isCustomMode ? 'Custom Campus Pin' : activeHub.name;

  // Fetch real road (driving) & footpath (walking) geometry via public OSRM API
  useEffect(() => {
    let active = true;

    fetchOsrmRoute('driving', OUTLET_COORDS, pickupCoords).then((res) => {
      if (active) setRiderRoute(res);
    });

    fetchOsrmRoute('foot', ORDER_LOCATION_COORDS, pickupCoords).then((res) => {
      if (active) setWalkRoute(res);
    });

    return () => {
      active = false;
    };
  }, [pickupCoords[0], pickupCoords[1]]);

  const evaluation = useMemo(
    () =>
      evaluateGreenPickup({
        outletCoords: OUTLET_COORDS,
        orderCoords: ORDER_LOCATION_COORDS,
        pickupCoords,
        hubOverride: activeHub,
      }),
    [pickupCoords, activeHub]
  );

  const logValidationTraces = useCallback(
    (label, coords, evalResult, source) => {
      onLogTrace?.('create_address', {
        label,
        campus: 'VNIT Nagpur',
        lat: Number(coords[0].toFixed(5)),
        lng: Number(coords[1].toFixed(5)),
        selection_mode: source,
        reverse_geocode: false,
      }, {
        address_id: `addr_${label.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
        label,
        coordinates: { lat: Number(coords[0].toFixed(5)), lng: Number(coords[1].toFixed(5)) },
        status: 'saved',
      });

      onLogTrace?.(
        'validate_green_pickup',
        {
          outlet: { lat: OUTLET_COORDS[0], lng: OUTLET_COORDS[1], name: restaurant?.name || OUTLET_LABEL },
          order_location: { lat: ORDER_LOCATION_COORDS[0], lng: ORDER_LOCATION_COORDS[1] },
          pickup_point: { lat: Number(coords[0].toFixed(5)), lng: Number(coords[1].toFixed(5)), label },
        },
        {
          dist_outlet_to_order_m: evalResult.distOutletToOrderM,
          dist_outlet_to_pickup_m: evalResult.distOutletToPickupM,
          rider_saved_m: evalResult.riderSavedM,
          walk_distance_m: evalResult.walkDistM,
          eligible: evalResult.eligible,
          green_miles_preview: evalResult.greenMiles,
          reason: evalResult.eligible
            ? 'Rider route shortened — Green Hub verified'
            : 'Anti-cheat triggered: pickup is farther from outlet than order location',
        },
        evalResult.eligible ? 'ELIGIBLE' : 'BLOCKED'
      );
    },
    [onLogTrace, restaurant]
  );

  // Fire initial trace for default recommended College Canteen hub
  useEffect(() => {
    if (initialLoggedRef.current) return;
    initialLoggedRef.current = true;
    const defaultHub = GREEN_HUBS[1];
    const evalRes = evaluateGreenPickup({
      outletCoords: OUTLET_COORDS,
      orderCoords: ORDER_LOCATION_COORDS,
      pickupCoords: defaultHub.coords,
      hubOverride: defaultHub,
    });
    logValidationTraces(defaultHub.name, defaultHub.coords, evalRes, 'recommended_hub');
  }, [logValidationTraces]);

  const handleSelectHub = (hub) => {
    setIsCustomMode(false);
    setSelectedHubId(hub.id);
    const evalRes = evaluateGreenPickup({
      outletCoords: OUTLET_COORDS,
      orderCoords: ORDER_LOCATION_COORDS,
      pickupCoords: hub.coords,
      hubOverride: hub,
    });
    logValidationTraces(hub.name, hub.coords, evalRes, 'recommended_hub');
  };

  const handleToggleCustomMode = () => {
    if (!isCustomMode) {
      setIsCustomMode(true);
      const startCoords = [21.1232, 79.0515];
      setCustomCoords(startCoords);
      setPanTarget({ type: 'center', coords: startCoords, zoom: 15, ts: Date.now() });
      const evalRes = evaluateGreenPickup({
        outletCoords: OUTLET_COORDS,
        orderCoords: ORDER_LOCATION_COORDS,
        pickupCoords: startCoords,
        hubOverride: null,
      });
      logValidationTraces('Custom Campus Pin', startCoords, evalRes, 'custom_center_pin');
    } else {
      handleSelectHub(GREEN_HUBS[1]);
      setPanTarget({ type: 'center', coords: CAMPUS_CENTER, zoom: 15, ts: Date.now() });
    }
  };

  const handleCustomMoveEnd = useCallback(
    (coords) => {
      setIsDragging(false);
      setCustomCoords(coords);
      const evalRes = evaluateGreenPickup({
        outletCoords: OUTLET_COORDS,
        orderCoords: ORDER_LOCATION_COORDS,
        pickupCoords: coords,
        hubOverride: null,
      });
      logValidationTraces('Custom Campus Pin', coords, evalRes, 'custom_center_pin_drag');
    },
    [logValidationTraces]
  );

  const handleConfirm = () => {
    onConfirmPickup({
      name: pickupName,
      coords: pickupCoords,
      hubId: activeHub?.id || 'custom-pin',
      isCustom: isCustomMode,
      riderSavedM: evaluation.riderSavedM,
      eligible: evaluation.eligible,
      pendingMiles: evaluation.greenMiles,
      evaluation,
    });
  };

  const routeLineColor = evaluation.eligible ? '#0D5C2E' : '#D97706';

  return (
    <div className="relative flex h-full w-full flex-col bg-white text-[#02060C]">
      {/* Exact Header matching Screenshot 4 */}
      <div className="z-20 shrink-0 bg-white shadow-sm">
        <PhoneStatusBar />
        <div className="flex items-center justify-between px-3.5 pb-2.5 pt-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-neutral-100 active:scale-95"
              aria-label="Back to cart"
            >
              <ArrowLeft className="h-5 w-5 text-[#02060C] stroke-[2.4]" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-[16.5px] font-extrabold leading-tight tracking-tight text-[#02060C]">
                Choose a pickup point
              </h1>
              <p className="text-[11.5px] font-medium text-[#686B78]">
                VNIT Nagpur
              </p>
            </div>
          </div>

          <img src={swiggyLogo} alt="Swiggy" className="h-7 w-7 rounded-lg object-contain shrink-0" />
        </div>
      </div>

      {/* Hybrid Interactive Leaflet Map Area */}
      <div className="relative flex-1 overflow-hidden">
        <MapContainer
          center={CAMPUS_CENTER}
          zoom={15}
          zoomControl={false}
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapEventsBridge
            isCustomMode={isCustomMode}
            onMoveStart={() => setIsDragging(true)}
            onCustomMoveEnd={handleCustomMoveEnd}
            panTarget={panTarget}
          />

          {/* Rider road route (Outlet -> Selected Pickup Point, dashed orange) */}
          <Polyline
            positions={riderRoute.coords}
            pathOptions={{
              color: '#FC8019',
              weight: 3.5,
              opacity: 0.9,
              dashArray: riderRoute.isFallback ? '5, 7' : '7, 6',
              lineCap: 'round',
            }}
          />

          {/* Walking footpath route (User Hostel -> Selected Pickup Point, solid green) */}
          <Polyline
            positions={walkRoute.coords}
            pathOptions={{
              color: routeLineColor,
              weight: 4,
              opacity: 0.95,
              dashArray: walkRoute.isFallback ? '3, 7' : undefined,
              lineCap: 'round',
            }}
          />

          {/* Outlet Pin outside campus */}
          <Marker position={OUTLET_COORDS} icon={OUTLET_ICON} />

          {/* "You" blue pulsing order location pin */}
          <Marker position={ORDER_LOCATION_COORDS} icon={YOU_ICON} />

          {/* 3 Swiggy-recommended Green Hubs */}
          {GREEN_HUBS.map((hub) => (
            <Marker
              key={hub.id}
              position={hub.coords}
              icon={createHubIcon(hub, !isCustomMode && selectedHubId === hub.id)}
              eventHandlers={{
                click: () => handleSelectHub(hub),
              }}
              zIndexOffset={!isCustomMode && selectedHubId === hub.id ? 600 : 200}
            />
          ))}
        </MapContainer>

        {/* Fixed Center Pin overlay (Swiggy-style) when Custom Pin Mode is active */}
        {isCustomMode && (
          <div className="pointer-events-none absolute inset-0 z-[500] flex items-center justify-center">
            <div className="-translate-y-7 flex flex-col items-center">
              <div
                className={`mb-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold shadow-md transition-colors ${
                  evaluation.eligible
                    ? 'bg-[#0D5C2E] text-white'
                    : 'bg-amber-600 text-white'
                }`}
              >
                {isDragging ? 'Moving pin...' : 'Custom Campus Pin'}
              </div>
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border-[2.5px] border-white shadow-xl transition-transform ${
                  evaluation.eligible ? 'bg-[#16A34A]' : 'bg-amber-500'
                } ${isDragging ? '-translate-y-2 scale-110' : ''}`}
              >
                <div className="h-2.5 w-2.5 rounded-full bg-white" />
              </div>
              <div
                className={`-mt-0.5 h-3.5 w-[3px] rounded-b-full ${
                  evaluation.eligible ? 'bg-[#16A34A]' : 'bg-amber-500'
                }`}
              />
              <div className="mt-0.5 h-1.5 w-3 rounded-full bg-black/25 blur-[1px]" />
            </div>
          </div>
        )}

        {/* Top Floating Controls: Custom Pin Toggle + Fit All + Anti-Cheat quick demo */}
        <div className="absolute left-3 right-3 top-2.5 z-[600] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleToggleCustomMode}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold shadow-md transition active:scale-95 ${
              isCustomMode
                ? 'border-[#0D5C2E] bg-[#0D5C2E] text-white'
                : 'border-neutral-200 bg-white/95 text-[#02060C] backdrop-blur-sm'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
            {isCustomMode ? 'Exit custom pin' : 'Pin custom pickup point'}
          </button>

          <button
            type="button"
            onClick={() => setPanTarget({ type: 'fit-all', ts: Date.now() })}
            title="Show Outlet, You & Hubs"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-[#FC8019] shadow-md backdrop-blur-sm active:scale-95"
          >
            <LocateFixed className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bottom Sheet matching Screenshot 4 */}
      <div className="relative z-20 shrink-0 rounded-t-[26px] bg-white px-4 pb-5 pt-2.5 shadow-swiggy-sheet">
        {/* Drag handle */}
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-neutral-300" />

        {evaluation.eligible ? (
          <>
            {/* Green Eligible Pill */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#15803D]">
                {activeHub?.recommended
                  ? 'Recommended'
                  : isCustomMode
                    ? 'Green Eligible Custom Pin'
                    : 'Green Hub'}
              </span>
              <span className="font-mono text-[10px] font-semibold text-[#686B78]">
                {evaluation.riderSavedM}m shorter ride
              </span>
            </div>

            {/* Hub Title */}
            <h2 className="mt-1.5 text-[21px] font-extrabold tracking-tight text-[#02060C]">
              {pickupName}
            </h2>

            {/* Walk & Rider ETA Row */}
            <div className="mt-1 flex items-center gap-2.5 text-[12.5px] font-semibold text-[#374151]">
              <span className="flex items-center gap-1">
                <Footprints className="h-3.5 w-3.5 text-[#111827]" />
                {evaluation.walkMinutes} min walk
              </span>
              <span className="text-neutral-300">|</span>
              <span className="flex items-center gap-1">
                <Bike className="h-3.5 w-3.5 text-[#111827]" />
                Rider arrives in 15 min
              </span>
            </div>

            {/* Soft Green Reward Card with Coin Icon matching Screenshot 4 */}
            <div className="mt-3 flex items-center gap-3 rounded-[16px] border border-[#BBF7D0] bg-[#ECFDF3] px-3.5 py-2.5">
              {/* Styled 3D leaf coin badge */}
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#22C55E] via-[#16A34A] to-[#0D5C2E] shadow-md ring-2 ring-[#BBF7D0]">
                <Leaf className="h-5 w-5 text-white drop-shadow-sm" />
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-yellow-300 ring-2 ring-white" />
              </div>
              <div>
                <div className="text-[16px] font-extrabold leading-tight text-[#0D5C2E]">
                  Earn {evaluation.greenMiles} Green Miles
                </div>
                <div className="mt-0.5 text-[12px] font-semibold text-[#166534]">
                  {evaluation.savedKm} km less for your rider
                </div>
              </div>
            </div>

            {/* Solid Swiggy Orange CTA */}
            <button
              type="button"
              onClick={handleConfirm}
              className="mt-3.5 h-[50px] w-full rounded-[14px] bg-[#FC8019] text-[15.5px] font-extrabold text-white shadow-md transition hover:bg-[#E66E0C] active:scale-[0.985]"
            >
              Confirm pickup point
            </button>
          </>
        ) : (
          <>
            {/* Anti-Cheat Triggered Warning Sheet */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800">
                <AlertTriangle className="h-3 w-3" />
                Not Green Eligible — 0 Green Miles
              </span>
            </div>

            <h2 className="mt-1.5 text-[20px] font-extrabold tracking-tight text-[#02060C]">
              {pickupName}
            </h2>

            <div className="mt-2.5 flex items-start gap-2.5 rounded-[14px] border border-amber-300 bg-amber-50 p-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="text-[12px] leading-snug text-amber-900">
                <p className="font-bold">
                  Pickup point is farther from the outlet than your order location.
                </p>
                <p className="mt-1 text-[11px] font-medium text-amber-800">
                  Adds +{Math.abs(evaluation.riderSavedM)}m extra distance for rider (
                  {evaluation.distOutletToPickupM}m vs {evaluation.distOutletToOrderM}m).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              className="mt-3.5 h-[50px] w-full rounded-[14px] bg-[#FC8019] text-[15.5px] font-extrabold text-white shadow-md transition hover:bg-[#E66E0C] active:scale-[0.985]"
            >
              Confirm normal pickup
            </button>
          </>
        )}
      </div>
    </div>
  );
}
