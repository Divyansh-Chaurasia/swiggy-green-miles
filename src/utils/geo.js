import L from 'leaflet';

/**
 * Computes pin-to-pin eligibility and sustainability metrics
 * strictly using Leaflet's built-in spherical distanceTo().
 *
 * riderSavedM = dist(Outlet, OrderLocation) - dist(Outlet, ChosenPickup)
 * CO2 saved uses ~145 g CO2/km for a typical petrol two-wheeler.
 */
export function evaluateGreenPickup({
  outletCoords,
  orderCoords,
  pickupCoords,
  hubOverride = null,
}) {
  const outlet = L.latLng(outletCoords[0], outletCoords[1]);
  const order = L.latLng(orderCoords[0], orderCoords[1]);
  const pickup = L.latLng(pickupCoords[0], pickupCoords[1]);

  const distOutletToOrderM = Math.round(outlet.distanceTo(order));
  const distOutletToPickupM = Math.round(outlet.distanceTo(pickup));
  const walkDistM = Math.round(order.distanceTo(pickup));

  const riderSavedM = distOutletToOrderM - distOutletToPickupM;
  const eligible = riderSavedM > 0;

  const origKm = Number((distOutletToOrderM / 1000).toFixed(2));
  const actualKm = Number((distOutletToPickupM / 1000).toFixed(2));

  // Walking time (~78m/min brisk campus walk)
  const walkMinutes = hubOverride
    ? hubOverride.walkMinutes
    : Math.max(1, Math.round(walkDistM / 78));

  // Green miles awarded: use preset exact hub miles when hub selected,
  // otherwise scale dynamically based on rider meters saved.
  let greenMiles = 0;
  if (eligible) {
    if (hubOverride) {
      greenMiles = hubOverride.greenMiles;
    } else {
      greenMiles = Math.max(10, Math.min(180, Math.round(riderSavedM / 9.5 / 5) * 5));
    }
  }

  // Emissions saved (~145 g CO2/km for a petrol two-wheeler)
  const savedKm = eligible ? Number((riderSavedM / 1000).toFixed(1)) : 0;
  const co2SavedG = eligible ? Math.round((riderSavedM / 1000) * 145) : 0;
  const rupeesSaved = eligible
    ? hubOverride?.id === 'college-canteen'
      ? 24
      : Math.max(10, Math.min(45, Math.round(riderSavedM * 0.043)))
    : 0;

  return {
    distOutletToOrderM,
    distOutletToPickupM,
    origKm,
    actualKm,
    walkDistM,
    riderSavedM,
    savedKm,
    eligible,
    walkMinutes,
    greenMiles,
    co2SavedG,
    rupeesSaved,
  };
}
