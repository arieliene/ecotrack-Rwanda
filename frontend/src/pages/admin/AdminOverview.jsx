import {
  ArrowRight, BarChart3, ClipboardList, MapPinned, ShieldCheck, Truck,
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorNotice, PageHeading, PageLoader } from "../../components/ui";
import ReportTable from "../../components/ReportTable";
import api, { getApiError } from "../../services/api";

const statusPalette = {
  reported: "#9da77c",
  verified: "#87a28a",
  assigned: "#557a60",
  collected: "#315e3d",
  closed: "#bdc9bc",
};

function AdminMetric({ label, value, note, icon: Icon, tone = "forest" }) {
  return (
    <article className="metric-card admin-metric">
      <div className={`metric-icon metric-icon-${tone}`}><Icon size={18} /></div>
      <span className="metric-label">{label}</span>
      <strong className="metric-value">{value}</strong>
      <span className="metric-note">{note}</span>
    </article>
  );
}

export default function AdminOverview() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    try {
      const [reportsResponse, tasksResponse, zonesResponse] = await Promise.all([
        api.get("/api/reports"),
        api.get("/api/tasks"),
        api.get("/api/zones"),
      ]);
      setReports(reportsResponse.data.data);
      setTasks(tasksResponse.data.data);
      setZones(zonesResponse.data.data);
      setError("");
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadOverview(); }, [loadOverview]);

  const reportCounts = useMemo(() => {
    const counts = Object.fromEntries(Object.keys(statusPalette).map((status) => [status, 0]));
    reports.forEach((report) => { counts[report.status] = (counts[report.status] || 0) + 1; });
    return counts;
  }, [reports]);
  const pending = reportCounts.reported + reportCounts.verified;
  const inProgressTasks = tasks.filter((task) => task.status === "in_progress").length;
  const completedTasks = tasks.filter((task) => task.status === "completed").length;
  const chartData = Object.entries(reportCounts).map(([status, count]) => ({
    status: status === "in_progress" ? "In progress" : status.charAt(0).toUpperCase() + status.slice(1),
    count,
    fill: statusPalette[status] || "#bdc9bc",
  }));
  const categoryData = useMemo(() => {
    const counts = {};
    reports.forEach((report) => { counts[report.category] = (counts[report.category] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }));
  }, [reports]);
  const pieColors = ["#315e3d", "#61836a", "#91a692", "#a9b69f", "#c5cec0"];

  if (loading) return <PageLoader label="Loading live operations data…" />;
  if (error) {
    return (
      <>
        <PageHeading eyebrow="LIVE OPERATIONS" title="Operations overview" description="A clear picture of reports, collection activity, and community zones." />
        <ErrorNotice message={error} onRetry={() => { setLoading(true); loadOverview(); }} />
      </>
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="LIVE OPERATIONS"
        title="Operations overview"
        description="A clear picture of reports, collection activity, and community zones."
        action={<Link className="button button-dark" to="/admin/assign"><Truck size={15} /> Assign collection</Link>}
      />
      <section className="metrics-grid admin-metrics" aria-label="Live platform statistics">
        <AdminMetric label="Total reports" value={reports.length} note="All reports in the API" icon={ClipboardList} />
        <AdminMetric label="Awaiting action" value={pending} note="Reported or verified" icon={BarChart3} tone="sage" />
        <AdminMetric label="In progress" value={inProgressTasks} note="Collection tasks underway" icon={Truck} tone="olive" />
        <AdminMetric label="Completed tasks" value={completedTasks} note="Marked completed by collectors" icon={ShieldCheck} tone="neutral" />
      </section>
      <div className="admin-overview-grid">
        <section className="dashboard-panel chart-panel">
          <div className="panel-heading"><div><span className="eyebrow"><span /> REPORT PIPELINE</span><h2>Reports by status</h2></div><span className="chart-total">{reports.length} total</span></div>
          {reports.length ? (
            <div className="chart-area">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 9, right: 12, bottom: 1, left: -20 }}>
                  <CartesianGrid vertical={false} stroke="#edf1ec" strokeDasharray="3 5" />
                  <XAxis dataKey="status" axisLine={false} tickLine={false} tick={{ fill: "#829087", fontSize: 9 }} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#9aa39b", fontSize: 8 }} />
                  <Tooltip cursor={{ fill: "#f5f8f4" }} contentStyle={{ border: "1px solid #e6ece5", borderRadius: 7, fontSize: 10, boxShadow: "0 8px 24px rgba(27,52,36,.08)" }} />
                  <Bar dataKey="count" name="Reports" radius={[5, 5, 0, 0]} maxBarSize={38}>
                    {chartData.map((item) => <Cell key={item.status} fill={item.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <div className="chart-empty">Report counts will appear when reports are submitted.</div>}
        </section>
        <section className="dashboard-panel category-panel">
          <div className="panel-heading"><div><span className="eyebrow"><span /> WASTE MIX</span><h2>Reported categories</h2></div></div>
          {categoryData.length ? (
            <div className="category-chart">
              <div className="category-pie">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius="63%" outerRadius="88%" paddingAngle={3} stroke="none">
                      {categoryData.map((item, index) => <Cell key={item.name} fill={pieColors[index % pieColors.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ border: "1px solid #e6ece5", borderRadius: 7, fontSize: 10 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="category-total"><strong>{reports.length}</strong><small>reports</small></div>
              </div>
              <div className="category-legend">
                {categoryData.map((item, index) => <div key={item.name}><i style={{ background: pieColors[index % pieColors.length] }} /><span>{item.name}</span><strong>{item.value}</strong></div>)}
              </div>
            </div>
          ) : <div className="chart-empty">No category data yet.</div>}
        </section>
        <section className="dashboard-panel zone-summary">
          <div className="panel-heading"><div><span className="eyebrow"><span /> COVERAGE</span><h2>Reporting zones</h2></div><Link className="inline-link" to="/admin/zones">Manage zones <ArrowRight size={14} /></Link></div>
          <div className="zone-summary-body">
            <div className="zone-summary-count"><span><MapPinned size={18} /></span><strong>{zones.length}</strong><small>reporting zones</small></div>
            {zones.length ? (
              <div className="zone-chip-list">{zones.slice(0, 5).map((zone) => <span className="zone-chip" key={zone.id}>{zone.name}<small>{zone.district}</small></span>)}</div>
            ) : <p className="muted-note">Create a reporting zone before residents can submit reports.</p>}
          </div>
        </section>
        <section className="dashboard-panel user-data-note">
          <div className="user-note-icon"><ShieldCheck size={17} /></div>
          <div>
            <strong>Resident totals aren’t available from this API.</strong>
            <p>Collector accounts and zone coverage are available in <Link to="/admin/collectors">Collector coverage</Link>; the API does not provide a resident directory.</p>
          </div>
        </section>
      </div>
      <section className="dashboard-panel recent-panel admin-recent">
        <div className="panel-heading"><div><span className="eyebrow"><span /> LATEST REPORTS</span><h2>Community reports</h2></div><Link className="inline-link" to="/admin/reports">Manage reports <ArrowRight size={14} /></Link></div>
        <ReportTable reports={reports.slice(0, 5)} showReporter onOpen={(report) => navigate(`/admin/reports/${report.id}`)} />
        {!reports.length && <div className="chart-empty">No reports have been submitted yet.</div>}
      </section>
    </>
  );
}
