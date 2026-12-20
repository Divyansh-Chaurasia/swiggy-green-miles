import React, { useEffect, useState } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import { ORDER_LOCATION_COORDS, OUTLET_COORDS } from '../data/campusData.js';
import { fetchOsrmRoute } from '../utils/routing.js';

const OUTLET_PIN_ICON = L.divIcon({
  html: `
    <div style="display:flex;flex-direction:column;align-items:center;white-space:nowrap;">
      <div style="background:#FC8019;color:#fff;font-size:9px;font-weight:800;padding:2px 6px;border-radius:9999px;border:1.5px solid #fff;box-shadow:0 3px 8px rgba(252,128,25,0.4);">Outlet</div>
      <div style="width:9px;height:9px;border-radius:9999px;background:#FC8019;border:2px solid #fff;box-shadow:0 2px 5px rgba(0,0,0,0.28);margin-top:2px;"></div>
    </div>
  `,
  className: 'preview-outlet-marker',
  iconSize: [52, 30],
  iconAnchor: [26, 26],
});

const HOSTEL_PIN_ICON = L.divIcon({
  html: `
    <div style="display:flex;flex-direction:column;align-items:center;white-space:nowrap;">
      <div style="width:12px;height:12px;border-radius:9999px;background:#2563EB;border:2.5px solid #fff;box-shadow:0 2px 7px rgba(37,99,235,0.5);"></div>
      <div style="margin-top:2px;background:#fff;color:#111827;font-size:8.5px;font-weight:800;padding:1px 5px;border-radius:9999px;border:1px solid #E5E7EB;box-shadow:0 2px 5px rgba(0,0,0,0.14);">Hostel</div>
    </div>
  `,
  className: 'preview-hostel-marker',
  iconSize: [48, 32],
  iconAnchor: [24, 6],
});

function createPickupPinIcon(label, eligible) {
  const bg = eligible ? '#0D5C2E' : '#FC8019';
  return L.divIcon({
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;white-space:nowrap;">
        <div style="background:${bg};color:#fff;font-size:9px;font-weight:800;padding:2px 7px;border-radius:9999px;border:1.5px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,0.25);">${label}</div>
        <div style="width:11px;height:11px;border-radius:9999px;background:${bg};border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);margin-top:2px;"></div>
      </div>
    `,
    className: 'preview-pickup-marker',
    iconSize: [110, 34],
    iconAnchor: [55, 29],
  });
}

function FitRouteBounds({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length < 2) return;
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [30, 30], animate: false });
  }, [map, points]);

  return null;
}

export function RoutePreviewMap({
  pickupCoords,
  pickupName = 'Pickup Point',
  eligible = true,
  heightClass = 'h-[195px]',
  showLegend = true,
}) {
  const [riderRoute, setRiderRoute] = useState({
    coords: [OUTLET_COORDS, pickupCoords],
    isFallback: true,
  });
  const [walkRoute, setWalkRoute] = useState({
    coords: [ORDER_LOCATION_COORDS, pickupCoords],
    isFallback: true,
  });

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

  const boundsPoints = [
    OUTLET_COORDS,
    ORDER_LOCATION_COORDS,
    pickupCoords,
    ...riderRoute.coords,
    ...walkRoute.coords,
  ];

  return (
    <div className="overflow-hidden rounded-[18px] border border-[#E9E9EB] bg-[#eaf1e8] shadow-sm">
      <div className={`relative w-full ${heightClass}`}>
        <MapContainer
          center={pickupCoords}
          zoom={15}
          zoomControl={false}
          dragging={false}
          scrollWheelZoom={false}
          doubleClickZoom={false}
          touchZoom={false}
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitRouteBounds points={boundsPoints} />

          {/* Rider road route (dashed orange) */}
          <Polyline
            positions={riderRoute.coords}
            pathOptions={{
              color: '#FC8019',
              weight: 3.5,
              opacity: 0.92,
              dashArray: riderRoute.isFallback ? '5, 7' : '7, 6',
              lineCap: 'round',
            }}
          />

          {/* Walking route (solid green when routed, dotted when fallback) */}
          <Polyline
            positions={walkRoute.coords}
            pathOptions={{
              color: eligible ? '#16A34A' : '#D97706',
              weight: 3.5,
              opacity: 0.95,
              dashArray: walkRoute.isFallback ? '3, 6' : undefined,
              lineCap: 'round',
            }}
          />

          <Marker position={OUTLET_COORDS} icon={OUTLET_PIN_ICON} />
          <Marker position={ORDER_LOCATION_COORDS} icon={HOSTEL_PIN_ICON} />
          <Marker
            position={pickupCoords}
            icon={createPickupPinIcon(pickupName, eligible)}
            zIndexOffset={500}
          />
        </MapContainer>
      </div>

      {showLegend && (
        <div className="flex items-center justify-between border-t border-[#E9E9EB] bg-white px-3 py-2 text-[10px] font-bold text-[#4B5563]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-4 border-t-[2.5px] border-dashed border-[#FC8019]" />
            Rider route
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className={`inline-block h-[2.5px] w-4 rounded-full ${
                eligible ? 'bg-[#16A34A]' : 'bg-amber-500'
              }`}
            />
            Walking path
          </span>
        </div>
      )}
    </div>
  );
}
