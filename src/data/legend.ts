export interface MapUnitComponent {
  percent: number;
  name: string;
}

export interface LegendUnit {
  name: string;
  symbol: string;
  slope: string;
  color: string;
  note?: string;
  components: MapUnitComponent[];
}

export const LEGEND_UNITS: readonly LegendUnit[] = [
  { name: "Tick Peak", symbol: "Tp", slope: "0 to 15 percent slopes", color: "#dc737b", components: [{ percent: 100, name: "Tick Peak" }] },
  { name: "Beetle Association", symbol: "BpC", slope: "30 to 70 percent slopes", color: "#d99a34", components: [{ percent: 60, name: "Beetles Paradise" }, { percent: 40, name: "Coyotes Den" }] },
  { name: "Hawks Consociation", symbol: "HpRq", slope: "20 to 50 percent slopes", color: "#a9cc58", components: [{ percent: 90, name: "Hawkspost" }, { percent: 10, name: "Rockiquito" }] },
  { name: "Rocky Slide Complex", symbol: "RqSs", slope: "0 to 50 percent slope", color: "#66b9cf", components: [{ percent: 60, name: "Rockiquito" }, { percent: 32, name: "Slipnslide" }, { percent: 8, name: "Red Rock Bay" }] },
  { name: "Farm Complex", symbol: "SlCc", slope: "0 to 15 percent slope", color: "#f49862", components: [{ percent: 25, name: "Chocolate Cake" }, { percent: 75, name: "Shady Lady" }] },
  { name: "Leaky Beetle Complex", symbol: "BpC2", slope: "10 to 60 percent slope", color: "#c499de", components: [{ percent: 30, name: "Beetles Paradise" }, { percent: 30, name: "Guy City" }, { percent: 30, name: "Coyote's Den" }, { percent: 10, name: "Leaky Peak" }] },
  { name: "Metamorphic Knobs Complex", symbol: "CdBb", slope: "5 to 25 percent slope", color: "#94b8e0", components: [{ percent: 34, name: "Coyote's Den" }, { percent: 33, name: "Bounding Buck" }, { percent: 33, name: "Slipnslide" }] },
  { name: "Oak Valley Complex", symbol: "CdSs", slope: "15 to 50 percent slope", color: "#9591d1", components: [{ percent: 60, name: "Coyote's Den" }, { percent: 40, name: "Slipnslide" }] },
  { name: "Bounding Buck Consociation", symbol: "Bb", slope: "0 to 30 percent slope", color: "#c67951", components: [{ percent: 100, name: "Bounding Buck" }] },
  { name: "Slipnslide Complex", symbol: "SsC", slope: "15 to 40 percent slope", color: "#cf8cbe", components: [{ percent: 60, name: "Slipnslide" }, { percent: 40, name: "Coyote's Den" }] },
  { name: "Grassy Null Consociation", symbol: "Gn", slope: "15 to 40 percent slope", color: "#e0d86b", components: [{ percent: 88, name: "Grassy Null" }, { percent: 12, name: "Shady Lady" }] },
  { name: "Shady Lady Consociation", symbol: "Sl", slope: "15 to 40 percent slope", color: "#5bc6a0", components: [{ percent: 85, name: "Shady Lady" }, { percent: 15, name: "Grassy Null" }] },
  { name: "Apple Complex", symbol: "Ap", slope: "0 to 10 percent slope", color: "#72aaa4", components: [{ percent: 80, name: "Apple Valley" }, { percent: 20, name: "Apple Terrace" }] },
] as const;

const aliases: Record<string, string> = {
  "Beetles Association": "Beetle Association",
  "Bounding Buck": "Bounding Buck Consociation",
};

const unitsByName = new Map(LEGEND_UNITS.map((unit) => [unit.name, unit]));

export function canonicalUnitName(name: string): string {
  return aliases[name] ?? name;
}

export function getLegendUnit(name: string): LegendUnit {
  const canonical = canonicalUnitName(name);
  const unit = unitsByName.get(canonical);
  if (!unit) throw new Error(`No legend entry for map unit: ${name}`);
  return unit;
}
