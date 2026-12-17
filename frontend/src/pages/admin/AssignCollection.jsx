import { ArrowRight, CalendarClock, Info, MapPinned, Truck } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { EmptyState, ErrorNotice, PageHeading, PageLoader } from "../../components/ui";
import api, { getApiError } from "../../services/api";

export default function AssignCollection() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [collectors, setCollectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({ report_id: "", collector_id: "", scheduled_at: "", notes: "" });

  const loadAssignmentData = useCallback(async () => {
    try {
      const [reportsResponse, tasksResponse, collectorsResponse] = await Promise.all([
        api.get("/api/reports"),
        api.get("/api/tasks"),
        api.get("/api/collectors"),
      ]);
      setReports(reportsResponse.data.data);
      setTasks(tasksResponse.data.data);
      setCollectors(collectorsResponse.data.data);
      setError("");
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { loadAssignmentData(); }, [loadAssignmentData]);

  const availableReports = useMemo(() => {
    const alreadyAssigned = new Set(tasks.map((task) => task.report_id));
    return reports.filter((report) => !alreadyAssigned.has(report.id) && !["collected", "closed"].includes(report.status));
  }, [reports, tasks]);
  const selectedReport = availableReports.find((report) => report.id === Number(form.report_id));
  const eligibleCollectors = selectedReport
    ? collectors.filter((collector) => collector.zones.some((zone) => zone.id === selectedReport.zone_id))
    : [];

  async function submitAssignment(event) {
    event.preventDefault();
    setFormError("");
    if (!form.report_id) return setFormError("Select an unassigned report.");
    if (!form.collector_id || !eligibleCollectors.some((collector) => collector.id === Number(form.collector_id))) {
      return setFormError("Select a collector assigned to the report's zone.");
    }
    const payload = {
      report_id: Number(form.report_id),
      collector_id: Number(form.collector_id),
      scheduled_at: form.scheduled_at ? new Date(form.scheduled_at).toISOString() : null,
      notes: form.notes.trim() || null,
    };

    setSaving(true);
    try {
      const { data } = await api.post("/api/tasks", payload);
      toast.success("Collection task assigned.");
      navigate(`/admin/reports/${data.data.report_id}`);
    } catch (requestError) {
      setFormError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader label="Loading unassigned reports…" />;
  if (error) {
    return (
      <>
        <PageHeading eyebrow="COLLECTION COORDINATION" title="Assign a collection task" description="Connect an unassigned report to an existing collector account." />
        <ErrorNotice message={error} onRetry={() => { setLoading(true); loadAssignmentData(); }} />
      </>
    );
  }

  return (
    <>
      <PageHeading eyebrow="COLLECTION COORDINATION" title="Assign a collection task" description="Connect an unassigned report to an existing collector account." />
      {availableReports.length ? (
        <div className="assignment-layout">
          <form className="dashboard-panel assignment-form" onSubmit={submitAssignment}>
            <div className="form-section-title"><span className="form-section-icon"><Truck size={16} /></span><div><h2>Task details</h2><p>Choose the report, collector, and collection schedule.</p></div></div>
            <div className="field-group">
              <label htmlFor="assign-report">Report to collect <span>*</span></label>
              <select
                id="assign-report"
                value={form.report_id}
                onChange={(event) => setForm({ ...form, report_id: event.target.value, collector_id: "" })}
                required
              >
                <option value="">Select an unassigned report</option>
                {availableReports.map((report) => <option value={report.id} key={report.id}>#{String(report.id).padStart(4, "0")} · {report.category} · {report.zone_name} · {report.location}</option>)}
              </select>
            </div>
            <div className="field-group">
              <label htmlFor="assign-collector">Collector for report zone <span>*</span></label>
              <select
                id="assign-collector"
                value={form.collector_id}
                onChange={(event) => setForm({ ...form, collector_id: event.target.value })}
                disabled={!selectedReport || !eligibleCollectors.length}
                required
              >
                <option value="">
                  {selectedReport ? "Select an eligible collector" : "Choose a report first"}
                </option>
                {eligibleCollectors.map((collector) => (
                  <option value={collector.id} key={collector.id}>{collector.name} · {collector.email}</option>
                ))}
              </select>
              {selectedReport && !eligibleCollectors.length ? (
                <span className="field-hint field-hint-warning">
                  No collectors cover {selectedReport.zone_name}. <Link to="/admin/collectors">Configure zone coverage</Link>.
                </span>
              ) : (
                <small className="field-hint">
                  {selectedReport
                    ? `Eligible collectors are assigned to ${selectedReport.zone_name}.`
                    : "Choose a report to see collectors who cover its reporting zone."}
                </small>
              )}
            </div>
            <div className="field-group">
              <label htmlFor="scheduled-at">Schedule <span>Optional</span></label>
              <div className="field-input-icon"><CalendarClock size={15} /><input id="scheduled-at" type="datetime-local" value={form.scheduled_at} onChange={(event) => setForm({ ...form, scheduled_at: event.target.value })} /></div>
            </div>
            <div className="field-group">
              <label htmlFor="task-notes">Collection notes <span>Optional</span></label>
              <textarea id="task-notes" rows={4} maxLength={1000} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Add context for the assigned collector." />
            </div>
            {formError && <div className="form-error" role="alert">{formError}</div>}
            <div className="assignment-actions"><Link className="button button-outline" to="/admin">Cancel</Link><button className="button button-dark" type="submit" disabled={saving}>{saving ? <><span className="spinner spinner-light" /> Assigning…</> : <>Assign task <ArrowRight size={15} /></>}</button></div>
          </form>
          <aside className="assignment-aside">
            <div className="assignment-aside-icon"><Info size={18} /></div>
            <h2>What happens next?</h2>
            <p>The API checks zone coverage, creates one task per report, and automatically moves the report status to <strong>assigned</strong>.</p>
            <div className="assignment-fact"><span>UNASSIGNED REPORTS</span><strong>{availableReports.length}</strong></div>
            <div className="assignment-fact"><span>EXISTING TASKS</span><strong>{tasks.length}</strong></div>
            {selectedReport && <div className="assignment-zone-fact"><MapPinned size={14} /><span>Report zone</span><strong>{selectedReport.zone_name}</strong></div>}
            <Link className="inline-link" to="/admin/collectors">Manage collector coverage <ArrowRight size={13} /></Link>
          </aside>
        </div>
      ) : (
        <section className="dashboard-panel">
          <EmptyState title="No unassigned reports to schedule." description="New reports will appear here after residents submit them. Reports already linked to a collection task are excluded." />
        </section>
      )}
    </>
  );
}
