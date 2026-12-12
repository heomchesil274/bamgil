import { scoreBand } from "../lib/format";

export function ScoreRing({ score, size = 128 }: { score: number; size?: number }) {
  const band = scoreBand(score);
  const stroke = 9;
  const radius = (size - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference * (1 - clamped / 100);
  return (
    <div
      className={`score-ring score-ring--${band.tone}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`안전 점수 ${Math.round(score)}점, ${band.label}`}
    >
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
        <circle
          className="score-ring__track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
        />
        <circle
          className="score-ring__value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="score-ring__center">
        <span className="score-ring__label">안전</span>
        <strong>{Math.round(score)}</strong>
        <span className="score-ring__max">/ 100</span>
      </div>
    </div>
  );
}
