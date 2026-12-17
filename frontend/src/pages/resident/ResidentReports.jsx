import { Filter, Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorNotice, PageHeading, PageLoader, SearchBox, EmptyState } from "../../components/ui";
import ReportTable from "../../components/ReportTable";
import api, { getApiError } from "../../services/api";

const filters = [
  ["all", "All reports"],
  ["reported", "Reported"],
  ["verified", "Verified"],
  ["assigned", "Assigned"],
  ["collected", "Collected"],
  ["closed", "Closed"],
];

export default function ResidentReports() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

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

  const visibleReports = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return reports.filter((report) => {
      const matchesStatus = status === "all" || report.status === status;
      const matchesText = !needle || [report.description, report.location, report.zone_name, report.category, String(report.id)]
        .some((value) => String(value || "").toLowerCase().includes(needle));
      return matchesStatus && matchesText;
    });
  }, [reports, query, status]);

  return (
    <>
      <PageHeading
        eyebrow="YOUR SUBMISSIONS"
        title="Your reports"
        description="Follow every update and revisit the issues you’ve shared."
        action={<Link className="button button-dark" to="/resident/reports/new"><Plus size={16} /> New report</Link>}
      />
      {error ? <ErrorNotice message={error} onRetry={retryReports} /> : loading ? <PageLoader label="Loading report history…" /> : (
        <section className="dashboard-panel">
          <div className="list-toolbar">
            <div className="filter-tabs" role="tablist" aria-label="Filter reports by status">
              {filters.map(([value, label]) => (
                <button key={value} type="button" className={status === value ? "filter-tab filter-tab-active" : "filter-tab"} onClick={() => setStatus(value)}>{label}</button>
              ))}
            </div>
            <div className="toolbar-search"><SearchBox value={query} onChange={setQuery} /><span><Filter size={14} /> {visibleReports.length} results</span></div>
          </div>
          {visibleReports.length ? (
            <ReportTable reports={visibleReports} onOpen={(report) => navigate(`/resident/reports/${report.id}`)} />
          ) : (
            <EmptyState
              title={reports.length ? "No reports match these filters." : "No reports yet"}
              description={reports.length ? "Try another status or search term." : "When you submit a waste report, it will appear here."}
              action={!reports.length && <Link className="button button-dark" to="/resident/reports/new">Submit a report</Link>}
            />
          )}
        </section>
      )}
    </>
  );
}
