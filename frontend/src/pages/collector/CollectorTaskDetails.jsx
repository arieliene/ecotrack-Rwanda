import { ArrowLeft, CalendarDays, CheckCircle2, MapPin, Navigation, Play, Save, Truck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ErrorNotice, PageHeading, PageLoader, StatusPill } from "../../components/ui";
import api, { getApiError } from "../../services/api";
import { formatDate } from "../../services/format";

export default function CollectorTaskDetails() {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState("");

  const loadDetails = useCallback(async () => {
    try {
      const { data } = await api.get("/api/tasks");
      const assignedTask = data.data.find((item) => String(item.id) === String(id));
      if (!assignedTask) {
        setError("This task is not in your assigned task list.");
        setTask(null);
        return;
      }
      const reportResponse = await api.get(`/api/reports/${assignedTask.report_id}`);
      setTask(assignedTask);
      setReport(reportResponse.data.data);
      setNotes(assignedTask.notes || "");
      setError("");
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { loadDetails(); }, [loadDetails]);

  async function updateTask(status) {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.patch(`/api/tasks/${id}/status`, { status, notes });
      setTask(data.data);
      if (status === "completed") {
        const reportResponse = await api.get(`/api/reports/${data.data.report_id}`);
        setReport(reportResponse.data.data);
      }
      toast.success(status === "completed" ? "Collection marked complete." : "Task status updated.");
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function saveNotes() {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.patch(`/api/tasks/${id}/status`, { status: task.status, notes });
      setTask(data.data);
      toast.success("Task notes saved.");
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <PageLoader label="Loading task details…" />;
  if (error && !task) return <><PageHeading eyebrow="TASK DETAILS" title="Task unavailable" /><ErrorNotice message={error} onRetry={() => { setLoading(true); setError(""); loadDetails(); }} /><Link className="inline-link back-link" to="/collector/tasks"><ArrowLeft size={15} /> Back to tasks</Link></>;
  if (!task || !report) return null;
  const taskIsReadOnly = ["completed", "cancelled"].includes(task.status);

  return (
    <>
      <Link className="inline-link back-link" to="/collector/tasks"><ArrowLeft size={15} /> All assigned tasks</Link>
      <PageHeading
        eyebrow={`COLLECTION TASK #${String(task.id).padStart(4, "0")}`}
        title="Collection details"
        description="Review the report location and update your assigned collection task."
        action={<StatusPill status={task.status} />}
      />
      {error && <div className="form-page-error"><ErrorNotice message={error} /></div>}
      <div className="task-detail-grid">
        <section className="dashboard-panel task-detail-main">
          <div className="task-detail-hero">
            <span className="task-detail-icon"><Truck size={22} /></span>
            <div><span className="eyebrow"><span /> REPORT #{String(report.id).padStart(4, "0")}</span><h2>{report.description}</h2></div>
          </div>
          <div className="task-location-card">
            <div className="location-map-mark"><MapPin size={22} /></div>
            <div><small>COLLECTION LOCATION</small><strong>{report.location}</strong><span>{report.zone_name || "Reporting zone"}</span></div>
            <Navigation size={17} className="location-trail" />
          </div>
          <div className="detail-info-grid task-info-grid">
            <div><span><Truck size={14} /> Category</span><strong>{report.category}</strong></div>
            <div><span><CalendarDays size={14} /> Scheduled</span><strong>{formatDate(task.scheduled_at)}</strong></div>
            <div><span><CalendarDays size={14} /> Reported</span><strong>{formatDate(report.created_at)}</strong></div>
            <div><span>Report status</span><strong><StatusPill status={report.status} /></strong></div>
          </div>
          <div className="task-update-form">
            <label htmlFor="task-notes">Collection notes <span>Optional</span></label>
            <textarea id="task-notes" rows={3} maxLength={1000} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add a short note about the collection…" disabled={taskIsReadOnly} />
            <div className="task-notes-footer"><small>{taskIsReadOnly ? "This task is read-only." : `${notes.length}/1000`}</small><button className="button button-outline" type="button" onClick={saveNotes} disabled={busy || taskIsReadOnly}><Save size={14} /> Save notes</button></div>
          </div>
        </section>
        <aside className="dashboard-panel task-progress-panel">
          <span className="eyebrow"><span /> TASK PROGRESS</span>
          <h2>Collection status</h2>
          <p>Keep this task current so the reporting team can follow the response.</p>
          <div className="task-progress-state"><span className={`task-progress-mark task-progress-${task.status}`}><StatusPill status={task.status} /></span></div>
          {task.status === "pending" && <button className="button button-dark task-action-button" type="button" onClick={() => updateTask("in_progress")} disabled={busy}>{busy ? <span className="spinner spinner-light" /> : <Play size={15} />} Start collection</button>}
          {task.status === "in_progress" && <button className="button button-dark task-action-button" type="button" onClick={() => updateTask("completed")} disabled={busy}>{busy ? <span className="spinner spinner-light" /> : <CheckCircle2 size={16} />} Mark as collected</button>}
          {task.status === "completed" && <div className="task-complete-message"><CheckCircle2 size={17} /><span><strong>Collection completed</strong><small>Report status updated by the API.</small></span></div>}
          {task.status === "cancelled" && <div className="task-cancel-message">This task has been cancelled.</div>}
          <Link className="detail-return-link" to="/collector/tasks"><ArrowLeft size={14} /> Return to task list</Link>
        </aside>
      </div>
    </>
  );
}
