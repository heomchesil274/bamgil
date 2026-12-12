import { usePlanner } from "../state/PlannerContext";
import { Icon } from "./Icons";
import { Modal } from "./Modal";

export function ConsentDialog() {
  const { consentOpen, cancelConsent, confirmLocation } = usePlanner();

  return (
    <Modal open={consentOpen} onClose={cancelConsent} className="consent-modal" label="위치 사용 동의">
      <div className="consent-hero">
        <span className="consent-hero__icon">
          <Icon name="shield" size={30} strokeWidth={1.6} />
        </span>
        <span className="modal__eyebrow">LOCATION, WITH CONSENT</span>
        <h2>현재 위치를 사용할까요?</h2>
        <p>
          출발지를 정할 때만 현재 위치를 <strong>한 번</strong> 확인해요. 확인한 위치는
          서버로 보내거나 저장하지 않아요.
        </p>
      </div>

      <dl className="consent-list">
        <div>
          <dt>사용 목적</dt>
          <dd>현재 위치에서 가장 가까운 보행로를 찾는 데만 사용해요.</dd>
        </div>
        <div>
          <dt>보관</dt>
          <dd>저장하지 않아요. 새로고침하거나 창을 닫으면 사라져요.</dd>
        </div>
        <div>
          <dt>전송</dt>
          <dd>
            외부로 전송하지 않아요. 다만 지도 타일을 불러올 때 접속 정보가 지도 제공사에
            전달될 수 있어요.
          </dd>
        </div>
      </dl>

      <div className="modal__actions">
        <button type="button" className="button button--primary button--wide" onClick={confirmLocation}>
          <Icon name="locate" size={18} />
          동의하고 위치 사용
        </button>
        <button type="button" className="button button--ghost button--wide" onClick={cancelConsent}>
          직접 입력할게요
        </button>
      </div>
      <p className="modal__footnote">동의는 이번 한 번만 적용돼요. 언제든 취소할 수 있어요.</p>
    </Modal>
  );
}
