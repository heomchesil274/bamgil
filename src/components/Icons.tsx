import type { CSSProperties } from "react";

export type IconName =
  | "cctv"
  | "lamp"
  | "bell"
  | "store"
  | "phone"
  | "moon"
  | "sun"
  | "swap"
  | "locate"
  | "close"
  | "chevron-down"
  | "chevron-right"
  | "search"
  | "info"
  | "shield"
  | "copy"
  | "message"
  | "pin"
  | "school"
  | "home"
  | "station"
  | "library"
  | "park"
  | "academy"
  | "clock"
  | "route"
  | "warning"
  | "sparkle"
  | "check"
  | "plus"
  | "minus"
  | "arrow-left"
  | "arrow-right"
  | "lock";

const PATHS: Record<IconName, string[]> = {
  cctv: ["M3 8.5h11.5v7H3z", "M14.5 11l5.5-2.8v7.6L14.5 13", "M6.5 12.2h.01"],
  lamp: ["M12 3v3.2", "M9 6.2h6", "M7.5 6.5 5.8 13h12.4L16.5 6.5", "M12 13v7", "M9 20h6"],
  bell: [
    "M12 3.2a5.6 5.6 0 0 0-5.6 5.6v3.8L4.5 16h15l-1.9-3.4V8.8A5.6 5.6 0 0 0 12 3.2Z",
    "M9.8 19a2.2 2.2 0 0 0 4.4 0",
  ],
  store: [
    "M4.2 9 5.3 4h13.4l1.1 5",
    "M4.2 9a2 2 0 0 0 4 0 2 2 0 0 0 3.8 0 2 2 0 0 0 4 0 2 2 0 0 0 4 0",
    "M5.2 11v9h13.6v-9",
    "M9.2 20v-5.2h5.6V20",
  ],
  phone: [
    "M6.5 3.5h3l1.6 4-2.2 1.5a12.5 12.5 0 0 0 6.1 6.1l1.5-2.2 4 1.6v3a2 2 0 0 1-2 2A18.5 18.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z",
  ],
  moon: ["M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"],
  sun: [
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
    "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  ],
  swap: ["M7 4v13m0 0-3-3m3 3 3-3M17 20V7m0 0-3 3m3-3 3 3"],
  locate: [
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
    "M12 2v3M12 19v3M2 12h3M19 12h3",
  ],
  close: ["M6 6l12 12M18 6 6 18"],
  "chevron-down": ["m6 9 6 6 6-6"],
  "chevron-right": ["m9 6 6 6-6 6"],
  search: ["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z", "m20 20-3.6-3.6"],
  info: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "M12 11v5M12 8h.01"],
  shield: ["M12 3 5 6v5c0 4.4 3 8.4 7 10 4-1.6 7-5.6 7-10V6l-7-3Z", "m9 12 2 2 4-4"],
  copy: [
    "M9 9h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z",
    "M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h1",
  ],
  message: ["M21 12a8 8 0 0 1-8 8H7l-4 3v-7a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"],
  pin: ["M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12Z", "M12 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"],
  school: ["M3 10 12 4l9 6v10H3V10Z", "M9 20v-6h6v6"],
  home: ["M4 11 12 4l8 7v9h-6v-5H10v5H4v-9Z"],
  station: ["M6 4h12v12a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V4Z", "M6 10h12", "M9 15h.01M15 15h.01"],
  library: ["M4 5h5v15H4zM9 5h5v15H9z", "M14 5l4 15"],
  park: ["M12 3 5 14h14L12 3Z", "M12 14v7M8 21h8"],
  academy: ["M3 8 12 4l9 4-9 4-9-4Z", "M7 11v5c2 1.5 8 1.5 10 0v-5"],
  clock: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "M12 7v5l3 2"],
  route: ["M6 19a3 3 0 1 1 0-6h12a3 3 0 1 0 0-6H6", "M5 6h.01M19 17h.01"],
  warning: ["M12 3 2.8 20h18.4L12 3Z", "M12 9v5M12 17h.01"],
  sparkle: ["M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"],
  check: ["m5 13 4 4L19 7"],
  plus: ["M12 5v14M5 12h14"],
  minus: ["M5 12h14"],
  "arrow-left": ["M19 12H5m0 0 6-6m-6 6 6 6"],
  "arrow-right": ["M5 12h14m0 0-6-6m6 6-6 6"],
  lock: ["M6 10h12v10H6z", "M8 10V7a4 4 0 0 1 8 0v3", "M12 14v3"],
};

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
  strokeWidth?: number;
}

export function Icon({ name, size = 20, className, style, strokeWidth = 1.8 }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** Leaflet divIcon 안에서 쓸 수 있는 SVG 문자열. */
export function iconSvg(name: IconName, size = 16, strokeWidth = 2): string {
  const paths = PATHS[name]
    .map((d) => `<path d="${d}" />`)
    .join("");
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}
