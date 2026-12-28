// market-range.ts
// What every page says when a case has no market range.

import { MarketRange } from '../models/ValuationEstimate';

/** Whether there is a range to compare an amount with. */
export function hasMarketRange(range: MarketRange | null | undefined): boolean {
  return Number(range?.lowRange ?? 0) > 0 && Number(range?.highRange ?? 0) > 0;
}

/**
 * Why there is no range. The vehicle is named because a mistyped model is the usual reason
 * for finding nothing. Without generatedAt the server never finished a search.
 */
export function noRangeReason(
  range: MarketRange | null | undefined,
  vehicle: { make?: string; model?: string } | null | undefined
): string {
  if (!range?.generatedAt) return 'Market range not available right now.';
  const name = [vehicle?.make, vehicle?.model].filter(Boolean).join(' ').toUpperCase();
  return `No listings found for ${name || 'this vehicle'}. Check the make and model.`;
}
