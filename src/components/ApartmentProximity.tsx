import type { ApartmentSlot, Language, Plot1961 } from '../types';
import { nearestModeledBalcony } from '../lib/apartmentProximity';

const text = {
  he: {
    heading: 'קרבת מרפסות במודל', close: 'מרפסת סמוכה מאוד', nearby: 'מרפסת סמוכה', separated: 'מרווח בין מרפסות',
    samePlot: 'באותו מגרש', otherPlot: 'במגרש סמוך', note: 'מרחק בין מרכזי מרפסות במודל בלבד; אינו בודק חלונות, קווי ראייה, עצים או פרטיות בפועל.',
  },
  en: {
    heading: 'Modeled balcony proximity', close: 'Very close modeled balcony', nearby: 'Nearby modeled balcony', separated: 'More separation in model',
    samePlot: 'same plot', otherPlot: 'another plot', note: 'Balcony-centre distance only; it does not test windows, sightlines, vegetation or actual privacy.',
  },
} as const;

export function ApartmentProximity({ apt, plots, lang }: { apt: ApartmentSlot; plots: readonly Plot1961[]; lang: Language }) {
  const result = nearestModeledBalcony(apt, plots);
  if (!result.neighbor || result.distanceM === null) return null;
  const copy = text[lang];
  const label = result.tier === 'close' ? copy.close : result.tier === 'nearby' ? copy.nearby : copy.separated;
  const color = result.tier === 'close' ? 'text-rose-100 border-rose-300/40 bg-rose-950/25'
    : result.tier === 'nearby' ? 'text-amber-100 border-amber-300/40 bg-amber-950/25' : 'text-emerald-100 border-emerald-300/35 bg-emerald-950/25';
  return <div className={`rounded-lg border px-2 py-1.5 text-[10px] leading-snug ${color}`}>
    <div className="flex items-center justify-between gap-2"><strong>{copy.heading}</strong><bdi dir="ltr">~{Math.round(result.distanceM)} m</bdi></div>
    <p className="mt-0.5">{label} · {result.samePlot ? copy.samePlot : copy.otherPlot}</p>
    <p className="mt-1 text-[9px] opacity-80">{copy.note}</p>
  </div>;
}
