import { Map as MapIcon } from "lucide-react";
import { LEGEND_UNITS, type LegendUnit } from "../data/legend";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Slider } from "./ui/slider";

interface LegendPanelProps {
  visibleUnits: Set<string>;
  selectedUnit: string | null;
  opacity: number;
  onOpacityChange: (value: number) => void;
  onToggleUnit: (name: string) => void;
  onFocusUnit: (name: string) => void;
  onShowAll: () => void;
}

function UnitRow({ unit, visible, selected, onToggle, onFocus }: { unit: LegendUnit; visible: boolean; selected: boolean; onToggle: () => void; onFocus: () => void }) {
  return (
    <article className={`legend-unit group ${selected ? "legend-unit-selected" : ""} ${visible ? "" : "legend-unit-hidden"}`}>
      <button type="button" onClick={onFocus} className="legend-unit-target" aria-label={`Select and zoom to ${unit.name}`} />
      <div className="pointer-events-none relative z-[1] flex items-start gap-3">
        <Checkbox className="pointer-events-auto" checked={visible} onClick={(event) => event.stopPropagation()} onCheckedChange={onToggle} aria-label={`${visible ? "Hide" : "Show"} ${unit.name}`} />
        <div className="min-w-0 flex-1">
          <span className="flex items-start gap-2.5">
            <span className="unit-swatch mt-0.5 h-7 w-7 shrink-0 rounded-md border border-black/15 shadow-sm" style={{ backgroundColor: unit.color }} aria-hidden="true" />
            <span className="min-w-0">
              <span className="unit-name block text-[13px] font-bold leading-4 text-slate-900">{unit.name} <span className="font-serif font-semibold text-slate-500">({unit.symbol})</span></span>
              <span className="unit-slope mt-0.5 block text-[11px] leading-4 text-slate-500">{unit.slope}</span>
            </span>
          </span>
        </div>
      </div>
      <div className="unit-components pointer-events-none relative z-[1] ml-8 mt-2 border-l border-slate-200 pl-3 text-[11px] leading-[1.35] text-slate-600">
        {unit.note && <p className="mb-1 font-medium italic text-slate-500">{unit.note}</p>}
        <p>{unit.components.map((component, index) => <span key={component.name}>{index > 0 && <span className="text-slate-300"> · </span>}<strong className="font-semibold text-slate-700">{component.percent}%</strong> {component.name}</span>)}</p>
      </div>
    </article>
  );
}

export function LegendPanel(props: LegendPanelProps) {
  return (
    <aside className="legend-panel">
      <header className="border-b border-slate-200 px-5 pb-5 pt-6">
        <div className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-primary"><MapIcon className="h-4 w-4" aria-hidden="true" /> SSC 205 · Soil Mapping Project</div>
        <h1 className="font-serif text-[2rem] font-semibold leading-[0.98] tracking-[-0.035em] text-slate-950">Black Mountain<br />Ranch</h1>
        <p className="mt-3 text-sm font-semibold text-slate-700">Cory Levinson</p>
        <p className="mt-0.5 text-xs text-slate-500">September 2026</p>
      </header>

      <section className="map-controls-panel border-b border-slate-200 bg-slate-50/70 px-5 py-4" aria-label="Map controls">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700"><label htmlFor="fill-opacity">Polygon fill</label><output className="tabular-nums">{Math.round(props.opacity * 100)}%</output></div>
        <Slider id="fill-opacity" min={5} max={70} step={1} value={[props.opacity * 100]} onValueChange={([value]) => props.onOpacityChange(value / 100)} aria-label="Polygon fill opacity" />
      </section>

      <section className="legend-list" aria-label="Map unit legend">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-3 backdrop-blur">
          <div><h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-800">Map unit legend</h2><p className="mt-0.5 text-[11px] text-slate-500">Select a unit to highlight and zoom</p></div>
          <div className="text-right"><span className="block text-[11px] font-medium tabular-nums text-slate-500">13 map units</span><Button variant="ghost" size="sm" onClick={props.onShowAll} className="mt-0 min-h-7 px-1.5 py-0 text-[11px] text-primary">Show All</Button></div>
        </div>
        <div className="divide-y divide-slate-100 px-3 pb-3">
          {LEGEND_UNITS.map((unit) => <UnitRow key={unit.name} unit={unit} visible={props.visibleUnits.has(unit.name)} selected={props.selectedUnit === unit.name} onToggle={() => props.onToggleUnit(unit.name)} onFocus={() => props.onFocusUnit(unit.name)} />)}
        </div>
      </section>

      <footer className="legend-footer border-t border-slate-200 bg-white px-5 py-4">
        <div className="flex gap-4 text-xs font-semibold text-primary print-actions"><a href="/data/bmr-soils.kmz" download>Download KMZ</a><a href="/data/bmr-soils.geojson" download>GeoJSON</a></div>
      </footer>
    </aside>
  );
}
