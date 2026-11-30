import { Link } from "react-router";
import type { Task } from "../types";
import {
  formatDate, isOverdue, PRIORITY_LABEL, priorityClass, STATUS_LABEL, statusClass,
} from "../lib/format";

interface Props {
  tasks: Task[];
  onDelete?: (task: Task) => void;
}

export default function TaskTable({ tasks, onDelete }: Props) {
  if (tasks.length === 0) return <div className="card empty">Даалгавар олдсонгүй</div>;

  return (
    <table className="table">
      <thead>
        <tr>
          <th>Нэр</th>
          <th>Хариуцагч</th>
          <th>Хугацаа</th>
          <th>Төлөв</th>
          <th>Priority</th>
          <th>Үүсгэсэн</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {tasks.map((t) => (
          <tr key={t.id}>
            <td>
              <Link to={`/tasks/${t.id}`}>{t.title}</Link>
            </td>
            <td>{t.assignee?.name ?? "—"}</td>
            <td style={isOverdue(t) ? { color: "#b91c1c", fontWeight: 600 } : undefined}>
              {formatDate(t.dueDate)}
            </td>
            <td>
              <span className={`badge ${statusClass(t.status)}`}>● {STATUS_LABEL[t.status]}</span>
            </td>
            <td>
              <span className={`pill ${priorityClass(t.priority)}`}>{PRIORITY_LABEL[t.priority]}</span>
            </td>
            <td>{formatDate(t.createdAt)}</td>
            <td>
              <div className="actions">
                <Link to={`/tasks/${t.id}`}>Харах</Link>
                {t.canEdit && <Link to={`/tasks/${t.id}/edit`}>Засах</Link>}
                {t.canEdit && onDelete && (
                  <button className="link-btn danger" onClick={() => onDelete(t)}>
                    Устгах
                  </button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
