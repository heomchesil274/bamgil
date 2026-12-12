import facilitiesJson from "../data/facilities.json";
import metaJson from "../data/meta.json";
import networkJson from "../data/network.json";
import placesJson from "../data/places.json";
import type { Facility, FacilityType, Meta, Network, Place } from "./types";

export const network = networkJson as unknown as Network;
export const facilities = facilitiesJson as unknown as Facility[];
export const places = placesJson as unknown as Place[];
export const meta = metaJson as unknown as Meta;

export const facilityTotals = facilities.reduce(
  (totals, facility) => {
    totals[facility.type] += 1;
    return totals;
  },
  { cctv: 0, lamp: 0, bell: 0, store: 0 } as Record<FacilityType, number>,
);

export const DEFAULT_START_NAME = "야탑 학원가";
export const DEFAULT_END_NAME = "매화마을 1단지";

export const defaultStart = places.find((place) => place.name === DEFAULT_START_NAME) ?? null;
export const defaultEnd = places.find((place) => place.name === DEFAULT_END_NAME) ?? null;
