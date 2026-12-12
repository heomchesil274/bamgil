import { useEffect, useMemo, useState } from "react";
import { places } from "../lib/data";
import { usePlanner } from "../state/PlannerContext";
import type { IconName } from "./Icons";
import { Icon } from "./Icons";
import { Modal } from "./Modal";

const KIND_ICON: Record<string, IconName> = {
  station: "station",
  academy: "academy",
  school: "school",
  library: "library",
  park: "park",
  home: "home",
};

const KIND_LABEL: Record<string, string> = {
  station: "역",
  academy: "학원가",
  school: "학교",
  library: "도서관",
  park: "공원",
  home: "주거단지",
};

export function PlacePicker() {
  const { pickerFor, closePicker, choosePlace, requestLocation, startMapPick, isLocating } =
    usePlanner();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (pickerFor) setQuery("");
  }, [pickerFor]);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return places;
    return places.filter(
      (place) =>
        place.name.toLowerCase().includes(keyword) ||
        place.sub.toLowerCase().includes(keyword),
    );
  }, [query]);

  if (!pickerFor) return null;
  const label = pickerFor === "start" ? "출발지" : "도착지";

  return (
    <Modal open onClose={closePicker} className="place-modal" label={`${label} 선택`}>
      <div className="modal__head">
        <div>
          <span className="modal__eyebrow">ROUTE SETUP</span>
          <h2>{label}를 골라 주세요</h2>
        </div>
        <button type="button" className="icon-button" onClick={closePicker} aria-label="닫기">
          <Icon name="close" size={19} />
        </button>
      </div>

      <div className="place-modal__quick">
        <button
          type="button"
          className="quick-option"
          onClick={() => requestLocation(pickerFor)}
          disabled={isLocating}
        >
          <span className="quick-option__icon quick-option__icon--blue">
            <Icon name="locate" size={19} />
          </span>
          <span>
            <strong>{isLocating ? "현재 위치 확인 중…" : "현재 위치 사용"}</strong>
            <small>동의한 경우에만, 한 번만 확인해요</small>
          </span>
          <Icon name="chevron-right" size={17} />
        </button>
        <button type="button" className="quick-option" onClick={() => startMapPick(pickerFor)}>
          <span className="quick-option__icon quick-option__icon--lime">
            <Icon name="pin" size={19} />
          </span>
          <span>
            <strong>지도에서 직접 고르기</strong>
            <small>지도를 누르면 가장 가까운 보행로에 맞춰요</small>
          </span>
          <Icon name="chevron-right" size={17} />
        </button>
      </div>

      <label className="search-field">
        <Icon name="search" size={18} />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="장소 이름으로 찾기"
          aria-label="장소 검색"
          autoFocus
        />
      </label>

      <div className="place-list" role="list">
        <div className="place-list__head">
          <span>주요 장소</span>
          <span>{filtered.length}곳</span>
        </div>
        {filtered.map((place) => (
          <button
            key={place.id}
            type="button"
            className="place-item"
            role="listitem"
            onClick={() => choosePlace(pickerFor, place)}
          >
            <span className="place-item__icon">
              <Icon name={KIND_ICON[place.kind] ?? "pin"} size={19} />
            </span>
            <span className="place-item__body">
              <strong>{place.name}</strong>
              <small>
                {KIND_LABEL[place.kind] ?? "장소"} · {place.sub}
              </small>
            </span>
            <Icon name="chevron-right" size={17} className="place-item__chevron" />
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="place-list__empty">검색 결과가 없어요. 지도에서 직접 골라 주세요.</p>
        )}
      </div>

      <p className="modal__footnote">
        <Icon name="info" size={13} />
        표시된 장소와 시설은 야탑동 일대의 예시 데이터예요. 실제 위치와 다를 수 있어요.
      </p>
    </Modal>
  );
}
