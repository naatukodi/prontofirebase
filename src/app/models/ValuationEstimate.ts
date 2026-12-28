// src/app/models/ValuationEstimate.ts

export interface ValuationEstimate {
  lowRange: number;
  midRange: number;
  highRange: number;
  rawResponse: string;
  // The listings the range was worked out from, and when they were read.
  // Absent on ranges made before the backend searched listing sites.
  rationale?: string | null;
  comparables?: ValuationComparable[] | null;
  generatedAt?: string | null;
}

/**
 * The market range as the server answers it. Without amounts when it searched and found
 * nothing: generatedAt is then still set, and rationale says why.
 */
export interface MarketRange {
  lowRange?: number | null;
  midRange?: number | null;
  highRange?: number | null;
  rationale?: string | null;
  comparables?: ValuationComparable[] | null;
  generatedAt?: string | null;
}

export interface ValuationComparable {
  site: string;
  title?: string | null;
  url?: string | null;
  price?: number | null;
  year?: number | null;
  km?: number | null;
  location?: string | null;
}
