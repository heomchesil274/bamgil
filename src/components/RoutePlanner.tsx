import { usePlanner } from "../state/PlannerContext";
import { Icon } from "./Icons";

function waypointLabel(index: number, total: number): string {
  if (index === 0) return "출발";
  if (index === total - 1) return "도착";
  return `경유 ${index}`;
}

export function RoutePlanner() {
  const {
    start,
    end,
    openPicker,
    swapPoints,
    customMode,
    customWaypoints,
    startCustomRoute,
    undoCustomWaypoint,
    finishCustomRoute,
    exitCustomRoute,
  } = usePlanner();

  return (
    <section className="planner" aria-label="경로 설정">
      <div className="planner__head">
        <h2>어디에서 어디로 갈까요?</h2>
        <span className="planner__hint">
          <Icon name="lock" size={12} /> 동의 시에만 위치 사용
        </span>
      </div>

      <div className="planner__fields">
        <span className="planner__rail" aria-hidden="true">
          <span className="planner__dot planner__dot--start" />
          <span className="planner__dashes" />
          <span className="planner__dot planner__dot--end" />
        </span>

        <div className="planner__field-stack">
          <button
            type="button"
            className={`place-field ${start ? "has-value" : ""}`}
            onClick={() => openPicker("start")}
            aria-label={start ? `출발지 ${start.name}, 변경하기` : "출발지 선택"}
          >
            <span className="place-field__label">출발</span>
            <span className="place-field__body">
              <strong>{start?.name ?? "출발지를 선택하세요"}</strong>
              <span>{start?.sub ?? "장소 목록 또는 지도에서 고르기"}</span>
            </span>
            <Icon name="chevron-right" size={17} className="place-field__chevron" />
          </button>

          <button
            type="button"
            className={`place-field ${end ? "has-value" : ""}`}
            onClick={() => openPicker("end")}
            aria-label={end ? `도착지 ${end.name}, 변경하기` : "도착지 선택"}
          >
            <span className="place-field__label">도착</span>
            <span className="place-field__body">
              <strong>{end?.name ?? "도착지를 선택하세요"}</strong>
              <span>{end?.sub ?? "장소 목록 또는 지도에서 고르기"}</span>
            </span>
            <Icon name="chevron-right" size={17} className="place-field__chevron" />
          </button>
        </div>

        <button
          type="button"
          className="swap-button"
          onClick={swapPoints}
          aria-label="출발지와 도착지 바꾸기"
          title="출발지와 도착지 바꾸기"
        >
          <Icon name="swap" size={17} />
        </button>
      </div>

      <div className={`manual-route ${customMode ? "is-live" : ""}`}>
        {customMode ? (
          <div className="manual-route__live">
            <span className="manual-route__live-dot" aria-hidden="true" />
            <div>
              <strong>지도에서 찍는 중</strong>
              <small>출발 → 도착 → 경유지 순서로 눌러요</small>
            </div>
            <button type="button" onClick={finishCustomRoute}>
              완료
            </button>
          </div>
        ) : (
          <button type="button" className="manual-route__toggle" onClick={startCustomRoute}>
            <span className="manual-route__icon">
              <Icon name="route" size={17} />
            </span>
            <span className="manual-route__copy">
              <strong>내 경로 직접 만들기</strong>
              <small>지도를 눌러 원하는 길로 경로를 만들어요</small>
            </span>
            <Icon name="chevron-right" size={16} />
          </button>
        )}

        {customWaypoints.length > 0 && (
          <div className="manual-route__panel">
            <div className="manual-route__points" aria-label="내 경로 지점">
              {customWaypoints.map((point, index) => (
                <span
                  key={`${point.node}-${index}`}
                  className={
                    index === 0
                      ? "is-start"
                      : index === customWaypoints.length - 1
                        ? "is-end"
                        : "is-via"
                  }
                >
                  {waypointLabel(index, customWaypoints.length)}
                </span>
              ))}
            </div>
            <div className="manual-route__actions">
              <button type="button" onClick={undoCustomWaypoint}>
                되돌리기
              </button>
              <button type="button" onClick={exitCustomRoute}>
                추천 경로로
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="planner__note">
        <Icon name="route" size={14} />
        지도 점선 안쪽(야탑동 일대)에서만 경로를 계산해요.
      </p>
    </section>
  );
}
