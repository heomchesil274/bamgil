import type { LatLng } from "./types";

const EARTH_RADIUS = 6371000;

export function haversine(a: LatLng, b: LatLng): number {
  const p1 = (a.lat * Math.PI) / 180;
  const p2 = (b.lat * Math.PI) / 180;
  const dp = p2 - p1;
  const dl = ((b.lon - a.lon) * Math.PI) / 180;
  const h =
    Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(h));
}

/** 점에서 선분까지의 거리(m). 짧은 도시 구간에 충분한 평면 근사. */
export function pointSegmentDistance(p: LatLng, a: LatLng, b: LatLng): number {
  const lat0 = ((a.lat + b.lat) / 2) * (Math.PI / 180);
  const kx = 111320 * Math.cos(lat0);
  const ky = 110540;
  const px = p.lon * kx;
  const py = p.lat * ky;
  const ax = a.lon * kx;
  const ay = a.lat * ky;
  const bx = b.lon * kx;
  const by = b.lat * ky;
  const dx = bx - ax;
  const dy = by - ay;
  if (dx === 0 && dy === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(
    0,
    Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)),
  );
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function nearestNode(
  nodes: [number, number][],
  lat: number,
  lon: number,
): { node: number; distance: number } {
  let best = 0;
  let bestD = Number.POSITIVE_INFINITY;
  for (let i = 0; i < nodes.length; i++) {
    const dLat = (nodes[i][0] - lat) * 111320;
    const dLon = (nodes[i][1] - lon) * 88000;
    const d = dLat * dLat + dLon * dLon;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return { node: best, distance: Math.sqrt(bestD) };
}
