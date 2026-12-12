import type { FacilityType, RouteId } from "./types";

export const FACILITY_META: Record<
  FacilityType,
  {
    label: string;
    short: string;
    color: string;
    weight: number;
    description: string;
    path: string;
  }
> = {
  cctv: {
    label: "CCTV",
    short: "CCTV",
    color: "#78a9ff",
    weight: 12,
    description: "범죄 예방과 기록이 남는 시설",
    path: "M3 8.5h11.5v7H3zM14.5 11l5.5-2.8v7.6L14.5 13M6.5 12.2h.01",
  },
  lamp: {
    label: "가로등",
    short: "가로등",
    color: "#ffc861",
    weight: 10,
    description: "길을 밝히고 보행자를 드러내는 빛",
    path: "M12 3v3.2M9 6.2h6M7.5 6.5 5.8 13h12.4L16.5 6.5M12 13v7M9 20h6",
  },
  bell: {
    label: "안전비상벨",
    short: "비상벨",
    color: "#ff8a9a",
    weight: 13,
    description: "위급할 때 바로 도움을 요청하는 시설",
    path: "M12 3.2a5.6 5.6 0 0 0-5.6 5.6v3.8L4.5 16h15l-1.9-3.4V8.8A5.6 5.6 0 0 0 12 3.2ZM9.8 19a2.2 2.2 0 0 0 4.4 0",
  },
  store: {
    label: "편의점",
    short: "편의점",
    color: "#66e3b4",
    weight: 8,
    description: "밤에도 불이 켜진 대기 공간",
    path: "M4.2 9 5.3 4h13.4l1.1 5M4.2 9a2 2 0 0 0 4 0 2 2 0 0 0 3.8 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0M5.2 11v9h13.6v-9M9.2 20v-5.2h5.6V20",
  },
};

export const FACILITY_TYPES: FacilityType[] = ["cctv", "lamp", "bell", "store"];

export const ROUTE_META: Record<
  RouteId,
  { label: string; color: string; tagline: string }
> = {
  safe: {
    label: "최안전",
    color: "#c9f26d",
    tagline: "안전 시설이 가장 많은 길",
  },
  balanced: {
    label: "균형",
    color: "#78a9ff",
    tagline: "밝기와 거리를 함께 고려한 길",
  },
  short: {
    label: "최단",
    color: "#b9c2d0",
    tagline: "가장 짧은 길",
  },
  custom: {
    label: "내 경로",
    color: "#66e3b4",
    tagline: "내가 고른 길의 안전을 확인했어요",
  },
};

export const SCORE_WEIGHTS = {
  base: 30,
  cctv: 12,
  lamp: 10,
  bell: 13,
  store: 8,
};

export const IMPROVEMENT_THRESHOLD = 46;
export const WALK_SPEED_M_PER_MIN = 67;
