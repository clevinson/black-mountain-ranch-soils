import { X } from "lucide-react";
import { type LegendUnit } from "../data/legend";
import { Button } from "./ui/button";

export function SelectedUnitCard({ unit, areaHectares, onClose }: { unit: LegendUnit; areaHectares: number; onClose: () => void }) {
  return (
    <section className="selected-card" aria-live="polite">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 h-10 w-10 shrink-0 rounded-lg border border-black/15 shadow-sm" style={{ backgroundColor: unit.color }} />
        <div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Selected map unit · {areaHectares.toLocaleString(undefined, { maximumFractionDigits: 1 })} ha</p><h2 className="mt-1 font-serif text-lg font-semibold leading-tight text-slate-950">{unit.name} <span className="text-slate-500">({unit.symbol})</span></h2><p className="mt-1 text-xs text-slate-500">{unit.slope}</p></div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Clear selection" className="-mr-2 -mt-2 h-9 w-9"><X className="h-4 w-4" aria-hidden="true" /></Button>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">{unit.components.map((component) => <span key={component.name} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"><strong>{component.percent}%</strong> {component.name}</span>)}</div>
      {unit.note && <p className="mt-2 text-xs italic text-slate-500">{unit.note}</p>}
    </section>
  );
}
