import { Bookmark, Trash2, X } from 'lucide-react';
import type { ApartmentSlot, Plot1961 } from '../types';
import { useAppStore } from '../store/useAppStore';

export function ShortlistDrawer({ plots, isMobile }: { plots: Plot1961[]; isMobile: boolean }) {
  const lang = useAppStore(s => s.lang);
  const shortlistOpen = useAppStore(s => s.shortlistOpen);
  const shortlistAptIds = useAppStore(s => s.shortlistAptIds);
  const setShortlistOpen = useAppStore(s => s.setShortlistOpen);
  const toggleShortlistApt = useAppStore(s => s.toggleShortlistApt);
  const clearShortlist = useAppStore(s => s.clearShortlist);
  const selectPlot = useAppStore(s => s.selectPlot);
  const selectBuildingCode = useAppStore(s => s.selectBuildingCode);
  const selectApt = useAppStore(s => s.selectApt);

  if (!shortlistOpen) return null;
  const byId = new Map<string, ApartmentSlot>();
  plots.forEach(plot => plot.apartments.forEach(apt => byId.set(apt.id, apt)));
  const entries = shortlistAptIds.map(id => byId.get(id)).filter((apt): apt is ApartmentSlot => Boolean(apt));
  const he = lang === 'he';
  const choose = (apt: ApartmentSlot) => {
    selectPlot(apt.plot, apt.id);
    selectBuildingCode(apt.building);
    selectApt(apt.id, true);
    setShortlistOpen(false);
  };

  return (
    <aside id="apartment-shortlist" role="dialog" aria-modal="false" aria-label={he ? 'המועדפים שלי' : 'My shortlist'} dir={he ? 'rtl' : 'ltr'}
      className={isMobile
        ? 'fixed inset-x-3 bottom-[62px] z-40 max-h-[70dvh] glass-panel rounded-2xl shadow-2xl flex flex-col overflow-hidden'
        : 'fixed top-[68px] start-3 z-40 w-[340px] max-h-[calc(100dvh-146px)] glass-panel rounded-2xl shadow-2xl flex flex-col overflow-hidden'}>
      <div className="p-3 border-b border-slate-700/70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2"><Bookmark className="w-4 h-4 text-amber-200" fill="currentColor" />
          <div><h2 className="text-sm font-bold text-white">{he ? 'המועדפים שלי' : 'My shortlist'}</h2>
            <p className="text-[10px] text-slate-400">{he ? 'נשמר מקומית במכשיר הזה' : 'Saved locally on this device'}</p></div></div>
        <button type="button" onClick={() => setShortlistOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer" aria-label={he ? 'סגור מועדפים' : 'Close shortlist'}><X className="w-4 h-4" /></button>
      </div>
      {entries.length > 0 && <div className="px-3 py-2 flex justify-end border-b border-slate-700/60"><button type="button" onClick={clearShortlist} className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-red-200 cursor-pointer"><Trash2 className="w-3.5 h-3.5" />{he ? 'נקה הכול' : 'Clear all'}</button></div>}
      <div className="flex-1 overflow-y-auto custom-scroll p-3 space-y-1.5">
        {entries.length === 0 ? <div className="rounded-xl bg-slate-900/70 p-4 text-center"><Bookmark className="w-5 h-5 mx-auto text-slate-500 mb-2" />
          <p className="text-xs text-slate-300">{he ? 'עדיין לא שמרת דירות.' : 'No saved apartments yet.'}</p>
          <p className="mt-1 text-[10px] leading-snug text-slate-500">{he ? 'בחר דירה במודל ולחץ “שמור למועדפים”.' : 'Select an apartment in the model and choose “Save to shortlist”.'}</p></div>
          : entries.map(apt => <div key={apt.id} className="rounded-xl border border-slate-700/80 bg-slate-900/70 p-2.5">
            <div className="flex gap-2"><button type="button" onClick={() => choose(apt)} className="min-w-0 flex-1 text-start cursor-pointer"><div className="text-xs font-bold text-white truncate">{he ? apt.label_he : apt.label_en}</div>
              <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] text-slate-300"><span>{apt.est_rooms} {he ? 'חד׳' : 'rm'}</span><span>·</span><span>{apt.est_net_sqm_band} {he ? 'מ״ר' : 'm²'}</span><span>·</span><span>{he ? 'קומה' : 'Floor'} {apt.floor}</span></div></button>
              <button type="button" onClick={() => toggleShortlistApt(apt.id)} className="self-start p-1 rounded text-slate-400 hover:text-red-200 hover:bg-slate-800 cursor-pointer" aria-label={he ? `הסר ${apt.label_he} מהמועדפים` : `Remove ${apt.label_en} from shortlist`}><X className="w-4 h-4" /></button></div>
          </div>)}
      </div>
      <p className="px-3 py-2 border-t border-slate-700/60 text-[10px] leading-snug text-slate-400">{he ? 'רשימת המועדפים אינה משותפת ולא נשמרת בשרת.' : 'The shortlist is private to this browser and is not stored on a server.'}</p>
    </aside>
  );
}
