import { Link } from "react-router-dom";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="brand" aria-label="밤길 홈으로">
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="34" height="34">
          <rect width="40" height="40" rx="11" fill="currentColor" opacity="0.08" />
          <rect
            x="0.75"
            y="0.75"
            width="38.5"
            height="38.5"
            rx="10.25"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          <path
            d="M25.2 9.6a8.3 8.3 0 1 0 4.7 15 7.3 7.3 0 1 1-4.7-15Z"
            fill="#c9f26d"
          />
          <circle cx="13.5" cy="29.5" r="1.5" fill="#c9f26d" />
          <circle cx="19" cy="28.3" r="1.5" fill="#c9f26d" />
          <circle cx="24.6" cy="29" r="1.5" fill="#c9f26d" />
          <circle cx="30" cy="26.5" r="2" fill="#ff8a7a" />
          <path
            d="M12 29c4-1.4 6 1.3 10-.8s4.6-.7 7.2-2.6"
            fill="none"
            stroke="#c9f26d"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeDasharray="0.5 4.5"
          />
        </svg>
      </span>
      {!compact && (
        <span className="brand__text">
          <strong>
            밤길<span className="brand__dot">.</span>
          </strong>
          <span className="brand__en">BAMGIL</span>
        </span>
      )}
    </Link>
  );
}
