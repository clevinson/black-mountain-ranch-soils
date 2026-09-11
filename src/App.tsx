import { useEffect, useMemo, useState } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { LEGEND_UNITS, getLegendUnit } from "./data/legend";
import { LegendPanel } from "./components/LegendPanel";
import { MapView, type SoilCollection } from "./components/MapView";
import { SelectedUnitCard } from "./components/SelectedUnitCard";

export function App() {
  const [soils, setSoils] = useState<SoilCollection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [visibleUnits, setVisibleUnits] = useState(() => new Set(LEGEND_UNITS.map((unit) => unit.name)));
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null);
  const [opacity, setOpacity] = useState(0.34);
  const [fitRequest, setFitRequest] = useState(0);
  const [focusRequest, setFocusRequest] = useState<{ name: string; id: number } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/data/bmr-soils-display.geojson", { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("The finalized soil map could not be loaded. Refresh the page and try again."); return response.json(); })
      .then(setSoils)
      .catch((reason: unknown) => { if ((reason as DOMException).name !== "AbortError") setError(reason instanceof Error ? reason.message : "The soil map could not be loaded. Refresh the page and try again."); });
    return () => controller.abort();
  }, []);

  const selected = selectedUnit ? getLegendUnit(selectedUnit) : null;
  const selectedAreaHectares = useMemo(() => soils?.features.reduce((total, feature) => getLegendUnit(feature.properties.name).name === selectedUnit ? total + (feature.properties.area_m2 ?? 0) / 10_000 : total, 0) ?? 0, [selectedUnit, soils]);

  const focusUnit = (name: string) => {
    setVisibleUnits((current) => current.has(name) ? current : new Set(current).add(name));
    setSelectedUnit(name);
    setFocusRequest({ name, id: Date.now() });
    if (window.matchMedia("(max-width: 860px)").matches) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.querySelector(".map-shell")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  };

  if (error) return <div className="status-screen" role="alert"><AlertCircle className="h-8 w-8 text-red-600" aria-hidden="true" /><h1>Map unavailable</h1><p>{error}</p></div>;
  if (!soils) return <div className="status-screen" role="status" aria-live="polite"><LoaderCircle className="h-8 w-8 animate-spin text-primary" aria-hidden="true" /><h1>Loading soil map</h1><p>Preparing the finalized map units…</p></div>;

  return (
    <><a className="skip-link" href="#map-content">Skip to Map</a><div className="app-shell">
      <LegendPanel visibleUnits={visibleUnits} selectedUnit={selectedUnit} opacity={opacity} onOpacityChange={setOpacity} onToggleUnit={(name) => setVisibleUnits((current) => { const next = new Set(current); next.has(name) ? next.delete(name) : next.add(name); return next; })} onFocusUnit={focusUnit} onShowAll={() => { setVisibleUnits(new Set(LEGEND_UNITS.map((unit) => unit.name))); setSelectedUnit(null); setFitRequest((value) => value + 1); }} />
      <div className="relative min-h-0 min-w-0">
        <MapView soils={soils} visibleUnits={visibleUnits} selectedUnit={selectedUnit} opacity={opacity} fitRequest={fitRequest} focusRequest={focusRequest} onSelectUnit={setSelectedUnit} onFit={() => setFitRequest((value) => value + 1)} />
        {selected && <SelectedUnitCard unit={selected} areaHectares={selectedAreaHectares} onClose={() => setSelectedUnit(null)} />}
      </div>
    </div></>
  );
}
