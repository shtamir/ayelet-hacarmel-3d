export interface ApartmentCostEstimate {
  minAreaM2: number;
  maxAreaM2: number;
  minPriceNis: number;
  maxPriceNis: number;
}

export function estimateApartmentCost(areaBand: string, pricePerSqmNis: number): ApartmentCostEstimate | null {
  const numbers = areaBand.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  if (numbers.length < 2 || !Number.isFinite(pricePerSqmNis) || pricePerSqmNis <= 0) return null;
  const [minAreaM2, maxAreaM2] = [Math.min(...numbers), Math.max(...numbers)];
  return { minAreaM2, maxAreaM2, minPriceNis:minAreaM2 * pricePerSqmNis, maxPriceNis:maxAreaM2 * pricePerSqmNis };
}
