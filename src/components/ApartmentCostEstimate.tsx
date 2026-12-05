import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import type { ApartmentSlot, Language, Project1961Data } from '../types';
import { estimateApartmentCost } from '../lib/apartmentCost';

const text = {
  he: {
    title:'אומדן עלות', price:'מחיר למ״ר במודל', total:'טווח עלות משוער', equity:'הון עצמי', funding:'מימון משוער', note:'חישוב לפי טווח השטח והמחיר במודל בלבד. אינו כולל הצמדה, שדרוגים, חניה/מחסן, מסים, עו״ד, עלויות מימון או מחיר סופי מהיזם.', unavailable:'אין די נתונים לאומדן עלות.',
  },
  en: {
    title:'Cost estimate', price:'Model price per m²', total:'Estimated price range', equity:'Equity', funding:'Estimated financing', note:'Uses only the model area band and model price. It excludes indexation, upgrades, parking/storage, taxes, legal and financing costs, and any final developer price.', unavailable:'Not enough data for a cost estimate.',
  },
} as const;
const equityChoices = [20, 25, 30, 40] as const;

export function ApartmentCostEstimate({ apt, project, lang }: { apt: ApartmentSlot; project: Project1961Data; lang: Language }) {
  const [equityPct, setEquityPct] = useState<number>(25);
  const estimate = useMemo(() => estimateApartmentCost(apt.est_net_sqm_band, project.price_per_sqm_nis), [apt.est_net_sqm_band, project.price_per_sqm_nis]);
  const copy = text[lang];
  const money = (value: number) => new Intl.NumberFormat(lang === 'he' ? 'he-IL' : 'en-IL', {style:'currency',currency:'ILS',maximumFractionDigits:0}).format(value);
  if (!estimate) return <p className="text-[10px] text-slate-400">{copy.unavailable}</p>;
  const range = (min: number, max: number) => `${money(min)}–${money(max)}`;
  const equity = [estimate.minPriceNis * equityPct / 100, estimate.maxPriceNis * equityPct / 100] as const;
  const funding = [estimate.minPriceNis - equity[0], estimate.maxPriceNis - equity[1]] as const;
  return <details className="rounded-xl bg-slate-900/60 border border-slate-700/70 text-[11px] group">
    <summary className="px-2.5 py-2 cursor-pointer flex items-center justify-between text-slate-200 font-semibold list-none">
      <span className="inline-flex items-center gap-1.5"><Calculator className="w-3.5 h-3.5 text-emerald-300" />{copy.title}</span>
      <span className="text-[10px] text-emerald-200">{money(project.price_per_sqm_nis)}/m²</span>
    </summary>
    <div className="px-2.5 pb-2.5 pt-1 border-t border-slate-800 space-y-2">
      <div className="grid grid-cols-2 gap-1.5 text-[10px]"><div><span className="block text-slate-400">{copy.price}</span><bdi>{money(project.price_per_sqm_nis)}</bdi></div>
        <div><span className="block text-slate-400">{copy.total}</span><bdi>{range(estimate.minPriceNis, estimate.maxPriceNis)}</bdi></div></div>
      <div><span className="block text-[10px] text-slate-400 mb-1">{copy.equity}</span><div className="flex gap-1">{equityChoices.map(choice => <button type="button" key={choice} onClick={() => setEquityPct(choice)} aria-pressed={equityPct === choice}
        className={`flex-1 rounded-md py-1 text-[10px] font-semibold cursor-pointer ${equityPct === choice ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{choice}%</button>)}</div></div>
      <div className="grid grid-cols-2 gap-1.5 text-[10px]"><div><span className="block text-slate-400">{copy.equity}</span><bdi>{range(...equity)}</bdi></div>
        <div><span className="block text-slate-400">{copy.funding}</span><bdi>{range(...funding)}</bdi></div></div>
      <p className="text-[9px] leading-snug text-slate-400">{copy.note}</p>
    </div>
  </details>;
}
