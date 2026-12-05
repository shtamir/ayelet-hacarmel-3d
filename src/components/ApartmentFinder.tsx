import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { ApartmentSlot, Plot1961, ProjectId } from '../types';
import { useAppStore } from '../store/useAppStore';
import { inferProjectForPlot } from '../lib/geo';

type ProjectFilter = 'all' | ProjectId;
type RoomFilter = 'all' | '3' | '4' | '5';
type SlotFilter = 'all' | ApartmentSlot['slot_type'];

const slotLabels = {
  he: {
    all: 'כל הסוגים', garden: 'גן', terraced: 'מדורג', small_20pct: 'קטנה', penthouse: 'גג',
  },
  en: {
    all: 'All types', garden: 'Garden', terraced: 'Terraced', small_20pct: 'Small', penthouse: 'Penthouse',
  },
} as const;

const roomMatches = (apt: ApartmentSlot, rooms: RoomFilter) => rooms === 'all' || apt.est_rooms.split('–').includes(rooms);

function matchesSearch(apt: ApartmentSlot, query: string) {
  if (!query) return true;
  const text = [apt.label_he, apt.label_en, apt.plot, apt.building, apt.est_rooms, apt.est_net_sqm_band, apt.primary_aspect]
    .join(' ').toLocaleLowerCase();
  return text.includes(query.toLocaleLowerCase().trim());
}

export function ApartmentFinder({ plots, isMobile }: { plots: Plot1961[]; isMobile: boolean }) {
  const lang = useAppStore(s => s.lang);
  const activeProject = useAppStore(s => s.activeProject);
  const finderOpen = useAppStore(s => s.finderOpen);
  const setFinderOpen = useAppStore(s => s.setFinderOpen);
  const selectPlot = useAppStore(s => s.selectPlot);
  const selectBuildingCode = useAppStore(s => s.selectBuildingCode);
  const selectApt = useAppStore(s => s.selectApt);
  const [query, setQuery] = useState('');
  const [project, setProject] = useState<ProjectFilter>('all');
  const [rooms, setRooms] = useState<RoomFilter>('all');
  const [kind, setKind] = useState<SlotFilter>('all');

  useEffect(() => {
    if (!finderOpen) return;
    setProject(activeProject === 'both' ? 'all' : activeProject);
  }, [finderOpen, activeProject]);

  const results = useMemo(() => plots.flatMap(plot => plot.apartments.map(apt => ({ apt, plot })))
    .filter(({ apt }) => (project === 'all' || inferProjectForPlot(apt.plot) === project)
      && roomMatches(apt, rooms)
      && (kind === 'all' || apt.slot_type === kind)
      && matchesSearch(apt, query))
    .sort((a, b) => b.apt.elevation_asl_m - a.apt.elevation_asl_m || Number(a.apt.plot) - Number(b.apt.plot)),
  [plots, project, rooms, kind, query]);

  if (!finderOpen) return null;
  const he = lang === 'he';
  const choose = (apt: ApartmentSlot) => {
    selectPlot(apt.plot, apt.id);
    selectBuildingCode(apt.building);
    selectApt(apt.id, true);
    setFinderOpen(false);
  };
  const reset = () => { setQuery(''); setRooms('all'); setKind('all'); setProject(activeProject === 'both' ? 'all' : activeProject); };
  const projectLabel = (id: ProjectFilter) => id === 'all' ? (he ? 'שניהם' : 'Both') : id;

  return (
    <aside id="apartment-finder" role="dialog" aria-modal="false" aria-label={he ? 'חיפוש דירה' : 'Apartment finder'}
      dir={he ? 'rtl' : 'ltr'}
      className={isMobile
        ? 'fixed inset-x-3 bottom-[62px] z-40 max-h-[70dvh] glass-panel rounded-2xl shadow-2xl flex flex-col overflow-hidden'
        : 'fixed top-[68px] start-3 z-40 w-[340px] max-h-[calc(100dvh-146px)] glass-panel rounded-2xl shadow-2xl flex flex-col overflow-hidden'}>
      <div className="p-3 border-b border-slate-700/70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0"><Search className="w-4 h-4 text-sky-300 shrink-0" />
          <div><h2 className="text-sm font-bold text-white">{he ? 'מציאת דירה' : 'Apartment finder'}</h2>
            <p className="text-[10px] text-slate-400">{he ? 'לפי פרויקט, חדרים וסוג דירה' : 'Project, rooms and apartment type'}</p></div></div>
        <button type="button" onClick={() => setFinderOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          aria-label={he ? 'סגור חיפוש דירה' : 'Close apartment finder'}><X className="w-4 h-4" /></button>
      </div>
      <div className="p-3 space-y-2.5 border-b border-slate-700/60">
        <label className="relative block"><span className="sr-only">{he ? 'חיפוש' : 'Search'}</span>
          <Search aria-hidden="true" className="absolute top-1/2 -translate-y-1/2 start-2.5 w-3.5 h-3.5 text-slate-400" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder={he ? 'מגרש, בניין, קומה או חדרים' : 'Plot, building, floor or rooms'}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/75 py-2 ps-8 pe-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-sky-400" />
        </label>
        <div className="grid grid-cols-3 gap-1" role="group" aria-label={he ? 'פרויקט' : 'Project'}>
          {(['all', '1961', '1960'] as ProjectFilter[]).map(id => <button key={id} type="button" onClick={() => setProject(id)} aria-pressed={project === id}
            className={`rounded-lg py-1.5 text-[11px] font-semibold cursor-pointer ${project === id ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{projectLabel(id)}</button>)}
        </div>
        <div className="flex items-center gap-1.5"><SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <div className="flex flex-wrap gap-1" role="group" aria-label={he ? 'חדרים' : 'Rooms'}>
            {(['all', '3', '4', '5'] as RoomFilter[]).map(id => <button key={id} type="button" onClick={() => setRooms(id)} aria-pressed={rooms === id}
              className={`rounded-md px-2 py-1 text-[10px] font-semibold cursor-pointer ${rooms === id ? 'bg-sky-500/30 text-sky-100 border border-sky-400/70' : 'bg-slate-800 text-slate-300 border border-transparent hover:bg-slate-700'}`}>{id === 'all' ? (he ? 'הכול' : 'Any') : `${id} ${he ? 'חד׳' : 'rm'}`}</button>)}
          </div></div>
        <div className="flex flex-wrap gap-1" role="group" aria-label={he ? 'סוג דירה' : 'Apartment type'}>
          {(['all', 'garden', 'terraced', 'small_20pct', 'penthouse'] as SlotFilter[]).map(id => <button key={id} type="button" onClick={() => setKind(id)} aria-pressed={kind === id}
            className={`rounded-md px-2 py-1 text-[10px] font-semibold cursor-pointer ${kind === id ? 'bg-amber-500/25 text-amber-100 border border-amber-300/60' : 'bg-slate-800 text-slate-300 border border-transparent hover:bg-slate-700'}`}>{slotLabels[lang][id]}</button>)}
        </div>
      </div>
      <div className="px-3 py-2 flex items-center justify-between text-[11px] text-slate-400">
        <span>{he ? `${results.length} תוצאות · ממוין לפי גובה` : `${results.length} results · highest first`}</span>
        <button type="button" onClick={reset} className="text-sky-300 hover:underline cursor-pointer">{he ? 'איפוס' : 'Reset'}</button>
      </div>
      <div className="flex-1 overflow-y-auto custom-scroll px-3 pb-3 space-y-1.5">
        {results.length === 0 ? <p className="rounded-xl bg-slate-900/70 p-3 text-xs text-slate-400">{he ? 'לא נמצאה דירה שמתאימה לסינון.' : 'No apartment matches these filters.'}</p>
          : results.map(({ apt }) => <button key={apt.id} type="button" onClick={() => choose(apt)}
            className="w-full text-start rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-sky-400/75 hover:bg-sky-950/40 p-2.5 transition-colors cursor-pointer">
            <div className="flex justify-between gap-2 text-xs font-bold text-white"><span>{he ? apt.label_he : apt.label_en}</span>
              <span className="text-sky-200 whitespace-nowrap">{he ? 'לנוף' : 'View'}</span></div>
            <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] text-slate-300"><span>{apt.est_rooms} {he ? 'חד׳' : 'rm'}</span><span>·</span><span>{apt.est_net_sqm_band} {he ? 'מ״ר' : 'm²'}</span><span>·</span><span>{he ? 'קומה' : 'Floor'} {apt.floor}</span><span>·</span><span>{apt.primary_aspect}</span></div>
          </button>)}
      </div>
      <p className="px-3 py-2 border-t border-slate-700/60 text-[10px] leading-snug text-slate-400">{he ? 'החדרים והשטחים הם הערכות מהמודל, לא מפרט מכר או תכנית היתר.' : 'Room and area bands are model estimates, not a sale specification or permit plan.'}</p>
    </aside>
  );
}
