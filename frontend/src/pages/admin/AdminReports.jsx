import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ErrorNotice, PageHeading, PageLoader, SearchBox } from "../../components/ui";
import ReportTable from "../../components/ReportTable";
import api, { getApiError } from "../../services/api";

const statuses = ["all", "reported", "verified", "assigned", "collected", "closed"];

export default function AdminReports() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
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

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return reports.filter((report) => {
      const matchesStatus = status === "all" || report.status === status;
      const matchesSearch = !needle || [report.description, report.location, report.zone_name, report.reporter_name, report.category, String(report.id)]
        .some((value) => String(value || "").toLowerCase().includes(needle));
      return matchesStatus && matchesSearch;
    });
  }, [reports, search, status]);

  if (loading) return <PageLoader label="Loading community reports…" />;
  if (error) {
    return (
      <>
        <PageHeading eyebrow="COMMUNITY REPORTS" title="Report management" description="Review submissions and monitor their status across reporting zones." />
        <ErrorNotice message={error} onRetry={() => { setLoading(true); loadReports(); }} />
      </>
    );
  }

  return (
    <>
      <PageHeading eyebrow="COMMUNITY REPORTS" title="Report management" description="Review submissions and monitor their status across reporting zones." />
      <section className="dashboard-panel admin-report-panel">
        <div className="admin-list-toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Filter reports by status">
            {statuses.map((value) => <button key={value} type="button" className={status === value ? "filter-tab filter-tab-active" : "filter-tab"} onClick={() => setStatus(value)}>{value === "all" ? "All reports" : value.charAt(0).toUpperCase() + value.slice(1)}</button>)}
          </div>
          <div className="admin-search-row"><SearchBox value={search} onChange={setSearch} placeholder="Search reports, zone, resident…" /><span>{filtered.length} of {reports.length} reports</span></div>
        </div>
        {filtered.length ? <ReportTable reports={filtered} showReporter onOpen={(report) => navigate(`/admin/reports/${report.id}`)} /> : <div className="chart-empty">{reports.length ? "No reports match your search." : "No reports have been submitted yet."}</div>}
      </section>
    </>
  );
}
