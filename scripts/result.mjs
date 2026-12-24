export function extractBookingCode(text) {
  const matches = String(text).match(/\b[A-Z0-9]{6,14}\b/g) ?? [];
  const ignored = new Set([
    "BETPAWA",
    "BETSLIP",
    "BOOKING",
    "SHARE",
    "BOOK",
    "CODE",
  ]);
  return matches.find((value) => !ignored.has(value)) ?? null;
}
