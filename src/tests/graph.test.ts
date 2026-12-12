import { describe, expect, it } from "vitest";
import {
  computeCustomRoute,
  computeRoutes,
  dijkstra,
  routeDistance,
  routeScore,
  routeThrough,
} from "../lib/graph";
import type { Facility, Network, Place } from "../lib/types";

/**
 * 0 ── 1 ── 2   (위쪽: 짧지만 어두운 길)
 * │         │
 * 3 ── 4 ── 5   (아래쪽: 조금 길지만 밝은 길)
 */
const network: Network = {
  nodes: [
    [37.0, 127.0],
    [37.0, 127.001],
    [37.0, 127.002],
    [37.001, 127.0],
    [37.001, 127.001],
    [37.001, 127.002],
  ],
  edges: [
    [0, 1, 100, 4],
    [1, 2, 100, 4],
    [0, 3, 111, 4],
    [3, 4, 100, 4],
    [4, 5, 100, 4],
    [5, 2, 111, 4],
    [1, 4, 111, 4],
  ],
  scores: [30, 30, 90, 90, 90, 90, 60],
};

const facilities: Facility[] = [
  { id: "c1", type: "cctv", lat: 37.001, lon: 127.0005, name: "CCTV" },
  { id: "l1", type: "lamp", lat: 37.001, lon: 127.001, name: "가로등" },
  { id: "l2", type: "lamp", lat: 37.001, lon: 127.0015, name: "가로등" },
  { id: "b1", type: "bell", lat: 37.001, lon: 127.002, name: "비상벨" },
];

const places: Place[] = [
  {
    id: "a",
    kind: "school",
    name: "테스트고",
    sub: "",
    lat: 37.0,
    lon: 127.0,
    origin: { lat: 37.0, lon: 127.0 },
    node: 0,
  },
  {
    id: "b",
    kind: "home",
    name: "테스트집",
    sub: "",
    lat: 37.0,
    lon: 127.002,
    origin: { lat: 37.0, lon: 127.002 },
    node: 2,
  },
];

describe("dijkstra", () => {
  it("최단 경로는 위쪽 길을 고른다", () => {
    const refs = dijkstra(network, 0, 2, 0);
    expect(refs.length).toBe(2);
    expect(routeDistance(network, refs)).toBe(200);
  });

  it("안전 가중치가 높으면 밝은 아래쪽 길로 돌아간다", () => {
    const refs = dijkstra(network, 0, 2, 4);
    expect(refs.length).toBe(4);
    expect(routeScore(network, refs)).toBeGreaterThan(80);
  });

  it("연결되지 않은 출발·도착은 빈 배열을 돌려준다", () => {
    expect(dijkstra(network, 0, 99, 0)).toEqual([]);
  });
});

describe("computeRoutes", () => {
  it("최단과 최안전이 다른 경로일 때 두 가지를 모두 제공한다", () => {
    const routes = computeRoutes(network, facilities, places, 0, 2);
    expect(routes.length).toBeGreaterThanOrEqual(2);
    const safe = routes.find((route) => route.id === "safe");
    const short = routes.find((route) => route.id === "short");
    expect(safe?.recommended).toBe(true);
    expect(safe!.distance).toBeGreaterThan(short!.distance);
    expect(safe!.score).toBeGreaterThan(short!.score);
  });

  it("안전 점수는 시설이 많은 구간에서 더 높다", () => {
    const safe = computeRoutes(network, facilities, places, 0, 2).find(
      (route) => route.id === "safe",
    );
    expect(safe?.stats.cctv).toBeGreaterThan(0);
    expect(safe?.stats.lamp).toBeGreaterThan(0);
  });

  it("낮은 점수 구간을 '시설 개선이 필요한 구간'으로 묶는다", () => {
    const short = computeRoutes(network, facilities, places, 0, 2).find(
      (route) => route.id === "short",
    );
    expect(short?.improvements.length).toBeGreaterThan(0);
    expect(short?.improvements[0].missing.length).toBeGreaterThan(0);
  });
});

describe("custom route", () => {
  it("사용자가 고른 경유지를 순서대로 지나간다", () => {
    const refs = routeThrough(network, [0, 4, 2], 0);
    expect(refs.length).toBeGreaterThanOrEqual(3);
    expect(refs[0].from).toBe(0);
    expect(refs[refs.length - 1].to).toBe(2);
    expect(refs.some((ref) => ref.from === 4 || ref.to === 4)).toBe(true);
  });

  it("내 경로도 거리·안전 점수·개선 구간을 계산한다", () => {
    const route = computeCustomRoute(network, facilities, places, [0, 4, 2]);
    expect(route?.id).toBe("custom");
    expect(route?.label).toBe("내 경로");
    expect(route?.distance).toBeGreaterThan(0);
    expect(route?.score).toBeGreaterThan(0);
    expect(route?.improvements.length).toBeGreaterThanOrEqual(0);
  });
});
