import {
  FACILITY_META,
  IMPROVEMENT_THRESHOLD,
  ROUTE_META,
  WALK_SPEED_M_PER_MIN,
} from "./constants";
import { haversine, pointSegmentDistance } from "./geo";
import type {
  Facility,
  FacilityType,
  ImprovementSegment,
  Network,
  Place,
  RouteId,
  RouteOption,
  RouteStats,
} from "./types";

export interface EdgeRef {
  edge: number;
  from: number;
  to: number;
}

interface AdjEntry {
  to: number;
  edge: number;
}

interface HeapItem {
  node: number;
  cost: number;
}

class MinHeap {
  private nodes: number[] = [];
  private costs: number[] = [];

  get size(): number {
    return this.nodes.length;
  }

  push(node: number, cost: number): void {
    this.nodes.push(node);
    this.costs.push(cost);
    let i = this.nodes.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.costs[parent] <= this.costs[i]) break;
      this.swap(parent, i);
      i = parent;
    }
  }

  pop(): HeapItem | null {
    if (this.nodes.length === 0) return null;
    const node = this.nodes[0];
    const cost = this.costs[0];
    const lastNode = this.nodes.pop() as number;
    const lastCost = this.costs.pop() as number;
    if (this.nodes.length > 0) {
      this.nodes[0] = lastNode;
      this.costs[0] = lastCost;
      let i = 0;
      for (;;) {
        const left = i * 2 + 1;
        const right = left + 1;
        let smallest = i;
        if (left < this.nodes.length && this.costs[left] < this.costs[smallest]) {
          smallest = left;
        }
        if (right < this.nodes.length && this.costs[right] < this.costs[smallest]) {
          smallest = right;
        }
        if (smallest === i) break;
        this.swap(i, smallest);
        i = smallest;
      }
    }
    return { node, cost };
  }

  private swap(a: number, b: number): void {
    const n = this.nodes[a];
    this.nodes[a] = this.nodes[b];
    this.nodes[b] = n;
    const c = this.costs[a];
    this.costs[a] = this.costs[b];
    this.costs[b] = c;
  }
}

const adjacencyCache = new WeakMap<Network, AdjEntry[][]>();

function adjacencyFor(network: Network): AdjEntry[][] {
  const cached = adjacencyCache.get(network);
  if (cached) return cached;
  const adjacency: AdjEntry[][] = Array.from({ length: network.nodes.length }, () => []);
  network.edges.forEach(([a, b], edge) => {
    adjacency[a].push({ to: b, edge });
    adjacency[b].push({ to: a, edge });
  });
  adjacencyCache.set(network, adjacency);
  return adjacency;
}

export function dijkstra(
  network: Network,
  start: number,
  end: number,
  alpha: number,
): EdgeRef[] {
  if (start === end) return [];
  const adjacency = adjacencyFor(network);
  const n = network.nodes.length;
  const dist = new Float64Array(n);
  dist.fill(Number.POSITIVE_INFINITY);
  const prevNode = new Int32Array(n);
  prevNode.fill(-1);
  const prevEdge = new Int32Array(n);
  prevEdge.fill(-1);
  const visited = new Uint8Array(n);
  const heap = new MinHeap();

  dist[start] = 0;
  heap.push(start, 0);

  while (heap.size > 0) {
    const item = heap.pop() as HeapItem;
    const u = item.node;
    if (item.cost > dist[u] || visited[u]) continue;
    visited[u] = 1;
    if (u === end) break;
    for (const { to, edge } of adjacency[u]) {
      if (visited[to]) continue;
      const length = network.edges[edge][2];
      const score = network.scores[edge] ?? 50;
      const multiplier = 1 + alpha * (1 - score / 100);
      const next = item.cost + length * multiplier;
      if (next < dist[to]) {
        dist[to] = next;
        prevNode[to] = u;
        prevEdge[to] = edge;
        heap.push(to, next);
      }
    }
  }

  if (!Number.isFinite(dist[end])) return [];
  const refs: EdgeRef[] = [];
  let current = end;
  let guard = 0;
  while (current !== start) {
    const edge = prevEdge[current];
    const from = prevNode[current];
    if (edge < 0 || from < 0 || guard++ > network.nodes.length + 5) return [];
    refs.push({ edge, from, to: current });
    current = from;
  }
  refs.reverse();
  return refs;
}

export function routeDistance(network: Network, refs: EdgeRef[]): number {
  return refs.reduce((sum, ref) => sum + network.edges[ref.edge][2], 0);
}

export function routeScore(network: Network, refs: EdgeRef[]): number {
  const total = routeDistance(network, refs);
  if (total === 0) return 0;
  const weighted = refs.reduce(
    (sum, ref) => sum + (network.scores[ref.edge] ?? 50) * network.edges[ref.edge][2],
    0,
  );
  return Math.round((weighted / total) * 10) / 10;
}

function coordinatesFor(network: Network, refs: EdgeRef[]): [number, number][] {
  const coordinates: [number, number][] = [];
  for (const ref of refs) {
    const a = network.nodes[ref.from];
    const b = network.nodes[ref.to];
    const last = coordinates[coordinates.length - 1];
    if (!last || last[0] !== a[0] || last[1] !== a[1]) coordinates.push([a[0], a[1]]);
    coordinates.push([b[0], b[1]]);
  }
  return coordinates;
}

function facilityStatsNearRefs(
  network: Network,
  facilities: Facility[],
  refs: EdgeRef[],
  radius: number,
): { stats: RouteStats; ids: Set<string> } {
  const stats: RouteStats = { cctv: 0, lamp: 0, bell: 0, store: 0 };
  const ids = new Set<string>();
  for (const facility of facilities) {
    for (const ref of refs) {
      const a = network.nodes[ref.from];
      const b = network.nodes[ref.to];
      if (
        pointSegmentDistance(
          { lat: facility.lat, lon: facility.lon },
          { lat: a[0], lon: a[1] },
          { lat: b[0], lon: b[1] },
        ) <= radius
      ) {
        if (!ids.has(facility.id)) {
          ids.add(facility.id);
          stats[facility.type] += 1;
        }
        break;
      }
    }
  }
  return { stats, ids };
}

function nearestPlaceName(places: Place[], lat: number, lon: number): string {
  let best = "";
  let bestD = Number.POSITIVE_INFINITY;
  for (const place of places) {
    const d = haversine({ lat, lon }, { lat: place.lat, lon: place.lon });
    if (d < bestD) {
      bestD = d;
      best = place.name;
    }
  }
  return bestD <= 420 ? `${best} 인근` : "경로 중간";
}

function suggestionFor(missing: FacilityType[]): string {
  if (missing.includes("lamp") && missing.includes("cctv")) {
    return "가로등과 CCTV를 함께 보강하면 밝고 안심되는 길이 돼요.";
  }
  if (missing.includes("lamp")) {
    return "가로등을 2~3개 보강하면 밝기가 좋아져요.";
  }
  if (missing.includes("cctv") || missing.includes("bell")) {
    return "CCTV와 안전비상벨 설치를 검토해 볼 수 있어요.";
  }
  if (missing.includes("store")) {
    return "밤에도 문을 여는 편의점이나 밝은 대기 공간이 있으면 좋아요.";
  }
  return "안전 시설을 조금 더 보강하면 좋아요.";
}

function improvementSegments(
  network: Network,
  facilities: Facility[],
  places: Place[],
  refs: EdgeRef[],
  routeId: RouteId,
): ImprovementSegment[] {
  const segments: ImprovementSegment[] = [];
  let group: EdgeRef[] = [];

  const flush = () => {
    if (group.length === 0) return;
    const length = routeDistance(network, group);
    if (length >= 25) {
      const score = routeScore(network, group);
      const { stats } = facilityStatsNearRefs(network, facilities, group, 50);
      const missing: FacilityType[] = [];
      if (stats.lamp < 2) missing.push("lamp");
      if (stats.cctv === 0) missing.push("cctv");
      if (stats.bell === 0) missing.push("bell");
      if (stats.store === 0) missing.push("store");
      const coordinates = coordinatesFor(network, group);
      const mid = coordinates[Math.floor(coordinates.length / 2)];
      segments.push({
        id: `imp-${routeId}-${segments.length}`,
        coordinates,
        length,
        score,
        missing: missing.length > 0 ? missing : ["lamp"],
        suggestion: suggestionFor(missing),
        near: nearestPlaceName(places, mid[0], mid[1]),
      });
    }
    group = [];
  };

  for (const ref of refs) {
    if ((network.scores[ref.edge] ?? 50) < IMPROVEMENT_THRESHOLD) {
      group.push(ref);
    } else {
      flush();
    }
  }
  flush();
  return segments;
}

function signature(refs: EdgeRef[]): string {
  return refs.map((ref) => ref.edge).join(",");
}

function makeRoute(
  network: Network,
  facilities: Facility[],
  places: Place[],
  refs: EdgeRef[],
  id: RouteId,
  recommended: boolean,
  sameAsShort: boolean,
): RouteOption {
  const distance = routeDistance(network, refs);
  const score = routeScore(network, refs);
  const { stats } = facilityStatsNearRefs(network, facilities, refs, 35);
  const meta = ROUTE_META[id];
  return {
    id,
    label: meta.label,
    tagline: meta.tagline,
    distance,
    minutes: Math.max(1, Math.ceil(distance / WALK_SPEED_M_PER_MIN)),
    score,
    edgeIds: refs.map((ref) => ref.edge),
    coordinates: coordinatesFor(network, refs),
    stats,
    improvements: improvementSegments(network, facilities, places, refs, id),
    recommended,
    sameAsShort,
  };
}

/** 사용자가 고른 지점들을 순서대로 잇는 경로를 만든다. */
export function routeThrough(
  network: Network,
  nodes: number[],
  alpha = 0.9,
): EdgeRef[] {
  const refs: EdgeRef[] = [];
  for (let i = 0; i < nodes.length - 1; i += 1) {
    if (nodes[i] === nodes[i + 1]) continue;
    const part = dijkstra(network, nodes[i], nodes[i + 1], alpha);
    if (part.length === 0) return [];
    refs.push(...part);
  }
  return refs;
}

/** 지도에서 직접 고른 출발·경유·도착 지점으로 한 개의 경로를 만든다. */
export function computeCustomRoute(
  network: Network,
  facilities: Facility[],
  places: Place[],
  nodes: number[],
): RouteOption | null {
  if (nodes.length < 2) return null;
  const refs = routeThrough(network, nodes, 0.9);
  if (refs.length === 0) return null;
  return makeRoute(network, facilities, places, refs, "custom", false, false);
}

/**
 * 최단·균형·최안전 세 가지 비용 프로필로 경로를 계산하고 중복을 제거한다.
 * 최안전 경로가 지나치게 돌아가지 않도록 최단 대비 1.6배 + 120m 안에서 고른다.
 */
export function computeRoutes(
  network: Network,
  facilities: Facility[],
  places: Place[],
  start: number,
  end: number,
): RouteOption[] {
  const shortRefs = dijkstra(network, start, end, 0);
  if (shortRefs.length === 0) return [];
  const shortDistance = routeDistance(network, shortRefs);
  const cap = shortDistance * 1.6 + 120;

  let safeRefs = dijkstra(network, start, end, 4);
  if (routeDistance(network, safeRefs) > cap) safeRefs = dijkstra(network, start, end, 2.4);
  if (routeDistance(network, safeRefs) > cap) safeRefs = dijkstra(network, start, end, 1.2);
  if (safeRefs.length === 0) safeRefs = shortRefs;

  let balancedRefs = dijkstra(network, start, end, 1.15);
  if (signature(balancedRefs) === signature(safeRefs) || balancedRefs.length === 0) {
    balancedRefs = dijkstra(network, start, end, 0.55);
  }

  const routes: RouteOption[] = [];
  const seen = new Set<string>();
  // 중복이 생기면 '최단'을 먼저 보존하고, 균형 경로는 마지막에 둔다.
  const candidates: { refs: EdgeRef[]; id: RouteId }[] = [
    { refs: safeRefs, id: "safe" },
    { refs: shortRefs, id: "short" },
    { refs: balancedRefs, id: "balanced" },
  ];

  for (const candidate of candidates) {
    if (candidate.refs.length === 0) continue;
    const key = signature(candidate.refs);
    if (seen.has(key)) continue;
    seen.add(key);
    routes.push(
      makeRoute(
        network,
        facilities,
        places,
        candidate.refs,
        candidate.id,
        routes.length === 0,
        key === signature(shortRefs),
      ),
    );
  }

  const order: Record<RouteId, number> = { safe: 0, balanced: 1, short: 2, custom: 3 };
  routes.sort((a, b) => order[a.id] - order[b.id]);

  if (routes.length === 1) {
    routes[0] = {
      ...routes[0],
      label: "추천 경로",
      tagline: "가장 짧은 길이 이미 가장 밝은 길이에요.",
      sameAsShort: true,
    };
  }
  return routes;
}

export function facilityWeightsText(): string {
  return `CCTV ${FACILITY_META.cctv.weight} · 가로등 ${FACILITY_META.lamp.weight} · 비상벨 ${FACILITY_META.bell.weight} · 편의점 ${FACILITY_META.store.weight}`;
}
