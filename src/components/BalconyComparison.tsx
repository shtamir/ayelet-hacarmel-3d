import { useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ApartmentSlot, Plot1961 } from '../types';
import { COMPARISON_LETTERS, isBookmarked, resolveComparisonSlot } from '../lib/balconyComparison';
import { useAppStore } from '../store/useAppStore';
import './balconyComparison.css';

const words = {
  en: {
    compare: 'Compare', group: 'Compare two modeled balconies', edit: 'Manage balcony comparison',
    save: 'Save', view: 'View', proposedView: 'Proposed view', replace: 'Replace', clear: 'Clear', empty: 'Not saved', missing: 'Unavailable',
    help: 'Choose a plot and floor, then save A or B. Tap a saved balcony to switch without turning. Changing plan clears both.',
    choose: 'Choose plot / floor · both projects', current: 'Current slot',
    floor: 'Floor', rooms: 'Rooms', area: 'Est. net', terrace: 'Terrace', aspect: 'Main aspect', elevation: 'Elevation',
  },
  he: {
    compare: 'השוואה', group: 'השוואת שתי מרפסות במודל', edit: 'ניהול השוואת מרפסות',
    save: 'שמירת', view: 'הצגת', proposedView: 'מבט מוצע', replace: 'החלפת', clear: 'ניקוי', empty: 'טרם נשמרה', missing: 'לא זמינה',
    help: 'בוחרים מגרש וקומה ושומרים ב־A או ב־B. לחיצה על מרפסת שמורה מחליפה מרפסת בלי לסובב את המבט. שינוי תרחיש מנקה את שתיהן.',
    choose: 'בחירת מגרש / קומה · שתי ההגרלות', current: 'הדירה הנוכחית',
    floor: 'קומה', rooms: 'חדרים', area: 'שטח משוער', terrace: 'מרפסת', aspect: 'כיוון עיקרי', elevation: 'גובה',
  },
};

/** Both entry points use the inspector's actual selected/default slot, not a second picker. */
export function BalconyComparison({ apt, plots, balcony = false }: {
  apt?: ApartmentSlot; plots: readonly Plot1961[]; balcony?: boolean;
}) {
  const slots = useAppStore(s => s.comparisonSlots);
  const plan = useAppStore(s => s.planMode), lang = useAppStore(s => s.lang), text = words[lang];
  const existing = useAppStore(s => s.terrainMode === 'existing');
  const view = !balcony && existing ? text.proposedView : text.view;
  const save = useAppStore(s => s.saveComparisonSlot), show = useAppStore(s => s.showComparisonSlot);
  const clear = useAppStore(s => s.clearComparisonSlot), browse = useAppStore(s => s.browseComparisonSlots);
  const [open, setOpen] = useState(false);
  const panelId = useId(), trigger = useRef<HTMLButtonElement>(null);
  const label = (a: ApartmentSlot) => lang === 'he' ? a.label_he : a.label_en;
  const canSave = apt && !COMPARISON_LETTERS.some(letter => isBookmarked(slots[letter], apt, plan));
  const entries = COMPARISON_LETTERS.map(letter => {
    const saved = slots[letter], resolved = resolveComparisonSlot(saved, plan, plots);
    const active = balcony && isBookmarked(saved, apt, plan);
    const action = `${saved ? view : text.save} ${letter}`;
    const description = saved ? (resolved ? label(resolved) : text.missing) : (apt ? label(apt) : text.missing);
    return { letter, saved, resolved, active, action, description };
  });

  return <section className={`ab-compare ${balcony ? 'ab-balcony glass-panel' : 'ab-inspector'}`} aria-label={text.group}
    onKeyDown={e => {
      if (open && e.key === 'Escape') {
        e.preventDefault(); e.stopPropagation(); setOpen(false); trigger.current?.focus();
      }
    }}>
    <div className="ab-bar" role="group" aria-label={text.group}>
      <button type="button" className="ab-toggle" ref={trigger} aria-label={text.edit} title={text.edit} aria-expanded={open}
        aria-controls={panelId} onClick={() => setOpen(v => !v)}>{text.compare} <ChevronDown aria-hidden="true" size={14}/></button>
      {entries.map(({ letter, saved, resolved, active, action, description }) =>
        <button type="button" className="ab-slot" key={letter} aria-pressed={saved ? active : undefined}
          aria-label={`${action}: ${description}`} title={`${action}: ${description}`}
          disabled={saved ? !resolved : !canSave}
          onClick={() => { if (saved) show(letter, plots); else if (apt) save(letter, apt); }}>
          {saved ? view : text.save} <bdi>{letter}</bdi>
        </button>)}
    </div>
    <div className="ab-panel custom-scroll" id={panelId} hidden={!open}>
      <p>{text.help}</p>
      {apt && <p>{text.current}: {label(apt)}</p>}
      {entries.map(({ letter, saved, description }) =>
        <div key={letter} className="ab-manage">
          <span><bdi>{letter}</bdi> · {saved ? description : text.empty}</span>
          {saved && <><button type="button" disabled={!canSave} aria-label={`${text.replace} ${letter}: ${apt ? label(apt) : text.missing}`}
            onClick={() => apt && save(letter, apt)}>{text.replace} <bdi>{letter}</bdi></button>
            <button type="button" onClick={() => clear(letter)}>{text.clear} <bdi>{letter}</bdi></button></>}
        </div>)}
      {entries.some(entry => entry.resolved) && <div className="ab-scorecards" aria-label={lang === 'he' ? 'סיכום השוואת הדירות' : 'Apartment comparison summary'}>
        {entries.map(({ letter, resolved }) => resolved && <section key={letter} className="ab-scorecard">
          <header><bdi>{letter}</bdi><span>{label(resolved)}</span></header>
          <dl>
            <div><dt>{text.floor}</dt><dd><bdi>{resolved.floor}</bdi></dd></div>
            <div><dt>{text.rooms}</dt><dd><bdi>{resolved.est_rooms}</bdi></dd></div>
            <div><dt>{text.area}</dt><dd><bdi>{resolved.est_net_sqm_band}</bdi> m²</dd></div>
            <div><dt>{text.terrace}</dt><dd>~<bdi>{resolved.terrace_depth_m}</bdi> m</dd></div>
            <div><dt>{text.aspect}</dt><dd><bdi>{resolved.primary_aspect}</bdi></dd></div>
            <div><dt>{text.elevation}</dt><dd>~<bdi>{Math.round(resolved.elevation_asl_m)}</bdi> ASL</dd></div>
          </dl>
        </section>)}
      </div>}
      {balcony && apt && <button type="button" className="ab-browse" onClick={() => browse(apt)}>{text.choose}</button>}
    </div>
  </section>;
}
