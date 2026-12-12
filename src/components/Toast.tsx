import { useEffect } from "react";
import { usePlanner } from "../state/PlannerContext";
import { Icon } from "./Icons";

export function Toast() {
  const { toast, dismissToast } = usePlanner();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(dismissToast, 3800);
    return () => window.clearTimeout(timer);
  }, [toast, dismissToast]);

  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite" key={toast.id}>
      <span className="toast__icon">
        <Icon name="check" size={15} strokeWidth={2.2} />
      </span>
      <span>{toast.message}</span>
      <button type="button" onClick={dismissToast} aria-label="알림 닫기">
        <Icon name="close" size={14} />
      </button>
    </div>
  );
}
