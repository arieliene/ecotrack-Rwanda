import { ArrowUpRight, MapPin } from "lucide-react";
import { formatCategory, formatDate } from "../services/format";
import { StatusPill } from "./ui";

export default function ReportTable({ reports, onOpen, showReporter = false }) {
  if (!reports.length) return null;
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Report</th>
            {showReporter && <th>Submitted by</th>}
            <th>Zone</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Date submitted</th>
            <th aria-label="Open report" />
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id} onClick={() => onOpen?.(report)}>
              <td>
                <div className="table-report-title"><span className="report-category-dot" /> <span><strong>{formatCategory(report.category)} waste</strong><small>#{String(report.id).padStart(4, "0")} · {report.description}</small></span></div>
              </td>
              {showReporter && <td className="table-secondary">{report.reporter_name || "Resident"}</td>}
              <td><span className="table-zone"><MapPin size={13} />{report.zone_name || "Zone"}</span><small className="table-location">{report.location}</small></td>
              <td><span className={`priority-text priority-${report.priority}`}>{report.priority}</span></td>
              <td><StatusPill status={report.status} /></td>
              <td className="table-secondary">{formatDate(report.created_at)}</td>
              <td><button type="button" className="table-open" aria-label={`Open report ${report.id}`} onClick={(event) => { event.stopPropagation(); onOpen?.(report); }}><ArrowUpRight size={15} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
