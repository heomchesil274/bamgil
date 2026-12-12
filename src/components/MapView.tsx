import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FACILITY_META, FACILITY_TYPES } from "../lib/constants";
import { facilities, facilityTotals, meta, network } from "../lib/data";
import { escapeHtml, formatDistance, scoreBand } from "../lib/format";
import type { FacilityType } from "../lib/types";
import { usePlanner } from "../state/PlannerContext";
import { Icon, iconSvg } from "./Icons";
import { PickBanner } from "./PickBanner";

const TILE_URL = "https://tile.openstreetmap.de/{z}/{x}/{y}.png";

const AREA_BOUNDS = L.latLngBounds(
  network.nodes.map(([lat, lon]) => [lat, lon] as [number, number]),
);

function waypointIcon(label: string, kind: "start" | "via" | "end"): L.DivIcon {
  return L.divIcon({
    className: "place-icon-wrap",
    html: `<div class="place-marker place-marker--${kind}"><span class="place-marker__dot"></span><span class="place-marker__label">${label}</span></div>`,
    iconSize: [70, 34],
    iconAnchor: [35, 30],
    popupAnchor: [0, -30],
  });
}

function facilityIcon(type: FacilityType): L.DivIcon {
  const metaInfo = FACILITY_META[type];
  return L.divIcon({
    className: "facility-icon-wrap",
    html: `<div class="facility-marker facility-marker--${type}" style="--fm-color:${metaInfo.color}">${iconSvg(
      type,
      15,
      2,
    )}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16],
  });
}

function placeIcon(kind: "start" | "end"): L.DivIcon {
  return L.divIcon({
    className: "place-icon-wrap",
    html: `<div class="place-marker place-marker--${kind}"><span class="place-marker__dot"></span><span class="place-marker__label">${
      kind === "start" ? "출발" : "도착"
    }</span></div>`,
    iconSize: [58, 34],
    iconAnchor: [29, 30],
    popupAnchor: [0, -30],
  });
}

function popupFor(facility: (typeof facilities)[number]): string {
  const metaInfo = FACILITY_META[facility.type];
  return `<div class="map-popup">
    <span class="map-popup__eyebrow" style="color:${metaInfo.color}">${metaInfo.label}</span>
    <strong>${escapeHtml(facility.name)}</strong>
    <p>${metaInfo.description}</p>
    <span class="map-popup__note">${
      facility.real ? "OpenStreetMap 등록 지점" : "예시 데이터"
    } · 안전 점수에 ${metaInfo.weight}점 가중치</span>
  </div>`;
}

export function MapView() {
  const {
    theme,
    filters,
    start,
    end,
    routes,
    selectedRoute,
    selectedId,
    selectRoute,
    pickingFor,
    handleMapPick,
    focusTarget,
    userLocation,
    requestLocation,
    toggleFilter,
    customMode,
    customWaypoints,
    addCustomWaypoint,
    mapWide,
    toggleMapWide,
  } = usePlanner();
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const facilityLayerRef = useRef<L.LayerGroup | null>(null);
  const lampLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const improveLayerRef = useRef<L.LayerGroup | null>(null);
  const placeLayerRef = useRef<L.LayerGroup | null>(null);
  const improvePolylinesRef = useRef<Map<string, L.Polyline>>(new Map());
  const pickHandlerRef = useRef(handleMapPick);
  const fitKeyRef = useRef("");
  pickHandlerRef.current = handleMapPick;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || map) return;
    const instance = L.map(container, {
      center: meta.center,
      zoom: meta.zoom,
      zoomControl: false,
      attributionControl: false,
      preferCanvas: true,
      minZoom: 12,
      maxZoom: 19,
      zoomSnap: 0.5,
    });
    instance.createPane("area");
    instance.createPane("routes");
    instance.createPane("improvements");
    instance.createPane("lamps");
    instance.createPane("facilities");
    instance.createPane("places");
    for (const pane of ["area", "routes", "improvements", "lamps", "facilities", "places"]) {
      const el = instance.getPane(pane);
      if (el) {
        el.style.zIndex =
          pane === "area"
            ? "405"
            : pane === "routes"
              ? "410"
              : pane === "improvements"
                ? "420"
                : pane === "lamps"
                  ? "425"
                  : pane === "facilities"
                    ? "430"
                    : "440";
      }
    }
    setMap(instance);
    const onResize = () => instance.invalidateSize();
    window.addEventListener("resize", onResize);
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => instance.invalidateSize())
        : null;
    observer?.observe(container);
    return () => {
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
      setMap(null);
      instance.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!map || !map.getContainer()) return;
    if (tileRef.current) map.removeLayer(tileRef.current);
    const tiles = L.tileLayer(TILE_URL, {
      maxZoom: 19,
      className: theme === "dark" ? "tile-dark" : "tile-light",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    });
    tiles.addTo(map);
    tileRef.current = tiles;
    const container = map.getContainer();
    container.classList.toggle("is-light", theme === "light");
  }, [map, theme]);

  useEffect(() => {
    if (!map || !map.getContainer()) return;
    const area = L.rectangle(AREA_BOUNDS, {
      pane: "area",
      color: "#c9f26d",
      weight: 1.6,
      opacity: 0.55,
      dashArray: "4 8",
      fill: true,
      fillColor: "#c9f26d",
      fillOpacity: 0.015,
      interactive: false,
    }).addTo(map);
    return () => {
      if (map.getContainer()) map.removeLayer(area);
    };
  }, [map]);

  useEffect(() => {
    if (!map || !map.getContainer()) return;
    if (facilityLayerRef.current) map.removeLayer(facilityLayerRef.current);
    if (lampLayerRef.current) map.removeLayer(lampLayerRef.current);
    const iconLayer = L.layerGroup();
    const lampLayer = L.layerGroup();
    const canvas = L.canvas({ padding: 0.35 });

    for (const facility of facilities) {
      if (!filters[facility.type]) continue;
      const latlng: L.LatLngTuple = [facility.lat, facility.lon];
      if (facility.type === "lamp") {
        L.circleMarker(latlng, {
          renderer: canvas,
          pane: "lamps",
          radius: 3.6,
          color: FACILITY_META.lamp.color,
          weight: 1,
          opacity: 0.12,
          fillColor: FACILITY_META.lamp.color,
          fillOpacity: 0.12,
        }).addTo(lampLayer);
        L.circleMarker(latlng, {
          renderer: canvas,
          pane: "lamps",
          radius: 1.5,
          color: FACILITY_META.lamp.color,
          weight: 0,
          fillColor: FACILITY_META.lamp.color,
          fillOpacity: 0.55,
        }).addTo(lampLayer);
      } else if (facility.type === "cctv") {
        L.circleMarker(latlng, {
          renderer: canvas,
          pane: "lamps",
          radius: 2.5,
          color: FACILITY_META.cctv.color,
          weight: 1,
          opacity: 0.35,
          fillColor: FACILITY_META.cctv.color,
          fillOpacity: 0.55,
        })
          .bindPopup(popupFor(facility), { className: "bamgil-popup", maxWidth: 250 })
          .addTo(lampLayer);
      } else {
        L.marker(latlng, {
          icon: facilityIcon(facility.type),
          pane: "facilities",
          keyboard: false,
          riseOnHover: true,
        })
          .bindPopup(popupFor(facility), { className: "bamgil-popup", maxWidth: 250 })
          .addTo(iconLayer);
      }
    }
    iconLayer.addTo(map);
    lampLayer.addTo(map);
    facilityLayerRef.current = iconLayer;
    lampLayerRef.current = lampLayer;
    const lampPane = map.getPane("lamps");
    const updateLampVisibility = () => {
      if (lampPane) lampPane.style.display = map.getZoom() >= 14 ? "" : "none";
    };
    updateLampVisibility();
    map.on("zoomend", updateLampVisibility);
    return () => {
      map.off("zoomend", updateLampVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, filters]);

  useEffect(() => {
    if (!map || !map.getContainer()) return;
    if (placeLayerRef.current) map.removeLayer(placeLayerRef.current);
    const layer = L.layerGroup();
    if (customWaypoints.length > 0) {
      customWaypoints.forEach((point, index) => {
        const last = customWaypoints.length - 1;
        const kind = index === 0 ? "start" : index === last ? "end" : "via";
        const label = index === 0 ? "출발" : index === last ? "도착" : `경유 ${index}`;
        L.marker([point.lat, point.lon], {
          icon: waypointIcon(label, kind),
          pane: "places",
          zIndexOffset: 600,
        })
          .bindPopup(
            `<div class="map-popup"><span class="map-popup__eyebrow">${label}</span><strong>${escapeHtml(
              point.name,
            )}</strong><p>${escapeHtml(point.sub)}</p></div>`,
            { className: "bamgil-popup", maxWidth: 230 },
          )
          .addTo(layer);
      });
    } else {
      if (start) {
        L.marker([start.lat, start.lon], {
          icon: placeIcon("start"),
          pane: "places",
          zIndexOffset: 500,
        })
          .bindPopup(
            `<div class="map-popup"><span class="map-popup__eyebrow">출발지</span><strong>${escapeHtml(
              start.name,
            )}</strong><p>${escapeHtml(start.sub)}</p></div>`,
            { className: "bamgil-popup", maxWidth: 230 },
          )
          .addTo(layer);
      }
      if (end) {
        L.marker([end.lat, end.lon], {
          icon: placeIcon("end"),
          pane: "places",
          zIndexOffset: 500,
        })
          .bindPopup(
            `<div class="map-popup"><span class="map-popup__eyebrow">도착지</span><strong>${escapeHtml(
              end.name,
            )}</strong><p>${escapeHtml(end.sub)}</p></div>`,
            { className: "bamgil-popup", maxWidth: 230 },
          )
          .addTo(layer);
      }
    }
    if (userLocation) {
      L.circleMarker([userLocation.lat, userLocation.lon], {
        radius: 8,
        color: "#78a9ff",
        weight: 2,
        fillColor: "#78a9ff",
        fillOpacity: 0.35,
        className: "user-location-dot",
      }).addTo(layer);
    }
    layer.addTo(map);
    placeLayerRef.current = layer;
  }, [map, start, end, userLocation, customWaypoints]);

  useEffect(() => {
    if (!map || !map.getContainer()) return;
    if (routeLayerRef.current) map.removeLayer(routeLayerRef.current);
    const layer = L.layerGroup();
    const ordered = [...routes].sort((a, b) =>
      a.id === selectedId ? 1 : b.id === selectedId ? -1 : 0,
    );
    for (const route of ordered) {
      const selected = route.id === selectedId;
      const color =
        route.id === "safe"
          ? "#c9f26d"
          : route.id === "balanced"
            ? "#78a9ff"
            : route.id === "custom"
              ? "#66e3b4"
              : "#b9c2d0";
      L.polyline(route.coordinates, {
        pane: "routes",
        color: theme === "dark" ? "#050a12" : "#ffffff",
        weight: selected ? 11 : 8,
        opacity: selected ? 0.85 : 0.45,
        lineCap: "round",
        lineJoin: "round",
        interactive: false,
      }).addTo(layer);
      const line = L.polyline(route.coordinates, {
        pane: "routes",
        color,
        weight: selected ? 5.5 : 3.5,
        opacity: selected ? 1 : 0.5,
        lineCap: "round",
        lineJoin: "round",
        dashArray: selected ? undefined : "1 8",
        className: selected && route.id === "safe" ? "route-line route-line--flow" : "route-line",
      }).addTo(layer);
      line.bindTooltip(
        `<strong>${route.label}</strong> · ${formatDistance(route.distance)} · 안전 ${Math.round(
          route.score,
        )}`,
        { sticky: true, direction: "top", className: "route-tooltip" },
      );
      line.on("click", () => selectRoute(route.id));
    }
    layer.addTo(map);
    routeLayerRef.current = layer;

    const key = `${start?.node ?? "x"}-${end?.node ?? "y"}`;
    if (routes.length > 0 && fitKeyRef.current !== key) {
      fitKeyRef.current = key;
      const bounds = L.latLngBounds(routes.flatMap((route) => route.coordinates));
      const mobile = window.matchMedia("(max-width: 900px)").matches;
      map.fitBounds(bounds, {
        paddingTopLeft: mobile ? [36, 120] : [70, 130],
        paddingBottomRight: mobile ? [36, 250] : [70, 100],
        maxZoom: 16,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, routes, selectedId, theme]);

  useEffect(() => {
    if (!map || !map.getContainer()) return;
    if (improveLayerRef.current) map.removeLayer(improveLayerRef.current);
    const layer = L.layerGroup();
    improvePolylinesRef.current.clear();
    if (selectedRoute) {
      for (const segment of selectedRoute.improvements) {
        const line = L.polyline(segment.coordinates, {
          pane: "improvements",
          color: "#ffbe55",
          weight: 8,
          opacity: 0.9,
          dashArray: "2 9",
          lineCap: "round",
          className: "improve-line",
        }).addTo(layer);
        const missingText = segment.missing
          .map((type) => FACILITY_META[type].label)
          .join(" · ");
        line.bindPopup(
          `<div class="map-popup map-popup--improve">
            <span class="map-popup__eyebrow">시설 개선이 필요한 구간</span>
            <strong>${escapeHtml(segment.near)} · ${formatDistance(segment.length)}</strong>
            <p>평균 ${Math.round(segment.score)}점 · ${escapeHtml(missingText)} 보강 후보</p>
            <span class="map-popup__note">${escapeHtml(segment.suggestion)}</span>
          </div>`,
          { className: "bamgil-popup", maxWidth: 260 },
        );
        line.addTo(layer);
        improvePolylinesRef.current.set(segment.id, line);
        const mid = segment.coordinates[Math.floor(segment.coordinates.length / 2)];
        L.marker(mid, {
          pane: "improvements",
          icon: L.divIcon({
            className: "improve-marker-wrap",
            html: `<div class="improve-marker">!</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          }),
          keyboard: false,
        })
          .bindPopup(line.getPopup() as L.Popup)
          .addTo(layer);
      }
    }
    layer.addTo(map);
    improveLayerRef.current = layer;
  }, [map, selectedRoute]);

  useEffect(() => {
    if (!map || !map.getContainer() || !focusTarget) return;
    const line = improvePolylinesRef.current.get(focusTarget.segment.id);
    if (!line) return;
    const mobile = window.matchMedia("(max-width: 900px)").matches;
    map.flyToBounds(line.getBounds(), {
      paddingTopLeft: mobile ? [40, 120] : [80, 120],
      paddingBottomRight: mobile ? [40, 260] : [80, 120],
      maxZoom: 17,
      duration: 0.7,
    });
    const timer = window.setTimeout(() => line.openPopup(), 750);
    return () => window.clearTimeout(timer);
  }, [map, focusTarget]);

  useEffect(() => {
    if (!map || !map.getContainer()) return;
    const container = map.getContainer();
    container.classList.toggle("is-picking", Boolean(pickingFor) || customMode);
    const onClick = (event: L.LeafletMouseEvent) => {
      if (customMode) {
        addCustomWaypoint(event.latlng.lat, event.latlng.lng);
        return;
      }
      if (pickingFor) pickHandlerRef.current(event.latlng.lat, event.latlng.lng);
    };
    map.on("click", onClick);
    return () => {
      map.off("click", onClick);
    };
  }, [map, pickingFor, customMode, addCustomWaypoint]);

  const totalVisible = FACILITY_TYPES.reduce(
    (sum, type) => sum + (filters[type] ? facilityTotals[type] : 0),
    0,
  );

  return (
    <div className="map-wrap">
      <div className="map-root" ref={containerRef} role="application" aria-label="안전 시설 지도" />

      <div className="map-filters" role="group" aria-label="지도에 표시할 시설">
        <span className="map-filters__label">지도 표시</span>
        {FACILITY_TYPES.map((type) => {
          const info = FACILITY_META[type];
          return (
            <button
              key={type}
              type="button"
              className={`filter-chip ${filters[type] ? "is-on" : ""}`}
              style={{ "--chip-color": info.color } as CSSProperties}
              aria-pressed={filters[type]}
              onClick={() => toggleFilter(type)}
            >
              <span className="filter-chip__icon">
                <Icon name={type} size={15} strokeWidth={2} />
              </span>
              <span>{info.short}</span>
            </button>
          );
        })}
        <span className="map-filters__count">{totalVisible}곳</span>
      </div>

      {pickingFor && <PickBanner />}

      <div className="map-legend" aria-label="지도 범례">
        <div className="map-legend__head">
          <span>범례</span>
          <span className="map-legend__data">예시 데이터</span>
        </div>
        {FACILITY_TYPES.map((type) => (
          <div className="map-legend__row" key={type}>
            <span className="legend-dot" style={{ background: FACILITY_META[type].color }} />
            <span>{FACILITY_META[type].label}</span>
            <span className="map-legend__desc">{FACILITY_META[type].description}</span>
          </div>
        ))}
        <div className="map-legend__row map-legend__row--line">
          <span className="legend-line" />
          <span>추천 경로</span>
          <span className="map-legend__desc">안전 점수가 높은 순서</span>
        </div>
        <div className="map-legend__row map-legend__row--line">
          <span className="legend-line legend-line--amber" />
          <span>개선 구간</span>
          <span className="map-legend__desc">시설이 적어 보강이 필요한 곳</span>
        </div>
      </div>

      <div className="map-tools">
        <button
          type="button"
          className="map-tools__wide"
          onClick={toggleMapWide}
          aria-label={mapWide ? "사이드바 다시 열기" : "사이드바 접고 지도 크게 보기"}
          title={mapWide ? "사이드바 다시 열기" : "지도 크게 보기"}
        >
          <Icon name={mapWide ? "arrow-right" : "arrow-left"} size={18} />
        </button>
        <button type="button" onClick={() => map?.zoomIn()} aria-label="지도 확대">
          <Icon name="plus" size={18} />
        </button>
        <button type="button" onClick={() => map?.zoomOut()} aria-label="지도 축소">
          <Icon name="minus" size={18} />
        </button>
        <button
          type="button"
          onClick={() => requestLocation("start")}
          aria-label="현재 위치를 출발지로 사용"
          title="현재 위치를 출발지로"
        >
          <Icon name="locate" size={18} />
        </button>
        <button
          type="button"
          onClick={() => map?.fitBounds(AREA_BOUNDS, { padding: [40, 40], maxZoom: 16 })}
          aria-label="경로 데이터 지원 범위 보기"
          title="야탑동 지원 범위 보기"
        >
          <Icon name="route" size={18} />
        </button>
      </div>

      <div className="map-attribution">
        <span>지도 © OpenStreetMap contributors</span>
        <span className="map-attribution__sep">·</span>
        <span>시설 위치는 예시 데이터</span>
      </div>
    </div>
  );
}
