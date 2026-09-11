import { describe, expect, it } from "vitest";
import { MAP_ENGINE } from "../config/map";

describe("map zoom behavior", () => {
  it("uses MapLibre's continuous WebGL camera", () => {
    expect(MAP_ENGINE).toBe("maplibre");
  });
});
