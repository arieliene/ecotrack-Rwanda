import { ArrowRight, Clock3, Leaf, Plus, Recycle, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PageHeading, PageLoader, ErrorNotice, EmptyState } from "../../components/ui";
import ReportTable from "../../components/ReportTable";
import api, { getApiError } from "../../services/api";

function Metric({ label, value, note, icon: Icon, tone }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon metric-icon-${tone}`}><Icon size={18} /></div>
      <span className="metric-label">{label}</span>
      <strong className="metric-value">{value}</strong>
      <span className="metric-note">{note}</span>
    </article>
  );
}

export default function ResidentOverview() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    try {
      const { data } = await api.get("/api/reports");
      setReports(data.data);
      setError("");
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadReports(); }, [loadReports]);
  function retryReports() {
    setLoading(true);
    loadReports();
  }

  const counts = useMemo(() => ({
    total: reports.length,
    pending: reports.filter((report) => ["reported", "verified"].includes(report.status)).length,
    assigned: reports.filter((report) => report.status === "assigned").length,
    complete: reports.filter((report) => ["collected", "closed"].includes(report.status)).length,
  }), [reports]);

  return (
    <>
      <PageHeading
        eyebrow="YOUR IMPACT"
        title="Your community overview"
        description="A clear view of the reports you’ve shared and the action they’re moving."
        action={<Link className="button button-dark" to="/resident/reports/new"><Plus size={16} /> New report</Link>}
      />
      {error ? <ErrorNotice message={error} onRetry={retryReports} /> : loading ? <PageLoader label="Loading your reports…" /> : (
        <>
          <section className="metrics-grid" aria-label="Your report statistics">
            <Metric label="All reports" value={counts.total} note="Reports you’ve submitted" icon={Leaf} tone="forest" />
            <Metric label="Awaiting action" value={counts.pending} note="Reported or verified" icon={Clock3} tone="sage" />
            <Metric label="In collection" value={counts.assigned} note="Assigned to a collection team" icon={Recycle} tone="olive" />
            <Metric label="Completed" value={counts.complete} note="Collected or closed" icon={ShieldCheck} tone="neutral" />
          </section>
          <section className="dashboard-panel recent-panel">
            <div className="panel-heading">
              <div><span className="eyebrow"><span /> REPORT HISTORY</span><h2>Recent reports</h2></div>
              <Link className="inline-link" to="/resident/reports">View all <ArrowRight size={15} /></Link>
            </div>
            {reports.length ? (
              <ReportTable reports={reports.slice(0, 5)} onOpen={(report) => navigate(`/resident/reports/${report.id}`)} />
            ) : (
              <EmptyState
                title="Your first report can make a difference."
                description="Tell your community team what needs attention nearby. You’ll be able to follow its progress here."
                action={<Link className="button button-dark" to="/resident/reports/new">Create your first report <ArrowRight size={15} /></Link>}
              />
            )}
          </section>
        </>
      )}
    </>
  );
}
