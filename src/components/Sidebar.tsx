import { Link } from "react-router-dom";
import { formatDistance, formatMinutes } from "../lib/format";
import { usePlanner } from "../state/PlannerContext";
import { Brand } from "./Brand";
import { Icon } from "./Icons";
import { RoutePlanner } from "./RoutePlanner";
import { RouteResults } from "./RouteResults";
import { ThemeToggle } from "./ThemeToggle";

export function Sidebar() {
  const { start, end, selectedRoute, sheetOpen, setSheetOpen, customMode, customWaypoints } =
    usePlanner();
  const pickingStart = customMode && customWaypoints.length < 1;
  const pickingEnd = customMode && customWaypoints.length < 2;
  const setupLabel =
    customWaypoints.length < 1
      ? "지도를 눌러 출발지를 골라 주세요"
      : customWaypoints.length < 2
        ? "이제 지도에서 도착지를 골라 주세요"
        : "경유지를 더 누르거나 완료하세요";

  return (
    <aside className={`sidebar ${sheetOpen ? "is-open" : ""}`}>
      <header className="sidebar__header">
        <Brand />
        <div className="sidebar__actions">
          <ThemeToggle />
          <Link to="/guide" className="guide-link">
            <Icon name="info" size={16} />
            <span>안내</span>
          </Link>
        </div>
      </header>

      <div className="sheet-peek">
        <span className="sheet-handle" aria-hidden="true" />
        <div className="peek__head">
          <span className="peek__eyebrow">오늘 밤 귀가</span>
          <button type="button" className="peek__more" onClick={() => setSheetOpen(true)}>
            경로 자세히
            <Icon name="chevron-right" size={15} />
          </button>
        </div>
        <div className="peek__route">
          <span className="peek__dot peek__dot--start" />
          <span className="peek__name">
            {pickingStart ? "지도에서 선택" : (start?.name ?? "출발지")}
          </span>
          <Icon name="arrow-right" size={13} />
          <span className="peek__dot peek__dot--end" />
          <span className="peek__name">
            {pickingEnd ? "지도에서 선택" : (end?.name ?? "도착지")}
          </span>
        </div>
        {selectedRoute ? (
          <div className="peek__summary">
            <span className="peek__score">
              <strong>{Math.round(selectedRoute.score)}</strong>
              <small>안전 점수</small>
            </span>
            <span className="peek__divider" />
            <span className="peek__stat">
              <strong>{formatMinutes(selectedRoute.minutes)}</strong>
              <small>{formatDistance(selectedRoute.distance)}</small>
            </span>
            <span className="peek__badge">{selectedRoute.id === "custom" ? "내 경로" : "최안전 추천"}</span>
          </div>
        ) : (
          <button type="button" className="peek__setup" onClick={() => setSheetOpen(true)}>
            {customMode ? setupLabel : "출발지와 도착지를 골라 주세요"}
          </button>
        )}
      </div>

      <div className="sidebar__scroll">
        <div className="sheet-head">
          <span className="sheet-handle" aria-hidden="true" />
          <div>
            <span className="section-eyebrow">NIGHT WALK</span>
            <strong>경로 설정</strong>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={() => setSheetOpen(false)}
            aria-label="경로 패널 접기"
          >
            <Icon name="chevron-down" size={20} />
          </button>
        </div>

        <div className="sidebar__hero">
          <span className="hero-eyebrow">
            <span className="hero-eyebrow__dot" />
            야탑동 일대 · 예시 데이터
          </span>
          <h1>
            오늘 밤,
            <br />
            조금 더 <em>밝은 길</em>로.
          </h1>
          <p>
            야자와 학원이 끝난 뒤 혼자 걷는 길. 주변 안전 시설을 세어 가장 밝은 경로를
            찾아드려요.
          </p>
        </div>

        <RoutePlanner />
        <RouteResults />

        <div className="sidebar__note">
          <span className="sidebar__note-icon">
            <Icon name="shield" size={16} />
          </span>
          <p>
            이 지도는 범죄율이 아니라 <strong>안전 시설의 밀도</strong>를 보여줘요. 특정
            동네를 위험하다고 낙인찍지 않기 위한 선택이에요.
          </p>
          <Link to="/guide">
            왜 그렇게 만들었나요?
            <Icon name="chevron-right" size={14} />
          </Link>
        </div>

        <footer className="sidebar__footer">
          <span>도로망·지도 © OpenStreetMap contributors</span>
          <span>시설 위치는 교육·시연용 예시 데이터 · 점선 안쪽이 경로 지원 범위예요.</span>
        </footer>
      </div>
    </aside>
  );
}
