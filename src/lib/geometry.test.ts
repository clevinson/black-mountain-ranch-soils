import { describe, expect, it } from "vitest";
import type { MultiPolygon, Polygon } from "geojson";
import { polygonLabelPoints } from "./geometry";

describe("polygon labels", () => {
  it("returns one interior point for every polygon part", () => {
    const polygon: Polygon = { type: "Polygon", coordinates: [[[0, 0], [4, 0], [4, 4], [0, 4], [0, 0]]] };
    const multi: MultiPolygon = { type: "MultiPolygon", coordinates: [polygon.coordinates, [[[10, 0], [12, 0], [12, 2], [10, 2], [10, 0]]]] };
    expect(polygonLabelPoints(polygon)).toHaveLength(1);
    expect(polygonLabelPoints(multi)).toHaveLength(2);
    expect(polygonLabelPoints(polygon)[0]).toEqual([2, 2]);
  });
});
