import { ArrowRight, CheckCircle2, Clock3, MapPin, Truck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { EmptyState, ErrorNotice, PageHeading, PageLoader, StatusPill } from "../../components/ui";
import useTasks from "../../hooks/useTasks";
import { formatDate } from "../../services/format";

function TaskMetric({ label, value, note, icon: Icon }) {
  return (
    <article className="metric-card">
      <div className="metric-icon metric-icon-sage"><Icon size={18} /></div>
      <span className="metric-label">{label}</span>
      <strong className="metric-value">{value}</strong>
      <span className="metric-note">{note}</span>
    </article>
  );
}

export default function CollectorOverview() {
  const { tasks, loading, error, retry } = useTasks();
  const navigate = useNavigate();
  const pending = tasks.filter((task) => task.status === "pending").length;
  const inProgress = tasks.filter((task) => task.status === "in_progress").length;
  const completed = tasks.filter((task) => task.status === "completed").length;
  const recent = tasks.slice(0, 4);

  return (
    <>
      <PageHeading
        eyebrow="COLLECTION TEAM"
        title="Your collection overview"
        description="Your assigned work, scheduled pickups, and completion progress."
        action={<Link className="button button-dark" to="/collector/tasks">View all tasks <ArrowRight size={15} /></Link>}
      />
      {error ? <ErrorNotice message={error} onRetry={retry} /> : loading ? <PageLoader label="Loading your assigned tasks…" /> : (
        <>
          <section className="metrics-grid" aria-label="Assigned collection task statistics">
            <TaskMetric label="Assigned tasks" value={tasks.length} note="Work assigned to you" icon={Truck} />
            <TaskMetric label="To begin" value={pending} note="Pending tasks" icon={Clock3} />
            <TaskMetric label="In progress" value={inProgress} note="Currently underway" icon={MapPin} />
            <TaskMetric label="Completed" value={completed} note="Finished collections" icon={CheckCircle2} />
          </section>
          <section className="dashboard-panel recent-panel">
            <div className="panel-heading">
              <div><span className="eyebrow"><span /> YOUR ASSIGNMENTS</span><h2>Recent tasks</h2></div>
              <Link className="inline-link" to="/collector/tasks">All tasks <ArrowRight size={14} /></Link>
            </div>
            {recent.length ? (
              <div className="task-list">
                {recent.map((task) => (
                  <button className="task-row" type="button" key={task.id} onClick={() => navigate(`/collector/tasks/${task.id}`)}>
                    <span className="task-row-icon"><Truck size={17} /></span>
                    <span className="task-row-main"><strong>{task.report_description || "Waste collection"}</strong><small>Report #{String(task.report_id).padStart(4, "0")} · {task.scheduled_at ? `Scheduled ${formatDate(task.scheduled_at)}` : "No schedule set"}</small></span>
                    <StatusPill status={task.status} />
                    <ArrowRight size={15} className="task-row-arrow" />
                  </button>
                ))}
              </div>
            ) : (
              <EmptyState title="No collection tasks assigned yet." description="Tasks assigned to your collector account will appear here." />
            )}
          </section>
        </>
      )}
    </>
  );
}
