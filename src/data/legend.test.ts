import { describe, expect, it } from "vitest";
import { LEGEND_UNITS, canonicalUnitName, getLegendUnit } from "./legend";

describe("map legend", () => {
  it("contains the 13 assignment map units with unique symbols", () => {
    expect(LEGEND_UNITS).toHaveLength(13);
    expect(new Set(LEGEND_UNITS.map((unit) => unit.symbol)).size).toBe(13);
    expect(LEGEND_UNITS.every((unit) => unit.components.length > 0)).toBe(true);
  });

  it("combines both Beetle polygon names into one map unit", () => {
    expect(canonicalUnitName("Beetles Association")).toBe("Beetle Association");
    expect(getLegendUnit("Beetles Association").symbol).toBe("BpC");
    expect(getLegendUnit("Beetle Association").symbol).toBe("BpC");
  });

  it("uses the corrected presentation name for Bounding Buck", () => {
    expect(canonicalUnitName("Bounding Buck")).toBe("Bounding Buck Consociation");
  });

  it("keeps the Rocky Slide legend to its assignment components and slope", () => {
    expect(getLegendUnit("Rocky Slide Complex").note).toBeUndefined();
  });
});
