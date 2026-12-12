export type FacilityType = "cctv" | "lamp" | "bell" | "store";

export interface Facility {
  id: string;
  type: FacilityType;
  lat: number;
  lon: number;
  name: string;
  real?: boolean;
}

export interface Place {
  id: string;
  kind: "station" | "academy" | "school" | "library" | "park" | "home";
  name: string;
  sub: string;
  lat: number;
  lon: number;
  origin: { lat: number; lon: number };
  node: number;
}

/** [출발 노드, 도착 노드, 길이(m), 도로 등급] */
export type Edge = [number, number, number, number];

export interface Network {
  nodes: [number, number][];
  edges: Edge[];
  scores: number[];
}

export interface Meta {
  area: string;
  center: [number, number];
  zoom: number;
  generated: string;
  stats: { nodes: number; edges: number; facilities: number; walkwayKm: number };
}

export interface LatLng {
  lat: number;
  lon: number;
}

export interface SelectedPoint extends LatLng {
  name: string;
  sub: string;
  node: number;
  kind?: Place["kind"] | "current" | "custom";
}

export type RouteId = "safe" | "balanced" | "short" | "custom";

export interface RouteStats {
  cctv: number;
  lamp: number;
  bell: number;
  store: number;
}

export interface ImprovementSegment {
  id: string;
  coordinates: [number, number][];
  length: number;
  score: number;
  missing: FacilityType[];
  suggestion: string;
  near: string;
}

export interface RouteOption {
  id: RouteId;
  label: string;
  tagline: string;
  distance: number;
  minutes: number;
  score: number;
  edgeIds: number[];
  coordinates: [number, number][];
  stats: RouteStats;
  improvements: ImprovementSegment[];
  recommended: boolean;
  sameAsShort: boolean;
}

export type FilterState = Record<FacilityType, boolean>;
