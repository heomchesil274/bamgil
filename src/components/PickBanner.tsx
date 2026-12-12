import { usePlanner } from "../state/PlannerContext";
import { Icon } from "./Icons";

export function PickBanner() {
  const { pickingFor, cancelMapPick, customMode, customWaypoints, finishCustomRoute } =
    usePlanner();

  if (!pickingFor && !customMode) return null;

  if (customMode) {
    const label =
      customWaypoints.length === 0
        ? "출발지"
        : customWaypoints.length === 1
          ? "도착지"
          : "경유지";
    return (
      <div className="pick-banner pick-banner--custom" role="status">
        <span className="pick-banner__icon">
          <Icon name="route" size={18} />
        </span>
        <span>
          지도에서 <strong>{label}</strong>를 눌러 주세요.
          {customWaypoints.length >= 2 && <small> 경유지를 더 누르면 경로가 바뀌어요.</small>}
        </span>
        <button type="button" onClick={finishCustomRoute}>
          완료
        </button>
      </div>
    );
  }

  const label = pickingFor === "start" ? "출발지" : "도착지";
  return (
    <div className="pick-banner" role="status">
      <span className="pick-banner__icon">
        <Icon name="pin" size={18} />
      </span>
      <span>
        지도에서 <strong>{label}</strong>가 될 길을 눌러 주세요.
      </span>
      <button type="button" onClick={cancelMapPick}>
        취소
      </button>
    </div>
  );
}
