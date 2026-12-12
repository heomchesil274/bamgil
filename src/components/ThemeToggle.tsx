import { usePlanner } from "../state/PlannerContext";
import { Icon } from "./Icons";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = usePlanner();
  const next = theme === "dark" ? "라이트" : "다크";
  return (
    <button
      type="button"
      className={`icon-button theme-toggle ${compact ? "is-compact" : ""}`}
      onClick={toggleTheme}
      aria-label={`${next} 모드로 전환`}
      title={`${next} 모드로 전환`}
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
      {!compact && <span>{theme === "dark" ? "낮 모드" : "밤 모드"}</span>}
    </button>
  );
}
