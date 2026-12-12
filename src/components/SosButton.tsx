import { usePlanner } from "../state/PlannerContext";
import { Icon } from "./Icons";

export function SosButton() {
  const { setSosOpen } = usePlanner();
  return (
    <button
      type="button"
      className="sos-button"
      onClick={() => setSosOpen(true)}
      aria-label="긴급 상황 112 연결 열기"
    >
      <span className="sos-button__pulse" aria-hidden="true" />
      <span className="sos-button__icon">
        <Icon name="phone" size={20} strokeWidth={2.1} />
      </span>
      <span className="sos-button__text">
        <strong>112</strong>
        <small>긴급 연결</small>
      </span>
      <span className="sos-button__mobile-label">
        <strong>긴급 상황이에요</strong>
        <small>112 연결 · 위치 문자</small>
      </span>
      <span className="sos-button__chevron">
        <Icon name="chevron-right" size={17} />
      </span>
    </button>
  );
}
