import { FACILITY_META, FACILITY_TYPES, ROUTE_META } from "../lib/constants";
import { formatDistance, formatMinutes, scoreBand } from "../lib/format";
import type { RouteOption } from "../lib/types";
import { usePlanner } from "../state/PlannerContext";
import { Icon } from "./Icons";
import { ImprovementList } from "./ImprovementList";
import { ScoreRing } from "./ScoreRing";

function RouteCard({
  route,
  selected,
  onSelect,
}: {
  route: RouteOption;
  selected: boolean;
  onSelect: () => void;
}) {
  const color = ROUTE_META[route.id].color;
  return (
    <button
      type="button"
      className={`route-card ${selected ? "is-selected" : ""}`}
      onClick={onSelect}
      aria-pressed={selected}
    >
      <span className="route-card__rail" style={{ background: color }} aria-hidden="true" />
      <span className="route-card__body">
        <span className="route-card__top">
          <span className="route-card__name">
            {route.recommended && <span className="route-badge">추천</span>}
            {route.id === "custom" && (
              <span className="route-badge route-badge--custom">직접 만든</span>
            )}
            <strong>{route.label}</strong>
            {route.sameAsShort && route.id !== "short" && (
              <span className="route-tag">최단과 동일</span>
            )}
          </span>
          <span className="route-card__time">
            {formatMinutes(route.minutes)}
            <small>{formatDistance(route.distance)}</small>
          </span>
        </span>

        <span className="route-card__meta">
          <span>안전 점수 {Math.round(route.score)}</span>
          <span className="route-card__dot">·</span>
          <span>
            {route.improvements.length > 0
              ? `보강 후보 ${route.improvements.length}곳`
              : "보강 구간 없음"}
          </span>
          <span className="route-card__stats">
            CCTV {route.stats.cctv} · 가로등 {route.stats.lamp}
          </span>
        </span>

        <span className="route-bar" aria-hidden="true">
          <span
            className="route-bar__fill"
            style={{ width: `${Math.max(4, Math.min(100, route.score))}%`, background: color }}
          />
        </span>

        <span className="route-card__foot">
          <span>{route.tagline}</span>
          <span className="route-card__more">
            자세히 <Icon name="chevron-right" size={14} />
          </span>
        </span>
      </span>
    </button>
  );
}

export function RouteResults() {
  const { routes, selectedRoute, selectedId, selectRoute, start, end, customRoute } =
    usePlanner();

  if (!start || !end) {
    return (
      <section className="results results--empty">
        <span className="results-empty__icon">
          <Icon name="route" size={22} />
        </span>
        <h2>두 지점을 골라 주세요</h2>
        <p>출발지와 도착지를 정하면 안전 점수가 높은 경로를 찾아드려요.</p>
      </section>
    );
  }

  if (start.node === end.node) {
    return (
      <section className="results results--empty">
        <span className="results-empty__icon">
          <Icon name="info" size={22} />
        </span>
        <h2>출발지와 도착지가 같아요</h2>
        <p>도착지를 조금 다른 곳으로 바꿔 주세요.</p>
      </section>
    );
  }

  if (routes.length === 0) {
    return (
      <section className="results results--empty">
        <span className="results-empty__icon">
          <Icon name="info" size={22} />
        </span>
        <h2>보행로를 찾지 못했어요</h2>
        <p>두 지점이 보행로로 연결되어 있지 않아요. 가까운 다른 지점을 골라 주세요.</p>
      </section>
    );
  }

  const band = selectedRoute ? scoreBand(selectedRoute.score) : null;

  return (
    <section className="results" aria-label="추천 경로">
      <div className="results__head">
        <div>
          <span className="section-eyebrow">SAFE ROUTES</span>
          <h2>{customRoute ? "내 경로와 추천" : "추천 경로"}</h2>
        </div>
        <span className="results__count">{routes.length}가지</span>
      </div>
      <p className="results__lede">
        주변 안전 시설 수로 계산한 점수예요. 범죄율이 아니라 <strong>시설 밀도</strong>로
        비교해요.{customRoute ? " 초록색 선은 직접 만든 경로예요." : ""}
      </p>

      <div className="route-list">
        {routes.map((route) => (
          <RouteCard
            key={route.id}
            route={route}
            selected={route.id === selectedId}
            onSelect={() => selectRoute(route.id)}
          />
        ))}
      </div>

      {selectedRoute && (
        <div className="route-detail">
          <div className="score-panel">
            <ScoreRing score={selectedRoute.score} />
            <div className="score-panel__copy">
              <span className="section-eyebrow">SELECTED · {selectedRoute.label}</span>
              <h3>{band?.label}</h3>
              <p>
                {formatMinutes(selectedRoute.minutes)} · {formatDistance(selectedRoute.distance)}{" "}
                · 시설 {Object.values(selectedRoute.stats).reduce((a, b) => a + b, 0)}곳
              </p>
              <span className="score-panel__formula">
                기본 30점 + CCTV 12 · 가로등 10 · 비상벨 13 · 편의점 8
              </span>
            </div>
          </div>

          <div className="stat-grid">
            {FACILITY_TYPES.map((type) => (
              <div className="stat-cell" key={type}>
                <span
                  className="stat-cell__icon"
                  style={{ color: FACILITY_META[type].color }}
                >
                  <Icon name={type} size={17} strokeWidth={2} />
                </span>
                <strong>{selectedRoute.stats[type]}</strong>
                <span>{FACILITY_META[type].short}</span>
              </div>
            ))}
          </div>

          <ImprovementList segments={selectedRoute.improvements} />

          <p className="route-detail__note">
            <Icon name="info" size={13} />
            점수는 시설 수를 센 참고 지표예요. 시설이 많은 길이 항상 더 안전하다고 단정하지
            않아요.
          </p>
        </div>
      )}
    </section>
  );
}
