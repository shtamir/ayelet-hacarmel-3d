import type { ApartmentSlot, Plot1961 } from '../types';

export type ProximityTier = 'close' | 'nearby' | 'separated';

export interface ApartmentProximity {
  neighbor: ApartmentSlot | null;
  distanceM: number | null;
  samePlot: boolean;
  tier: ProximityTier;
}

/**
 * A deliberately modest spatial cue: centre-to-centre balcony distance only.
 * It does not infer window alignment, sightlines, foliage, walls or legal privacy.
 */
export function nearestModeledBalcony(apt: ApartmentSlot, plots: readonly Plot1961[]): ApartmentProximity {
  let neighbor: ApartmentSlot | null = null;
  let distanceM = Infinity;
  for (const plot of plots) for (const candidate of plot.apartments) {
    if (candidate.id === apt.id) continue;
    const [ax, ay, az] = apt.balcony_world_3js;
    const [bx, by, bz] = candidate.balcony_world_3js;
    const distance = Math.hypot(ax - bx, ay - by, az - bz);
    if (distance < distanceM) { neighbor = candidate; distanceM = distance; }
  }
  if (!neighbor) return { neighbor:null, distanceM:null, samePlot:false, tier:'separated' };
  return {
    neighbor,
    distanceM,
    samePlot: neighbor.plot === apt.plot,
    tier: distanceM < 12 ? 'close' : distanceM < 25 ? 'nearby' : 'separated',
  };
}
