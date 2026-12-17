import { Leaf } from "lucide-react";
import { Link } from "react-router-dom";

export default function Brand({ light = false, compact = false }) {
  return (
    <Link
      to="/"
      className={`brand-lockup ${light ? "brand-lockup-light" : ""} ${compact ? "brand-lockup-compact" : ""}`}
      aria-label="EcoTrack Rwanda home"
    >
      <span className="brand-mark"><Leaf size={19} strokeWidth={2.2} /></span>
      <span className="brand-wordmark">
        <strong>EcoTrack</strong>
        {!compact && <small>RWANDA</small>}
      </span>
    </Link>
  );
}
