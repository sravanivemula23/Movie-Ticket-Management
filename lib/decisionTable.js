// US-010: Route Booking Request by Show Type
// Mirrors a Pega "Decision Table": Show Type -> Work Queue.
// PremiumShowQueue for premium/special screenings, StandardShowQueue for everything else.

const PREMIUM_SHOW_TYPES = new Set(["Premium", "IMAX", "3D"]);

export function resolveQueue(showType) {
  return PREMIUM_SHOW_TYPES.has(showType) ? "PremiumShowQueue" : "StandardShowQueue";
}
