import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { tasksApi } from "../api";
import ConfirmDialog from "../components/ConfirmDialog";
import Spinner from "../components/Spinner";
import { useToast } from "../context/toast-context";
import {
  errorMessage, formatDate, formatDateTime, isOverdue, PRIORITY_LABEL, priorityClass,
  STATUS_LABEL, STATUSES, statusClass,
} from "../lib/format";
import type { ReactNode } from "react";
import type { Status, Task } from "../types";

export default function TaskDetail() {
  const taskId = Number(useParams().id);
  const navigate = useNavigate();
  const toast = useToast();

  const [task, setTask] = useState<Task | null>(null);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    tasksApi
      .get(taskId)
      .then((t) => alive && setTask(t))
      .catch((e) => alive && setError(errorMessage(e))); // 403 / 404
    return () => {
      alive = false;
    };
  }, [taskId]);

  const changeStatus = async (status: Status) => {
    if (!task) return;
    try {
      setTask(await tasksApi.setStatus(task.id, status));
      toast.success("Төлөв шинэчлэгдлээ");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const remove = async () => {
    if (!task) return;
    setBusy(true);
    try {
      await tasksApi.remove(task.id);
      toast.success("Даалгавар устгагдлаа");
      navigate("/tasks", { replace: true });
    } catch (e) {
      toast.error(errorMessage(e));
      setConfirming(false);
      setBusy(false);
    }
  };

  if (error)
    return (
      <section className="page">
        <div className="alert-error mt-6">{error}</div>
        <Link to="/tasks">← Жагсаалт руу буцах</Link>
      </section>
    );
  if (!task) return <Spinner />;

  const rows: [string, ReactNode][] = [
    ["Хариуцагч", task.assignee?.name ?? "—"],
    ["Үүсгэсэн", task.creator.name],
    ["Дуусах хугацаа", <span style={isOverdue(task) ? { color: "#b91c1c", fontWeight: 600 } : undefined}>
      {formatDate(task.dueDate)}{isOverdue(task) ? " (хугацаа хэтэрсэн)" : ""}</span>],
    ["Үүсгэсэн огноо", formatDateTime(task.createdAt)],
    ["Сүүлд өөрчилсөн", formatDateTime(task.updatedAt)],
  ];

  return (
    <section className="page">
      <div className="page-head">
        <h1 style={{ fontSize: 26 }}>{task.title}</h1>
        <div className="flex gap-2">
          {task.canEdit && (
            <>
              <Link to={`/tasks/${task.id}/edit`} className="btn-outline" style={{ textDecoration: "none" }}>
                Засах
              </Link>
              <button className="btn-danger" onClick={() => setConfirming(true)}>Устгах</button>
            </>
          )}
        </div>
      </div>

      <div className="card" style={{ maxWidth: 720 }}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className={`badge ${statusClass(task.status)}`}>● {STATUS_LABEL[task.status]}</span>
          <span className={`pill ${priorityClass(task.priority)}`}>{PRIORITY_LABEL[task.priority]}</span>
          {task.canChangeStatus && (
            <select
              className="ml-auto rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
              value={task.status}
              onChange={(e) => changeStatus(e.target.value as Status)}
              aria-label="Төлөв өөрчлөх"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABEL[s]}</option>
              ))}
            </select>
          )}
        </div>

        <p className="mb-5 whitespace-pre-wrap text-gray-700">{task.description || "Тайлбар байхгүй"}</p>

        <dl className="grid grid-cols-[160px_1fr] gap-y-2 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-gray-500">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="mt-4"><Link to="/tasks">← Жагсаалт руу буцах</Link></p>

      <ConfirmDialog
        open={confirming}
        title="Даалгавар устгах"
        message={`"${task.title}" даалгаврыг устгах уу? Энэ үйлдлийг буцаах боломжгүй.`}
        busy={busy}
        onConfirm={remove}
        onCancel={() => setConfirming(false)}
      />
    </section>
  );
}
