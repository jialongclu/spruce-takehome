import { isUkPostcode, postcodeArea } from "./postcode";

// A coarse lookup from postcode area to a representative latitude. The stub
// only needs "Scotland gets less sun than Cornwall", not real geography.
type Region = { name: string; latitude: number; areas: string[] };

const REGIONS: Region[] = [
  { name: "Northern Scotland", latitude: 57.5, areas: ["AB", "IV", "KW", "HS", "ZE", "PH"] },
  { name: "Southern Scotland", latitude: 55.9, areas: ["DD", "KY", "FK", "EH", "G", "ML", "PA", "KA", "DG", "TD"] },
  { name: "Northern Ireland", latitude: 54.6, areas: ["BT"] },
  { name: "North East England", latitude: 54.8, areas: ["NE", "SR", "DH", "TS", "DL"] },
  { name: "North West England", latitude: 53.8, areas: ["CA", "LA", "PR", "BB", "BL", "OL", "M", "WN", "WA", "L", "CH", "CW", "SK", "FY"] },
  { name: "Yorkshire", latitude: 53.8, areas: ["YO", "HG", "LS", "BD", "HX", "HD", "WF", "S", "DN", "HU"] },
  { name: "Midlands", latitude: 52.6, areas: ["NG", "DE", "LE", "LN", "NN", "CV", "B", "WS", "WV", "DY", "ST", "TF", "SY", "WR", "HR"] },
  { name: "Wales", latitude: 52.0, areas: ["LL", "SA", "CF", "NP", "LD"] },
  { name: "East of England", latitude: 52.3, areas: ["CB", "IP", "NR", "PE", "CO", "CM", "SG", "LU", "MK", "AL"] },
  {
    name: "London and South East",
    latitude: 51.4,
    areas: ["E", "EC", "N", "NW", "SE", "SW", "W", "WC", "BR", "CR", "DA", "EN", "HA", "IG", "KT", "RM", "SM", "TW", "UB", "WD", "RH", "GU", "TN", "ME", "CT", "BN", "SL", "RG", "OX", "HP", "SS", "PO", "SO"],
  },
  { name: "South West England", latitude: 51.0, areas: ["BS", "BA", "GL", "SN", "SP", "BH", "DT", "TA", "EX", "TQ"] },
  { name: "Cornwall and Plymouth", latitude: 50.3, areas: ["TR", "PL"] },
];

/** Latitude that gives the UK-average yield (~950 kWh per kW) in the stub. */
export const UK_AVERAGE_LATITUDE = 52.5;

export type RegionMatch = { name: string; latitude: number; matched: boolean };

export function regionForPostcode(postcode: string): RegionMatch {
  if (isUkPostcode(postcode)) {
    const area = postcodeArea(postcode);
    const region = REGIONS.find((r) => r.areas.includes(area));
    if (region) return { name: region.name, latitude: region.latitude, matched: true };
  }
  return { name: "UK average", latitude: UK_AVERAGE_LATITUDE, matched: false };
}
