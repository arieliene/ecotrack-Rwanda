import { ArrowLeft, ArrowRight, CalendarDays, MapPin, Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import ConfirmDialog from "../../components/ConfirmDialog";
import { ErrorNotice, PageHeading, PageLoader, StatusPill } from "../../components/ui";
import api, { getApiError } from "../../services/api";
import { formatCategory, formatDate } from "../../services/format";

const reportStages = [
  ["reported", "Reported"],
  ["verified", "Verified"],
  ["assigned", "Assigned"],
  ["collected", "Collected"],
  ["closed", "Closed"],
];

export default function ResidentReportDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadReport = useCallback(async () => {
    try {
      const { data } = await api.get(`/api/reports/${id}`);
      setReport(data.data);
      setError("");
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { loadReport(); }, [loadReport]);
  function retryReport() {
    setLoading(true);
    loadReport();
  }

  async function deleteReport() {
    setDeleting(true);
    try {
      await api.delete(`/api/reports/${id}`);
      toast.success("The report has been deleted.");
      navigate("/resident/reports", { replace: true });
    } catch (requestError) {
      toast.error(getApiError(requestError));
      setDeleting(false);
      setConfirming(false);
    }
  }

  if (loading) return <PageLoader label="Loading report details…" />;
  if (error) return <><PageHeading eyebrow="REPORT DETAILS" title="Report unavailable" /><ErrorNotice message={error} onRetry={retryReport} /><Link className="inline-link back-link" to="/resident/reports"><ArrowLeft size={15} /> Back to reports</Link></>;
  if (!report) return null;

  const currentIndex = reportStages.findIndex(([status]) => status === report.status);
  const progressIndex = currentIndex < 0 ? 0 : currentIndex;

  return (
    <>
      <Link className="inline-link back-link" to="/resident/reports"><ArrowLeft size={15} /> All reports</Link>
      <PageHeading
        eyebrow={`REPORT #${String(report.id).padStart(4, "0")}`}
        title={`${formatCategory(report.category)} waste report`}
        description="Your report details and its current progress."
        action={<StatusPill status={report.status} />}
      />
      <div className="report-detail-grid">
        <section className="dashboard-panel detail-main">
          <div className="detail-description-head"><span className="report-category-dot" /><span><small>ISSUE DESCRIPTION</small><strong>{report.description}</strong></span></div>
          <div className="detail-info-grid">
            <div><span><MapPin size={15} /> Location</span><strong>{report.location}</strong></div>
            <div><span><MapPin size={15} /> Reporting zone</span><strong>{report.zone_name || "Zone"}</strong></div>
            <div><span><CalendarDays size={15} /> Submitted</span><strong>{formatDate(report.created_at)}</strong></div>
            <div><span><CalendarDays size={15} /> Last updated</span><strong>{formatDate(report.updated_at)}</strong></div>
            <div><span>Priority</span><strong className={`priority-text priority-${report.priority}`}>{report.priority}</strong></div>
          </div>
          <div className="report-progress">
            <div className="panel-heading"><div><span className="eyebrow"><span /> CURRENT PROGRESS</span><h2>Report journey</h2></div></div>
            <div className="progress-track">
              {reportStages.map(([status, label], index) => (
                <div key={status} className={`progress-step ${index < progressIndex ? "progress-step-done" : ""} ${index === progressIndex ? "progress-step-current" : ""}`}>
                  <span className="progress-node">{index < progressIndex ? <span>✓</span> : index + 1}</span><small>{label}</small>
                </div>
              ))}
            </div>
            <p className="progress-disclaimer">This shows the report’s current status. The API does not provide a previous-status event log.</p>
          </div>
        </section>
        <aside className="dashboard-panel detail-actions">
          <span className="eyebrow"><span /> REPORT ACTIONS</span>
          <h2>Keep details current.</h2>
          <p>You can update your submission if the location or description needs correcting.</p>
          <Link className="button button-dark" to={`/resident/reports/${report.id}/edit`}><Pencil size={15} /> Edit report</Link>
          <button className="button button-danger-outline" type="button" onClick={() => setConfirming(true)}><Trash2 size={15} /> Delete report</button>
          <Link className="detail-return-link" to="/resident"><ArrowRight size={14} /> Return to overview</Link>
        </aside>
      </div>
      {confirming && <ConfirmDialog title="Delete this report?" description="This will permanently remove the report and its linked collection task, if one exists. This action cannot be undone." confirmLabel="Delete report" destructive busy={deleting} onCancel={() => setConfirming(false)} onConfirm={deleteReport} />}
    </>
  );
}
