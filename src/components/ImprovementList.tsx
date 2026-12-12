import { FACILITY_META } from "../lib/constants";
import { formatDistance } from "../lib/format";
import type { ImprovementSegment } from "../lib/types";
import { usePlanner } from "../state/PlannerContext";
import { Icon } from "./Icons";

export function ImprovementList({ segments }: { segments: ImprovementSegment[] }) {
  const { focusOnSegment } = usePlanner();

  return (
    <section className="improvements" aria-label="시설 개선이 필요한 구간">
      <div className="improvements__head">
        <div>
          <h3>시설 개선이 필요한 구간</h3>
          <p>동네를 평가하는 대신, 시설이 적은 구간을 찾아 보강을 제안해요.</p>
        </div>
        <span className="improvements__count">{segments.length}곳</span>
      </div>

      {segments.length === 0 ? (
        <div className="improve-empty">
          <span className="improve-empty__icon">
            <Icon name="shield" size={20} />
          </span>
          <div>
            <strong>이 경로에는 보강이 필요한 구간이 없어요.</strong>
            <p>가로등과 CCTV, 비상벨이 고르게 분포한 편이에요.</p>
          </div>
        </div>
      ) : (
        <div className="improve-list">
          {segments.map((segment) => (
            <button
              type="button"
              className="improve-item"
              key={segment.id}
              onClick={() => focusOnSegment(segment)}
            >
              <span className="improve-item__icon">
                <Icon name="warning" size={16} />
              </span>
              <span className="improve-item__body">
                <span className="improve-item__top">
                  <strong>{segment.near}</strong>
                  <span>{formatDistance(segment.length)}</span>
                </span>
                <span className="improve-item__meta">
                  평균 {Math.round(segment.score)}점 ·{" "}
                  {segment.missing.map((type) => FACILITY_META[type].label).join(" · ")} 보강
                </span>
                <span className="improve-item__suggestion">{segment.suggestion}</span>
              </span>
              <Icon name="chevron-right" size={16} className="improve-item__chevron" />
            </button>
          ))}
        </div>
      )}
      <p className="improvements__note">
        <Icon name="info" size={13} />
        이 구간은 범죄가 많다는 뜻이 아니에요. 조명·CCTV·비상벨이 상대적으로 적다는
        관찰이에요.
      </p>
    </section>
  );
}
