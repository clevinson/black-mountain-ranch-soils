import type { MultiPolygon, Polygon, Position } from "geojson";
import polylabel from "polylabel";

export function polygonLabelPoints(geometry: Polygon | MultiPolygon): Position[] {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.map((rings) => {
    const point = polylabel(rings as [number, number][][], 0.000002);
    return [point[0], point[1]];
  });
}
