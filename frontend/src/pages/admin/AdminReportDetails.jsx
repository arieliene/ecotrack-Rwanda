import { ArrowLeft, CalendarDays, MapPin, PencilLine, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ErrorNotice, PageHeading, PageLoader, StatusPill } from "../../components/ui";
import api, { getApiError } from "../../services/api";
import { formatCategory, formatDate } from "../../services/format";

const reportStatuses = ["reported", "verified", "assigned", "collected", "closed"];

export default function AdminReportDetails() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [nextStatus, setNextStatus] = useState("");

  const loadReport = useCallback(async () => {
    try {
      const { data } = await api.get(`/api/reports/${id}`);
      setReport(data.data);
      setNextStatus(data.data.status);
      setError("");
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, [id]);
  useEffect(() => { loadReport(); }, [loadReport]);

  async function saveStatus(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const { data } = await api.patch(`/api/reports/${id}/status`, { status: nextStatus });
      setReport(data.data);
      toast.success("Report status updated.");
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader label="Loading report record…" />;
  if (error && !report) return <><PageHeading eyebrow="REPORT REVIEW" title="Report unavailable" /><ErrorNotice message={error} onRetry={() => { setLoading(true); loadReport(); }} /><Link className="inline-link back-link" to="/admin/reports"><ArrowLeft size={15} /> Back to reports</Link></>;
  if (!report) return null;

  return (
    <>
      <Link className="inline-link back-link" to="/admin/reports"><ArrowLeft size={15} /> All reports</Link>
      <PageHeading eyebrow={`REPORT #${String(report.id).padStart(4, "0")}`} title={`${formatCategory(report.category)} waste report`} description="Review the submission and keep its current status accurate." action={<StatusPill status={report.status} />} />
      {error && <div className="admin-inline-error"><ErrorNotice message={error} /></div>}
      <div className="report-detail-grid admin-report-detail">
        <section className="dashboard-panel detail-main">
          <div className="detail-description-head"><span className="report-category-dot" /><span><small>REPORTED ISSUE</small><strong>{report.description}</strong></span></div>
          <div className="detail-info-grid">
            <div><span><MapPin size={15} /> Location</span><strong>{report.location}</strong></div>
            <div><span><MapPin size={15} /> Reporting zone</span><strong>{report.zone_name || "Zone"}</strong></div>
            <div><span>Submitted by</span><strong>{report.reporter_name || "Resident"}</strong></div>
            <div><span><CalendarDays size={15} /> Submitted</span><strong>{formatDate(report.created_at)}</strong></div>
            <div><span><CalendarDays size={15} /> Last updated</span><strong>{formatDate(report.updated_at)}</strong></div>
            <div><span>Priority</span><strong className={`priority-text priority-${report.priority}`}>{report.priority}</strong></div>
          </div>
          <div className="admin-report-note"><PencilLine size={15} /><span>Use the status control to keep the report aligned with the team’s actual response.</span></div>
        </section>
        <aside className="dashboard-panel status-edit-panel">
          <span className="eyebrow"><span /> STATUS CONTROL</span>
          <h2>Report progress</h2>
          <p>Changes are saved to the backend immediately after confirmation.</p>
          <form onSubmit={saveStatus}>
            <label htmlFor="report-status">Current status</label>
            <select id="report-status" value={nextStatus} onChange={(event) => setNextStatus(event.target.value)}>
              {reportStatuses.map((status) => <option value={status} key={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>)}
            </select>
            <button type="submit" className="button button-dark" disabled={saving || nextStatus === report.status}>{saving ? <><span className="spinner spinner-light" /> Saving…</> : <><RefreshCw size={14} /> Update status</>}</button>
          </form>
          <div className="current-status-summary"><span>Current status</span><StatusPill status={report.status} /></div>
        </aside>
      </div>
    </>
  );
}
