import { CheckCircle2, Clock3, Filter, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { EmptyState, ErrorNotice, PageHeading, PageLoader, StatusPill } from "../../components/ui";
import useTasks from "../../hooks/useTasks";
import { formatDate } from "../../services/format";

const taskFilters = [
  ["all", "All tasks"],
  ["pending", "Pending"],
  ["in_progress", "In progress"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
];

export default function CollectorTasks() {
  const { tasks, loading, error, retry } = useTasks();
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();
  const visibleTasks = useMemo(
    () => filter === "all" ? tasks : tasks.filter((task) => task.status === filter),
    [filter, tasks],
  );

  return (
    <>
      <PageHeading
        eyebrow="ASSIGNED WORK"
        title="Your collection tasks"
        description="Only tasks assigned to your collector account are shown here."
      />
      {error ? <ErrorNotice message={error} onRetry={retry} /> : loading ? <PageLoader label="Loading collection tasks…" /> : (
        <section className="dashboard-panel">
          <div className="task-toolbar">
            <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
              {taskFilters.map(([value, label]) => (
                <button key={value} type="button" className={filter === value ? "filter-tab filter-tab-active" : "filter-tab"} onClick={() => setFilter(value)}>{label}</button>
              ))}
            </div>
            <span className="task-results"><Filter size={13} /> {visibleTasks.length} tasks</span>
          </div>
          {visibleTasks.length ? (
            <div className="task-list task-list-page">
              {visibleTasks.map((task) => (
                <article className="task-card" key={task.id}>
                  <span className="task-card-icon"><Truck size={18} /></span>
                  <div className="task-card-content">
                    <div className="task-card-title"><h2>{task.report_description || "Waste collection task"}</h2><StatusPill status={task.status} /></div>
                    <p>Report #{String(task.report_id).padStart(4, "0")}</p>
                    <div className="task-card-meta">
                      <span><Clock3 size={14} /> {task.scheduled_at ? `Scheduled ${formatDate(task.scheduled_at)}` : "Schedule not set"}</span>
                      {task.completed_at && <span><CheckCircle2 size={14} /> Completed {formatDate(task.completed_at)}</span>}
                    </div>
                  </div>
                  <button className="button button-outline task-open-button" type="button" onClick={() => navigate(`/collector/tasks/${task.id}`)}>Task details <span>→</span></button>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title={tasks.length ? "No tasks match this status." : "Your task list is clear."}
              description={tasks.length ? "Choose another status to see more assigned work." : "When an administrator assigns a collection task to you, it will appear here."}
            />
          )}
        </section>
      )}
    </>
  );
}
