export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters / 10) * 10}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}분`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}시간` : `${h}시간 ${m}분`;
}

export function scoreBand(score: number): {
  label: string;
  tone: "high" | "good" | "mid" | "low";
} {
  if (score >= 80) return { label: "매우 밝은 편", tone: "high" };
  if (score >= 65) return { label: "밝은 편", tone: "good" };
  if (score >= 50) return { label: "보통", tone: "mid" };
  return { label: "시설 보강이 필요한 편", tone: "low" };
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
