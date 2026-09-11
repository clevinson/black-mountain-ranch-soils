import { useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource, Map as MapLibreMap, MapLayerMouseEvent, MapSourceDataEvent, Marker, StyleSpecification } from "maplibre-gl";
import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from "geojson";
import { LocateFixed } from "lucide-react";
import { MAP_ENGINE } from "../config/map";
import { canonicalUnitName, getLegendUnit } from "../data/legend";
import { polygonLabelPoints } from "../lib/geometry";
import { Button } from "./ui/button";

export type SoilProperties = {
  id: string;
  name: string;
  area_m2?: number;
} & Record<string, unknown>;

export type SoilFeature = Feature<Polygon | MultiPolygon, SoilProperties>;
export type SoilCollection = FeatureCollection<Polygon | MultiPolygon, SoilProperties>;

interface MapViewProps {
  soils: SoilCollection;
  visibleUnits: Set<string>;
  selectedUnit: string | null;
  opacity: number;
  fitRequest: number;
  focusRequest: { name: string; id: number } | null;
  onSelectUnit: (name: string) => void;
  onFit: () => void;
}

const MAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    imagery: {
      type: "raster",
      tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
      tileSize: 256,
      attribution: "Tiles © Esri",
      maxzoom: 19,
    },
  },
  layers: [{ id: "imagery", type: "raster", source: "imagery" }],
};

const emptyCollection: SoilCollection = { type: "FeatureCollection", features: [] };

function coordinatesOf(geometry: Polygon | MultiPolygon): Position[] {
  return geometry.type === "Polygon"
    ? geometry.coordinates.flat()
    : geometry.coordinates.flat(2);
}

function boundsForFeatures(features: SoilFeature[]): [[number, number], [number, number]] | null {
  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;
  for (const feature of features) {
    for (const [lng, lat] of coordinatesOf(feature.geometry)) {
      west = Math.min(west, lng);
      south = Math.min(south, lat);
      east = Math.max(east, lng);
      north = Math.max(north, lat);
    }
  }
  return Number.isFinite(west) ? [[west, south], [east, north]] : null;
}

function normalizedCollection(soils: SoilCollection, visibleUnits: Set<string>): SoilCollection {
  return {
    type: "FeatureCollection",
    features: soils.features
      .filter((feature) => visibleUnits.has(canonicalUnitName(feature.properties.name)))
      .map((feature) => {
        const unit = getLegendUnit(feature.properties.name);
        return { ...feature, properties: { ...feature.properties, canonicalName: unit.name, color: unit.color, symbol: unit.symbol } };
      }),
  };
}

export function MapView(props: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const selectUnitRef = useRef(props.onSelectUnit);
  const hasInitialFit = useRef(false);
  const [ready, setReady] = useState(false);
  const [polygonsReady, setPolygonsReady] = useState(false);

  const visibleCollection = useMemo(() => normalizedCollection(props.soils, props.visibleUnits), [props.soils, props.visibleUnits]);

  useEffect(() => { selectUnitRef.current = props.onSelectUnit; }, [props.onSelectUnit]);

  useEffect(() => {
    if (!containerRef.current || MAP_ENGINE !== "maplibre") return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: [-122.78, 38.09],
      zoom: 12,
      attributionControl: false,
      cooperativeGestures: false,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false, visualizePitch: false }), "top-left");
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");

    map.on("load", () => {
      map.addSource("soils", { type: "geojson", data: emptyCollection });
      map.addLayer({ id: "soil-fill", type: "fill", source: "soils", paint: { "fill-color": ["get", "color"], "fill-opacity": props.opacity } });
      map.addLayer({ id: "soil-outline", type: "line", source: "soils", paint: { "line-color": "rgba(30, 41, 59, 0.82)", "line-width": 1.4 } });
      map.addLayer({ id: "selected-fill", type: "fill", source: "soils", filter: ["==", ["get", "canonicalName"], "__none__"], paint: { "fill-color": ["get", "color"], "fill-opacity": Math.min(props.opacity + 0.14, 0.82) } });
      map.addLayer({ id: "selected-outline", type: "line", source: "soils", filter: ["==", ["get", "canonicalName"], "__none__"], paint: { "line-color": "#111827", "line-width": 4 } });
      map.on("click", "soil-fill", (event: MapLayerMouseEvent) => {
        const name = event.features?.[0]?.properties?.canonicalName;
        if (typeof name === "string") selectUnitRef.current(name);
      });
      map.on("mouseenter", "soil-fill", () => { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", "soil-fill", () => { map.getCanvas().style.cursor = ""; });
      setReady(true);
    });

    mapRef.current = map;
    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
      setReady(false);
      setPolygonsReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    setPolygonsReady(false);
    const handleSourceData = (event: MapSourceDataEvent) => {
      if (event.sourceId === "soils" && event.isSourceLoaded) setPolygonsReady(true);
    };
    map.on("sourcedata", handleSourceData);
    (map.getSource("soils") as GeoJSONSource).setData(visibleCollection);
    return () => { map.off("sourcedata", handleSourceData); };
  }, [ready, visibleCollection]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = visibleCollection.features.flatMap((feature) => {
      const unit = getLegendUnit(feature.properties.name);
      return polygonLabelPoints(feature.geometry).map(([lng, lat]) => {
        const host = document.createElement("div");
        const label = document.createElement("span");
        host.className = "soil-label-host";
        host.setAttribute("aria-hidden", "true");
        label.className = `soil-symbol${props.selectedUnit === unit.name ? " is-selected" : ""}`;
        label.textContent = unit.symbol;
        host.append(label);
        return new maplibregl.Marker({ element: host, anchor: "center" }).setLngLat([lng, lat]).addTo(map);
      });
    });
  }, [props.selectedUnit, ready, visibleCollection]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    map.setPaintProperty("soil-fill", "fill-opacity", props.opacity);
    map.setPaintProperty("selected-fill", "fill-opacity", Math.min(props.opacity + 0.14, 0.82));
  }, [props.opacity, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const selected = props.selectedUnit ?? "__none__";
    const filter: maplibregl.FilterSpecification = ["==", ["get", "canonicalName"], selected];
    map.setFilter("selected-fill", filter);
    map.setFilter("selected-outline", filter);
  }, [props.selectedUnit, ready]);

  useEffect(() => {
    const map = mapRef.current;
    const bounds = boundsForFeatures(props.soils.features);
    if (!ready || !map || !bounds) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.fitBounds(bounds, { padding: 28, duration: !hasInitialFit.current || reducedMotion ? 0 : 650 });
    hasInitialFit.current = true;
  }, [props.fitRequest, props.soils, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !props.focusRequest) return;
    const features = props.soils.features.filter((feature) => canonicalUnitName(feature.properties.name) === props.focusRequest?.name);
    const bounds = boundsForFeatures(features);
    if (!bounds) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.fitBounds(bounds, { padding: 64, maxZoom: 17, duration: reducedMotion ? 0 : 650 });
  }, [props.focusRequest, props.soils, ready]);

  return (
    <main id="map-content" className="map-shell" aria-label="Interactive soil map" data-polygons-ready={polygonsReady}>
      <div ref={containerRef} className="h-full w-full" />
      <div className="map-toolbar print-actions">
        <Button variant="outline" size="sm" onClick={props.onFit} className="bg-white/95 shadow-md"><LocateFixed className="h-4 w-4" aria-hidden="true" /> Fit Map</Button>
      </div>
    </main>
  );
}
