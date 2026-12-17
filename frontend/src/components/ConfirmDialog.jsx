import { AlertTriangle } from "lucide-react";
import { useEffect } from "react";

export default function ConfirmDialog({
  title,
  description,
  confirmLabel = "Confirm",
  busy = false,
  onCancel,
  onConfirm,
  destructive = false,
}) {
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape" && !busy) onCancel();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onCancel]);

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && !busy && onCancel()}>
      <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <span className={`confirm-icon ${destructive ? "confirm-icon-danger" : ""}`}><AlertTriangle size={20} /></span>
        <h2 id="confirm-title">{title}</h2>
        <p>{description}</p>
        <div className="dialog-actions">
          <button className="button button-outline" type="button" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className={`button ${destructive ? "button-danger" : "button-dark"}`} type="button" onClick={onConfirm} disabled={busy}>
            {busy ? <><span className="spinner spinner-light" /> Working…</> : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
