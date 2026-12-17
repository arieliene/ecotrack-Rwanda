import { AlertCircle, ArrowRight, Leaf, Search } from "lucide-react";

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow"><span /> {eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  );
}

export function PageLoader({ label = "Loading your information…" }) {
  return <div className="page-loader"><span className="spinner" />{label}</div>;
}

export function ErrorNotice({ message, onRetry }) {
  return (
    <div className="error-notice" role="alert">
      <span className="notice-icon"><AlertCircle size={17} /></span>
      <div><strong>We couldn't load this yet.</strong><p>{message}</p></div>
      {onRetry && <button className="text-button" type="button" onClick={onRetry}>Try again <ArrowRight size={14} /></button>}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Leaf size={20} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

const statusNames = {
  reported: "Reported",
  verified: "Verified",
  assigned: "Assigned",
  collected: "Collected",
  closed: "Closed",
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function StatusPill({ status }) {
  return <span className={`status-pill status-${status}`}>{statusNames[status] || status}</span>;
}

export function SearchBox({ value, onChange, placeholder = "Search reports…" }) {
  return (
    <label className="search-box">
      <Search size={16} aria-hidden="true" />
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </label>
  );
}

