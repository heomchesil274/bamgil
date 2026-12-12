import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { defaultEnd, defaultStart, facilities, meta, network, places } from "../lib/data";
import { nearestNode } from "../lib/geo";
import { computeCustomRoute, computeRoutes } from "../lib/graph";
import type {
  FilterState,
  ImprovementSegment,
  Place,
  RouteId,
  RouteOption,
  SelectedPoint,
} from "../lib/types";

type Theme = "dark" | "light";
type PlaceField = "start" | "end";

interface ToastState {
  id: number;
  message: string;
}

interface FocusTarget {
  segment: ImprovementSegment;
  nonce: number;
}

interface PlannerContextValue {
  theme: Theme;
  toggleTheme: () => void;
  start: SelectedPoint | null;
  end: SelectedPoint | null;
  swapPoints: () => void;
  routes: RouteOption[];
  selectedRoute: RouteOption | null;
  selectedId: RouteId | null;
  selectRoute: (id: RouteId) => void;
  pickerFor: PlaceField | null;
  openPicker: (field: PlaceField) => void;
  closePicker: () => void;
  choosePlace: (field: PlaceField, place: Place) => void;
  pickingFor: PlaceField | null;
  startMapPick: (field: PlaceField) => void;
  cancelMapPick: () => void;
  handleMapPick: (lat: number, lon: number) => void;
  sheetOpen: boolean;
  setSheetOpen: (open: boolean) => void;
  filters: FilterState;
  toggleFilter: (type: keyof FilterState) => void;
  focusTarget: FocusTarget | null;
  focusOnSegment: (segment: ImprovementSegment) => void;
  sosOpen: boolean;
  setSosOpen: (open: boolean) => void;
  toast: ToastState | null;
  showToast: (message: string) => void;
  dismissToast: () => void;
  consentOpen: boolean;
  requestLocation: (field: PlaceField) => void;
  confirmLocation: () => void;
  cancelConsent: () => void;
  isLocating: boolean;
  userLocation: { lat: number; lon: number } | null;
  customMode: boolean;
  customWaypoints: SelectedPoint[];
  customRoute: RouteOption | null;
  startCustomRoute: () => void;
  addCustomWaypoint: (lat: number, lon: number) => void;
  undoCustomWaypoint: () => void;
  finishCustomRoute: () => void;
  exitCustomRoute: () => void;
  mapWide: boolean;
  toggleMapWide: () => void;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

function toPoint(place: Place): SelectedPoint {
  return {
    lat: place.lat,
    lon: place.lon,
    name: place.name,
    sub: place.sub,
    node: place.node,
    kind: place.kind,
  };
}

function readTheme(): Theme {
  try {
    return localStorage.getItem("bamgil-theme") === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function geoErrorMessage(code: number): string {
  if (code === 1) return "위치 권한이 꺼져 있어요. 브라우저 설정에서 허용해 주세요.";
  if (code === 2) return "현재 위치를 확인할 수 없어요. 잠시 뒤 다시 시도해 주세요.";
  if (code === 3) return "위치 확인 시간이 초과됐어요. 다시 시도해 주세요.";
  return "현재 위치를 가져오지 못했어요. 직접 장소를 골라 주세요.";
}

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [start, setStart] = useState<SelectedPoint | null>(
    defaultStart ? toPoint(defaultStart) : null,
  );
  const [end, setEnd] = useState<SelectedPoint | null>(defaultEnd ? toPoint(defaultEnd) : null);
  const [selectedId, setSelectedId] = useState<RouteId | null>("safe");
  const [pickerFor, setPickerFor] = useState<PlaceField | null>(null);
  const [pickingFor, setPickingFor] = useState<PlaceField | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    cctv: true,
    lamp: true,
    bell: true,
    store: true,
  });
  const [focusTarget, setFocusTarget] = useState<FocusTarget | null>(null);
  const [sosOpen, setSosOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [consentOpen, setConsentOpen] = useState(false);
  const [pendingLocationField, setPendingLocationField] = useState<PlaceField>("start");
  const [isLocating, setIsLocating] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [customMode, setCustomMode] = useState(false);
  const [customWaypoints, setCustomWaypoints] = useState<SelectedPoint[]>([]);
  const [mapWide, setMapWide] = useState(false);

  const recommendedRoutes = useMemo(() => {
    if (!start || !end || start.node === end.node) return [];
    return computeRoutes(network, facilities, places, start.node, end.node);
  }, [start, end]);

  const customRoute = useMemo(() => {
    if (customWaypoints.length < 2) return null;
    return computeCustomRoute(
      network,
      facilities,
      places,
      customWaypoints.map((point) => point.node),
    );
  }, [customWaypoints]);

  const routes = useMemo(
    () => (customRoute ? [customRoute, ...recommendedRoutes] : recommendedRoutes),
    [customRoute, recommendedRoutes],
  );

  useEffect(() => {
    if (routes.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!routes.some((route) => route.id === selectedId)) {
      setSelectedId(routes[0].id);
    }
  }, [routes, selectedId]);

  useEffect(() => {
    if (customRoute) setSelectedId("custom");
  }, [customRoute]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("bamgil-theme", theme);
    } catch {
      /* 저장할 수 없는 브라우저에서는 현재 테마만 사용한다. */
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#080d18" : "#f3f1e9");
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const showToast = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const swapPoints = useCallback(() => {
    setCustomMode(false);
    setCustomWaypoints([]);
    setStart(end);
    setEnd(start);
    setSheetOpen(false);
    showToast("출발지와 도착지를 바꿨어요.");
  }, [end, showToast, start]);

  const selectRoute = useCallback((id: RouteId) => setSelectedId(id), []);

  const openPicker = useCallback((field: PlaceField) => setPickerFor(field), []);
  const closePicker = useCallback(() => setPickerFor(null), []);

  const choosePlace = useCallback(
    (field: PlaceField, place: Place) => {
      const point = toPoint(place);
      setCustomMode(false);
      setCustomWaypoints([]);
      if (field === "start") {
        setStart(point);
        if (!end) {
          setPickerFor("end");
          showToast("이제 도착지를 골라 주세요.");
          return;
        }
      } else {
        setEnd(point);
        if (!start) {
          setPickerFor("start");
          showToast("이제 출발지를 골라 주세요.");
          return;
        }
      }
      setPickerFor(null);
      setSheetOpen(false);
      showToast(`${field === "start" ? "출발지" : "도착지"}를 ${place.name}(으)로 설정했어요.`);
    },
    [end, start, showToast],
  );

  const startMapPick = useCallback((field: PlaceField) => {
    setCustomMode(false);
    setCustomWaypoints([]);
    setPickerFor(null);
    setPickingFor(field);
    setSheetOpen(false);
  }, []);

  const cancelMapPick = useCallback(() => setPickingFor(null), []);

  const handleMapPick = useCallback(
    (lat: number, lon: number) => {
      if (!pickingFor) return;
      setCustomMode(false);
      setCustomWaypoints([]);
      const snapped = nearestNode(network.nodes, lat, lon);
      if (snapped.distance > 280) {
        showToast("보행로에서 조금 멀어요. 길 위쪽을 다시 눌러 주세요.");
        return;
      }
      const [nodeLat, nodeLon] = network.nodes[snapped.node];
      const point: SelectedPoint = {
        lat: nodeLat,
        lon: nodeLon,
        name: "지도에서 고른 곳",
        sub: pickingFor === "start" ? "직접 지정한 출발지" : "직접 지정한 도착지",
        node: snapped.node,
        kind: "custom",
      };
      if (pickingFor === "start") {
        setStart(point);
        if (!end) {
          setPickingFor(null);
          setPickerFor("end");
          showToast("출발지를 지도에서 골랐어요. 도착지도 골라 주세요.");
          return;
        }
      } else {
        setEnd(point);
        if (!start) {
          setPickingFor(null);
          setPickerFor("start");
          showToast("도착지를 지도에서 골랐어요. 출발지도 골라 주세요.");
          return;
        }
      }
      setPickingFor(null);
      setSheetOpen(false);
      showToast(`${pickingFor === "start" ? "출발지" : "도착지"}를 지도에서 설정했어요.`);
    },
    [end, pickingFor, showToast, start],
  );

  const startCustomRoute = useCallback(() => {
    setCustomMode(true);
    setCustomWaypoints([]);
    setStart(null);
    setEnd(null);
    setSelectedId(null);
    setPickingFor(null);
    setPickerFor(null);
    setSheetOpen(false);
    showToast("지도에서 출발지를 눌러 주세요.");
  }, [showToast]);

  const addCustomWaypoint = useCallback(
    (lat: number, lon: number) => {
      if (!customMode) return;
      const snapped = nearestNode(network.nodes, lat, lon);
      if (snapped.distance > 280) {
        showToast("보행로에서 조금 멀어요. 길 위쪽을 다시 눌러 주세요.");
        return;
      }
      const [nodeLat, nodeLon] = network.nodes[snapped.node];
      const point: SelectedPoint = {
        lat: nodeLat,
        lon: nodeLon,
        name:
          customWaypoints.length === 0
            ? "지도 출발지"
            : customWaypoints.length === 1
              ? "지도 도착지"
              : `경유지 ${customWaypoints.length - 1}`,
        sub: "지도에서 직접 지정한 지점",
        node: snapped.node,
        kind: "custom",
      };
      const next =
        customWaypoints.length === 0
          ? [point]
          : customWaypoints.length === 1
            ? [customWaypoints[0], point]
            : [...customWaypoints.slice(0, -1), point, customWaypoints[customWaypoints.length - 1]];
      setCustomWaypoints(next);
      setStart(next[0]);
      setEnd(next.length > 1 ? next[next.length - 1] : null);
      setSheetOpen(false);
      if (next.length === 1) {
        showToast("출발지를 찍었어요. 이제 도착지를 눌러 주세요.");
      } else if (next.length === 2) {
        showToast("도착지를 찍었어요. 경유지를 더 누르면 경로가 바뀌어요.");
      } else {
        showToast(`경유지 ${next.length - 2}를 추가했어요.`);
      }
    },
    [customMode, customWaypoints, showToast],
  );

  const undoCustomWaypoint = useCallback(() => {
    const next =
      customWaypoints.length <= 2
        ? []
        : [...customWaypoints.slice(0, -2), customWaypoints[customWaypoints.length - 1]];
    setCustomWaypoints(next);
    setStart(next[0] ?? null);
    setEnd(next.length > 1 ? next[next.length - 1] : null);
    showToast(next.length > 0 ? "마지막 지점을 되돌렸어요." : "찍은 지점을 모두 지웠어요.");
  }, [customWaypoints, showToast]);

  const finishCustomRoute = useCallback(() => {
    setCustomMode(false);
    if (customWaypoints.length < 2) {
      showToast("출발지와 도착지를 먼저 찍어 주세요.");
      return;
    }
    showToast("내 경로를 완성했어요. 지도에서 초록색 선을 확인하세요.");
  }, [customWaypoints.length, showToast]);

  const exitCustomRoute = useCallback(() => {
    setCustomMode(false);
    setCustomWaypoints([]);
    setSelectedId(null);
    showToast("추천 경로로 돌아왔어요.");
  }, [showToast]);

  const toggleMapWide = useCallback(() => setMapWide((current) => !current), []);

  const toggleFilter = useCallback((type: keyof FilterState) => {
    setFilters((current) => ({ ...current, [type]: !current[type] }));
  }, []);

  const focusOnSegment = useCallback((segment: ImprovementSegment) => {
    setFocusTarget((current) => ({ segment, nonce: (current?.nonce ?? 0) + 1 }));
  }, []);

  const requestLocation = useCallback((field: PlaceField) => {
    setCustomMode(false);
    setCustomWaypoints([]);
    setPickerFor(null);
    setPendingLocationField(field);
    setConsentOpen(true);
  }, []);

  const cancelConsent = useCallback(() => setConsentOpen(false), []);

  const confirmLocation = useCallback(() => {
    setConsentOpen(false);
    if (!("geolocation" in navigator)) {
      showToast("이 브라우저에서는 위치 기능을 사용할 수 없어요.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        setUserLocation({ lat, lon });
        const snapped = nearestNode(network.nodes, lat, lon);
        if (snapped.distance > 450) {
          setIsLocating(false);
          showToast("현재 위치가 서비스 지역(야탑동) 밖이에요. 예시 장소에서 골라 주세요.");
          return;
        }
        const [nodeLat, nodeLon] = network.nodes[snapped.node];
        const point: SelectedPoint = {
          lat: nodeLat,
          lon: nodeLon,
          name: "현재 위치",
          sub: "동의 후 한 번만 사용 · 저장하지 않음",
          node: snapped.node,
          kind: "current",
        };
        if (pendingLocationField === "start") {
          setStart(point);
          if (!end) {
            setPickerFor("end");
          }
        } else {
          setEnd(point);
          if (!start) {
            setPickerFor("start");
          }
        }
        setIsLocating(false);
        setSheetOpen(false);
        showToast("현재 위치를 설정했어요. 이 정보는 서버에 저장되지 않아요.");
      },
      (error) => {
        setIsLocating(false);
        showToast(geoErrorMessage(error.code));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }, [end, pendingLocationField, showToast, start]);

  const selectedRoute = routes.find((route) => route.id === selectedId) ?? null;

  const value: PlannerContextValue = {
    theme,
    toggleTheme,
    start,
    end,
    swapPoints,
    routes,
    selectedRoute,
    selectedId,
    selectRoute,
    pickerFor,
    openPicker,
    closePicker,
    choosePlace,
    pickingFor,
    startMapPick,
    cancelMapPick,
    handleMapPick,
    sheetOpen,
    setSheetOpen,
    filters,
    toggleFilter,
    focusTarget,
    focusOnSegment,
    sosOpen,
    setSosOpen,
    toast,
    showToast,
    dismissToast,
    consentOpen,
    requestLocation,
    confirmLocation,
    cancelConsent,
    isLocating,
    userLocation,
    customMode,
    customWaypoints,
    customRoute,
    startCustomRoute,
    addCustomWaypoint,
    undoCustomWaypoint,
    finishCustomRoute,
    exitCustomRoute,
    mapWide,
    toggleMapWide,
  };

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner(): PlannerContextValue {
  const context = useContext(PlannerContext);
  if (!context) throw new Error("usePlanner must be used within PlannerProvider");
  return context;
}

export { meta };
