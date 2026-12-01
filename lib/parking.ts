// The Dirty South parking map: one drawing of where to leave the car in Old Sevier
// and along the South Waterfront. It began as "Parking for The 808" (No. 18,
// 2026-10-14) and became the neighbourhood's map on 2026-12-01 (Andy), when Council
// Place closed to cars. A redraw gets a new filename, never a same-name swap.
export const PARKING_MAP = "/assets/diagrams/dirty-south-parking-v5.svg";
export const PARKING_PAGE = "/parking";
export const PARKING_NAME = "Dirty South parking map";

/** Venues that sit inside the map's frame, so their pages can point at it. */
const ON_THE_MAP = new Set([
  "the-808", "borderland-playhouse", "honeybee-coffee", "fly-by-night", "redbud-kitchen",
  "southside-garage", "south-coast-pizza", "angry-dumplings", "sevier-ave-burger",
  "alliance-brewing", "the-pink-cactus", "earls", "trailhead", "printshop", "suttree-landing",
  "old-sevier-district",
]);
export const onParkingMap = (venueKey: string) => ON_THE_MAP.has(venueKey);

/** Place pills the map covers. */
export const placeOnParkingMap = (placeKey: string) => placeKey === "old-sevier" || placeKey === "suttree-landing";
