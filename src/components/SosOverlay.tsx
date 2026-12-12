import { useEffect, useRef, useState } from "react";
import { formatMinutes } from "../lib/format";
import { usePlanner } from "../state/PlannerContext";
import { Icon } from "./Icons";
import { Modal } from "./Modal";

const HOLD_MS = 1500;

export function SosOverlay() {
  const { sosOpen, setSosOpen, userLocation, start, selectedRoute, showToast } = usePlanner();
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);
  const startedRef = useRef(0);

  const stopHold = (reset = true) => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (reset) setProgress(0);
  };

  useEffect(() => {
    if (!sosOpen) stopHold();
    return () => stopHold();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sosOpen]);

  const startHold = () => {
    if (timerRef.current !== null) return;
    startedRef.current = performance.now();
    setProgress(0);
    timerRef.current = window.setInterval(() => {
      const value = Math.min(1, (performance.now() - startedRef.current) / HOLD_MS);
      setProgress(value);
      if (value >= 1) {
        stopHold(false);
        setProgress(1);
        window.location.href = "tel:112";
      }
    }, 50);
  };

  const locationText = userLocation
    ? `현재 위치는 위도 ${userLocation.lat.toFixed(5)}, 경도 ${userLocation.lon.toFixed(5)} 부근입니다.`
    : start
      ? `출발지로 설정한 ${start.name} 부근입니다. (위도 ${start.lat.toFixed(5)}, 경도 ${start.lon.toFixed(5)})`
      : "위치는 아직 확인하지 않았습니다.";

  const routeText = selectedRoute
    ? ` ${selectedRoute.label} 경로(약 ${formatMinutes(selectedRoute.minutes)})를 확인 중이었습니다.`
    : "";

  const sendSms = () => {
    const body = `[밤길] 긴급 상황입니다. ${locationText}${routeText} 도와주세요.`;
    window.location.href = `sms:?body=${encodeURIComponent(body)}`;
  };

  const copySituation = async () => {
    const text = `긴급 상황입니다. ${locationText}${routeText}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("위치와 상황을 복사했어요. 필요한 곳에 붙여넣어 주세요.");
    } catch {
      showToast("복사하지 못했어요. 위치를 직접 말씀해 주세요.");
    }
  };

  const percent = Math.round(progress * 100);

  return (
    <Modal
      open={sosOpen}
      onClose={() => {
        stopHold();
        setSosOpen(false);
      }}
      className="sos-modal"
      label="긴급 상황 112 연결"
    >
      <div className="sos-sheet">
        <div className="sos-sheet__head">
          <span className="sos-sheet__eyebrow">EMERGENCY · 112</span>
          <button
            type="button"
            className="icon-button"
            onClick={() => {
              stopHold();
              setSosOpen(false);
            }}
            aria-label="긴급 화면 닫기"
            autoFocus
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <h2>
          지금,
          <br />
          위급한가요?
        </h2>
        <p className="sos-sheet__lede">
          당신의 안전이 가장 중요해요. 아래 버튼은 실제 112로 연결됩니다. 주변 사람에게
          도움을 요청할 수 있다면 함께 해 주세요.
        </p>

        <button
          type="button"
          className={`sos-call ${progress > 0 ? "is-holding" : ""}`}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture?.(event.pointerId);
            startHold();
          }}
          onPointerUp={() => stopHold()}
          onPointerLeave={() => stopHold()}
          onPointerCancel={() => stopHold()}
          onContextMenu={(event) => event.preventDefault()}
          aria-label="1.5초 동안 눌러 112에 전화"
        >
          <span className="sos-call__fill" style={{ width: `${percent}%` }} aria-hidden="true" />
          <span className="sos-call__content">
            <span className="sos-call__icon">
              <Icon name="phone" size={26} strokeWidth={2} />
            </span>
            <span className="sos-call__text">
              <strong>112에 전화하기</strong>
              <small>
                {progress > 0
                  ? percent >= 100
                    ? "연결 중…"
                    : `계속 누르세요 · ${percent}%`
                  : "1.5초간 길게 누르면 연결돼요"}
              </small>
            </span>
            <span className="sos-call__number">112</span>
          </span>
        </button>

        <div className="sos-secondary">
          <button type="button" className="sos-secondary__button" onClick={sendSms}>
            <span className="sos-secondary__icon">
              <Icon name="message" size={19} />
            </span>
            <span>
              <strong>보호자·지인에게 문자</strong>
              <small>위치와 경로를 문자에 담아요</small>
            </span>
            <Icon name="chevron-right" size={16} />
          </button>
          <button type="button" className="sos-secondary__button" onClick={copySituation}>
            <span className="sos-secondary__icon">
              <Icon name="copy" size={19} />
            </span>
            <span>
              <strong>위치·상황 복사</strong>
              <small>가까운 사람에게 바로 보낼 수 있어요</small>
            </span>
            <Icon name="chevron-right" size={16} />
          </button>
        </div>

        <div className="sos-location">
          <Icon name="pin" size={15} />
          <p>{locationText}</p>
        </div>

        <button
          type="button"
          className="button button--ghost button--wide sos-close"
          onClick={() => {
            stopHold();
            setSosOpen(false);
          }}
        >
          괜찮아요, 돌아가기
        </button>

        <p className="sos-sheet__footnote">
          문자는 휴대폰 문자 앱에서 받는 사람을 선택해 보낼 수 있어요. 이 사이트는 신고를
          대신하지 않으며, 통신 상태에 따라 연결이 지연될 수 있어요.
        </p>
      </div>
    </Modal>
  );
}
