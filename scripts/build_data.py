#!/usr/bin/env python3
"""밤길 데모 데이터 생성기.

- 입력: OpenStreetMap Overpass API에서 내려받은 보행 도로망(ways.json, south.json)
- 출력: src/data/network.json, facilities.json, places.json, meta.json

주의: 도로망은 실제 OSM 데이터(ODbL)지만, CCTV·가로등·안전비상벨·편의점 위치는
교육·시연을 위해 도로변에 생성한 예시 데이터입니다. 실제 시설 위치가 아닙니다.
"""
from __future__ import annotations

import json
import math
import random
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = Path("/tmp/osm")
OUT = ROOT / "src" / "data"
OUT.mkdir(parents=True, exist_ok=True)

SEED = 20261212
rng = random.Random(SEED)

LAT_MIN, LAT_MAX = 37.4018, 37.4218
LON_MIN, LON_MAX = 127.1208, 127.1575

CLASSES = {
    "primary": 0,
    "secondary": 1,
    "tertiary": 2,
    "unclassified": 3,
    "residential": 4,
    "living_street": 4,
    "pedestrian": 5,
    "footway": 6,
    "path": 7,
    "steps": 8,
    "service": 9,
}
CLASS_NAMES = {v: k for k, v in CLASSES.items()}


def haversine(a: tuple[float, float], b: tuple[float, float]) -> float:
    lat1, lon1 = a
    lat2, lon2 = b
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = p2 - p1
    dl = math.radians(lon2 - lon1)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


def load_ways() -> list[dict]:
    ways: dict[int, dict] = {}
    for name in ("geom.json", "south.json", "east.json"):
        data = json.loads((RAW / name).read_text())
        for el in data.get("elements", []):
            if el.get("type") != "way" or "geometry" not in el:
                continue
            tags = el.get("tags", {})
            hw = tags.get("highway")
            if hw not in CLASSES:
                continue
            if hw == "service" and tags.get("service") in ("parking_aisle", "driveway"):
                continue
            if tags.get("access") in ("private", "no"):
                continue
            ways[el["id"]] = el
    return list(ways.values())


def build_graph(ways: list[dict]):
    coord: dict[int, tuple[float, float]] = {}
    edges: dict[tuple[int, int], dict] = {}

    for w in ways:
        tags = w.get("tags", {})
        cls = CLASSES[tags["highway"]]
        name = tags.get("name", "")
        nodes = w.get("nodes", [])
        geom = w.get("geometry", [])
        if len(nodes) != len(geom):
            continue
        for nid, pt in zip(nodes, geom):
            if LAT_MIN <= pt["lat"] <= LAT_MAX and LON_MIN <= pt["lon"] <= LON_MAX:
                coord[nid] = (round(pt["lat"], 6), round(pt["lon"], 6))
        for i in range(len(nodes) - 1):
            a, b = nodes[i], nodes[i + 1]
            if a == b or a not in coord or b not in coord:
                continue
            length = haversine(coord[a], coord[b])
            if length < 0.5:
                continue
            key = (a, b) if a < b else (b, a)
            prev = edges.get(key)
            # 같은 구간이 여러 way에 겹치면 보행에 유리한(낮은 등급 번호) 정보를 유지
            if prev is None or cls < prev["cls"]:
                edges[key] = {"a": key[0], "b": key[1], "len": length, "cls": cls, "name": name}

    # 연결 요소 분리
    adj: dict[int, list[tuple[int, float]]] = defaultdict(list)
    for e in edges.values():
        adj[e["a"]].append((e["b"], e["len"]))
        adj[e["b"]].append((e["a"], e["len"]))

    seen: set[int] = set()
    comps: list[list[int]] = []
    for n in adj:
        if n in seen:
            continue
        stack = [n]
        seen.add(n)
        comp = []
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for nb, _ in adj[cur]:
                if nb not in seen:
                    seen.add(nb)
                    stack.append(nb)
        comps.append(comp)
    comps.sort(key=len, reverse=True)
    main = set(comps[0])

    edges = [e for e in edges.values() if e["a"] in main and e["b"] in main]
    node_ids = sorted(main)
    idx = {nid: i for i, nid in enumerate(node_ids)}
    nodes = [coord[nid] for nid in node_ids]

    # 그래프 단순화: 차수가 2이고 같은 이름/등급이면 하나의 선으로 합쳐 JSON 크기를 줄임
    out_edges = [[idx[e["a"]], idx[e["b"]], round(e["len"], 2), e["cls"]] for e in edges]
    new_adj: dict[int, list[tuple[int, float]]] = defaultdict(list)
    for e in out_edges:
        new_adj[e[0]].append((e[1], e[2]))
        new_adj[e[1]].append((e[0], e[2]))
    return nodes, out_edges, idx, new_adj, comps


def edge_geometry(nodes, edges, adj):
    # 각 간선은 직선으로 취급 (OSM 정점 간 거리라 충분히 짧음)
    return nodes, edges


def nearest_node(nodes, lat, lon):
    best = min(range(len(nodes)), key=lambda i: (nodes[i][0] - lat) ** 2 + (nodes[i][1] - lon) ** 2)
    return best, haversine(nodes[best], (lat, lon))


def point_segment_dist(p, a, b):
    """미터 단위 근사 거리."""
    lat0 = math.radians((a[0] + b[0]) / 2)
    kx = 111320 * math.cos(lat0)
    ky = 110540

    def xy(q):
        return (q[1] * kx, q[0] * ky)

    px, py = xy(p)
    ax, ay = xy(a)
    bx, by = xy(b)
    dx, dy = bx - ax, by - ay
    if dx == 0 and dy == 0:
        return math.hypot(px - ax, py - ay)
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def generate_facilities(nodes, edges, adj):
    facilities = []

    def add(kind, lat, lon, name, real=False):
        facilities.append({"type": kind, "lat": round(lat, 6), "lon": round(lon, 6), "name": name, "real": real})

    # 실제 OSM 편의점 3곳 (2026-12 스냅샷)
    add("store", 37.417110, 127.134520, "미니스탑", True)
    add("store", 37.407270, 127.131050, "CU", True)
    add("store", 37.407002, 127.131260, "GS25", True)

    # 밝은 중심지: 역, 학교, 도서관, 주요 공원
    bright = [
        (37.41130, 127.12872, 260, 1.0),
        (37.40348, 127.15294, 230, 1.0),
        (37.41385, 127.13810, 200, 0.9),
        (37.40329, 127.12989, 200, 0.9),
        (37.40425, 127.12904, 180, 0.8),
        (37.41625, 127.13155, 180, 0.85),
        (37.41624, 127.12590, 160, 0.8),
        (37.41177, 127.12816, 160, 0.9),
    ]

    # 어두운 구간(시설 보강 후보지): 주거·이면도로 중 중심지에서 먼 곳을 데이터로 선택
    cells = defaultdict(list)
    for i, (lat, lon) in enumerate(nodes):
        cells[(round(lat * 200), round(lon * 200))].append(i)
    candidates = []
    for (cy, cx), ids in cells.items():
        lat = sum(nodes[i][0] for i in ids) / len(ids)
        lon = sum(nodes[i][1] for i in ids) / len(ids)
        dmin = min(haversine((lat, lon), (b[0], b[1])) for b in bright)
        if dmin < 230:
            continue
        degs = [len(adj[i]) for i in ids]
        candidates.append((dmin, lat, lon, sum(degs) / len(degs)))
    candidates.sort(reverse=True)
    dark_centers = []
    for dmin, lat, lon, _ in candidates:
        if all(haversine((lat, lon), (c[0], c[1])) > 330 for c in dark_centers):
            dark_centers.append((lat, lon, 105 + rng.random() * 55))
        if len(dark_centers) >= 6:
            break

    def brightness(lat, lon):
        score = 0.0
        for blat, blon, radius, power in bright:
            d = haversine((lat, lon), (blat, blon))
            if d < radius * 1.6:
                score += power * max(0.0, 1 - d / (radius * 1.6))
        for dlat, dlon, radius in dark_centers:
            d = haversine((lat, lon), (dlat, dlon))
            if d < radius:
                score -= 0.9 * (1 - d / radius)
        return score

    # 가로등: 간선을 따라 일정 간격으로 배치
    used = set()

    def place_along(edge, spacing, kind, name, jitter=6.0, prob=1.0):
        a, b = nodes[edge[0]], nodes[edge[1]]
        length = edge[2]
        if length < 8:
            return
        exact = length / spacing
        n = int(exact)
        if rng.random() < exact - n:
            n += 1
        if n == 0:
            return
        for k in range(n):
            t = (k + 0.5) / n
            lat = a[0] + (b[0] - a[0]) * t
            lon = a[1] + (b[1] - a[1]) * t
            key = (round(lat * 20000), round(lon * 20000), kind)
            if key in used:
                continue
            if rng.random() > prob:
                continue
            # 도로변으로 살짝 이동
            dlat = (b[0] - a[0]) * 111320
            dlon = (b[1] - a[1]) * 88000
            norm = math.hypot(dlat, dlon) or 1
            off = (rng.random() * 2 - 1) * jitter
            lat += (-dlon / norm) * off / 111320
            lon += (dlat / norm) * off / 88000
            used.add(key)
            add(kind, lat, lon, name)

    for e in edges:
        a, b = nodes[e[0]], nodes[e[1]]
        mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        br = brightness(*mid)
        cls = e[3]
        if cls <= 2:
            spacing = 46
        elif cls <= 4:
            spacing = 88 - min(24, br * 26)
        elif cls == 5:
            spacing = 95
        elif cls == 6:
            spacing = 135 - min(45, br * 40)
        else:
            spacing = 210 - min(60, br * 55)
        p = 0.95 if br > 0.25 else 0.66
        place_along(e, spacing, "lamp", "가로등", jitter=7.5, prob=p)

    # CCTV: 교차로와 주간선 위주
    nodes_deg = {i: len(adj[i]) for i in range(len(nodes))}
    for i, (lat, lon) in enumerate(nodes):
        deg = nodes_deg[i]
        if deg < 3:
            continue
        br = brightness(lat, lon)
        if rng.random() < 0.055 + max(0, br) * 0.12:
            add("cctv", lat + rng.uniform(-4, 4) / 111320, lon + rng.uniform(-4, 4) / 88000, "CCTV")
    for e in edges:
        if e[3] <= 2 and rng.random() < 0.2:
            a, b = nodes[e[0]], nodes[e[1]]
            t = rng.uniform(0.2, 0.8)
            add(
                "cctv",
                a[0] + (b[0] - a[0]) * t + rng.uniform(-4, 4) / 111320,
                a[1] + (b[1] - a[1]) * t + rng.uniform(-4, 4) / 88000,
                "CCTV",
            )

    # 안전비상벨: 학교·공원 주변, 어두운 보행로
    schools_parks = [
        (37.40348, 127.15294),
        (37.41385, 127.13810),
        (37.40329, 127.12989),
        (37.41625, 127.13155),
        (37.41624, 127.12590),
        (37.40879, 127.13735),
        (37.40425, 127.12904),
        (37.41177, 127.12816),
        (37.41471, 127.13063),
        (37.41533, 127.13743),
        (37.41780, 127.12596),
    ]
    for lat, lon in schools_parks:
        node_i, _ = nearest_node(nodes, lat, lon)
        for _ in range(2):
            neighbors = list(adj[node_i])
            j = rng.choice(neighbors)[0] if neighbors else node_i
            add("bell", nodes[j][0], nodes[j][1], "안전비상벨")
    for lat, lon, radius in dark_centers:
        node_i, _ = nearest_node(nodes, lat, lon)
        add("bell", nodes[node_i][0], nodes[node_i][1], "안전비상벨")

    # 편의점: 주거지 교차로 주변 추가 (예시)
    count = 0
    for i, (lat, lon) in enumerate(nodes):
        if nodes_deg[i] < 3 or rng.random() > 0.09:
            continue
        if brightness(lat, lon) < 0.15:
            continue
        add("store", lat + 9 / 111320, lon + 9 / 88000, "편의점")
        count += 1
        if count >= 11:
            break

    # 너무 가까운 중복 제거
    dedup = []
    for f in facilities:
        if any(f["type"] == g["type"] and haversine((f["lat"], f["lon"]), (g["lat"], g["lon"])) < 13 for g in dedup):
            continue
        dedup.append(f)
    for i, f in enumerate(dedup):
        f["id"] = f"{f['type'][0]}{i:03d}"
    return dedup, dark_centers


def score_edges(nodes, edges, facilities):
    scores = []
    for e in edges:
        a, b = nodes[e[0]], nodes[e[1]]
        mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        c = {"cctv": 0, "lamp": 0, "bell": 0, "store": 0}
        for f in facilities:
            if point_segment_dist((f["lat"], f["lon"]), a, b) <= 42:
                c[f["type"]] += 1
        raw = 30 + 12 * c["cctv"] + 13 * c["bell"] + 10 * c["lamp"] + 8 * c["store"]
        scores.append(round(min(98, raw), 1))
    return scores


def main():
    ways = load_ways()
    nodes, edges, idx, adj, comps = build_graph(ways)
    print(f"ways={len(ways)} nodes={len(nodes)} edges={len(edges)} components={len(comps)} largest={len(comps[0])}")

    facilities, dark = generate_facilities(nodes, edges, adj)
    from collections import Counter

    print("facilities", Counter(f["type"] for f in facilities))
    scores = score_edges(nodes, edges, facilities)
    scores_sorted = sorted(scores)
    print(
        "score p10/p50/p90",
        scores_sorted[len(scores) // 10],
        scores_sorted[len(scores) // 2],
        scores_sorted[len(scores) * 9 // 10],
    )

    places_src = [
        ("station", "야탑역", "수인분당선 · 3번 출구", 37.41130, 127.12872),
        ("academy", "야탑 학원가", "야탑역 북쪽 · 학원 밀집 구역", 37.41260, 127.12920),
        ("home", "매화마을 1단지", "야탑동 주거단지 · 귀가", 37.41586, 127.13571),
        ("school", "야탑고등학교", "야탑동 동쪽 · 정문 앞", 37.40348, 127.15294),
        ("school", "아람고등학교", "야탑동 · 정문 앞", 37.41385, 127.13810),
        ("school", "태원고등학교", "야탑동 남쪽 · 후문 앞", 37.40329, 127.12989),
        ("school", "야탑중학교", "야탑동 북쪽 · 정문 앞", 37.41625, 127.13155),
        ("library", "성남시 중앙도서관", "야탑동 · 도서관 정문", 37.40425, 127.12904),
        ("park", "야탑역 광장", "역 앞 만남의 광장", 37.41177, 127.12816),
        ("school", "야탑초등학교", "야탑동 서쪽 · 정문 앞", 37.41624, 127.12590),
    ]
    places = []
    for kind, name, sub, lat, lon in places_src:
        ni, dist = nearest_node(nodes, lat, lon)
        if dist > 140:
            print(f"WARN place {name} snap {dist:.0f}m")
        places.append(
            {
                "id": name,
                "kind": kind,
                "name": name,
                "sub": sub,
                "lat": nodes[ni][0],
                "lon": nodes[ni][1],
                "origin": {"lat": lat, "lon": lon},
                "node": ni,
            }
        )

    meta = {
        "area": "성남시 분당구 야탑동 일대",
        "center": [37.4118, 127.1320],
        "zoom": 15,
        "generated": "2026-12-12",
        "seed": SEED,
        "darkCenters": [{"lat": d[0], "lon": d[1]} for d in dark],
        "stats": {
            "nodes": len(nodes),
            "edges": len(edges),
            "facilities": len(facilities),
            "walkwayKm": round(sum(e[2] for e in edges) / 1000, 1),
        },
    }

    network = {
        "nodes": [[round(lat, 6), round(lon, 6)] for lat, lon in nodes],
        "edges": edges,
        "scores": scores,
    }
    (OUT / "network.json").write_text(json.dumps(network, separators=(",", ":")))
    (OUT / "facilities.json").write_text(json.dumps(facilities, separators=(",", ":"), ensure_ascii=False))
    (OUT / "places.json").write_text(json.dumps(places, separators=(",", ":"), ensure_ascii=False))
    (OUT / "meta.json").write_text(json.dumps(meta, separators=(",", ":"), ensure_ascii=False))
    for f in OUT.iterdir():
        print(f.name, f.stat().st_size)


if __name__ == "__main__":
    main()
