import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { tasksApi, usersApi } from "../api";
import Spinner from "../components/Spinner";
import { useToast } from "../context/toast-context";
import {
  errorMessage, PRIORITIES, PRIORITY_LABEL, STATUS_LABEL, STATUSES,
} from "../lib/format";
import type { Assignee, Priority, Status } from "../types";

export default function TaskForm() {
  const { id } = useParams();
  const editId = id ? Number(id) : null;
  const navigate = useNavigate();
  const toast = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [status, setStatus] = useState<Status>("TODO");
  const [dueDate, setDueDate] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [assignees, setAssignees] = useState<Assignee[]>([]);

  const [titleError, setTitleError] = useState("");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(editId !== null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    usersApi.assignees().then((u) => alive && setAssignees(u)).catch(() => undefined);

    if (editId !== null) {
      tasksApi
        .get(editId)
        .then((t) => {
          if (!alive) return;
          if (!t.canEdit) {
            toast.error("Зөвхөн үүсгэгч эсвэл ADMIN засна");
            navigate(`/tasks/${editId}`, { replace: true });
            return;
          }
          setTitle(t.title);
          setDescription(t.description ?? "");
          setPriority(t.priority);
          setStatus(t.status);
          setDueDate(t.dueDate ? t.dueDate.slice(0, 10) : "");
          setAssignedTo(t.assignedTo ? String(t.assignedTo) : "");
        })
        .catch((e) => {
          if (!alive) return;
          setServerError(errorMessage(e));
        })
        .finally(() => alive && setLoading(false));
    }
    return () => {
      alive = false;
    };
  }, [editId, navigate, toast]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setTitleError("Нэр заавал байна");
    if (title.length > 255) return setTitleError("Нэр 255 тэмдэгтээс хэтрэхгүй");
    setTitleError("");
    setServerError("");
    setBusy(true);

    try {
      if (editId === null) {
        const created = await tasksApi.create({
          title: title.trim(),
          description: description.trim() || undefined,
          priority,
          dueDate: dueDate || undefined,
          assignedTo: assignedTo ? Number(assignedTo) : undefined,
        });
        toast.success("Даалгавар үүслээ");
        navigate(`/tasks/${created.id}`);
      } else {
        await tasksApi.update(editId, {
          title: title.trim(),
          description: description.trim() || null,
          priority,
          status,
          dueDate: dueDate || null,
          assignedTo: assignedTo ? Number(assignedTo) : null,
        });
        toast.success("Өөрчлөлт хадгалагдлаа");
        navigate(`/tasks/${editId}`);
      }
    } catch (err) {
      setServerError(errorMessage(err));
      setBusy(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <section className="page">
      <div className="page-head">
        <h1>{editId === null ? "Шинэ даалгавар" : "Даалгавар засах"}</h1>
      </div>

      <form className="card" style={{ maxWidth: 640 }} onSubmit={onSubmit} noValidate>
        {serverError && <div className="alert-error">{serverError}</div>}

        <div className="field">
          <label htmlFor="title">Нэр *</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={255} />
          {titleError && <span className="err">{titleError}</span>}
        </div>

        <div className="field">
          <label htmlFor="description">Тайлбар</label>
          <textarea id="description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="priority">Priority</label>
            <select id="priority" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>
              ))}
            </select>
          </div>

          {editId !== null && (
            <div className="field">
              <label htmlFor="status">Төлөв</label>
              <select id="status" value={status} onChange={(e) => setStatus(e.target.value as Status)}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                ))}
              </select>
            </div>
          )}

          <div className="field">
            <label htmlFor="dueDate">Дуусах хугацаа</label>
            <input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>

          <div className="field">
            <label htmlFor="assignee">Хариуцагч</label>
            <select id="assignee" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
              <option value="">— Сонгоогүй —</option>
              {assignees.map((u) => (
                <option key={u.id} value={u.id}>{u.name} (#{u.id})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-2 flex gap-3">
          <button className="btn-primary" disabled={busy}>
            {busy ? "Хадгалж байна..." : "Хадгалах"}
          </button>
          <Link to={editId === null ? "/tasks" : `/tasks/${editId}`} className="btn-outline" style={{ textDecoration: "none" }}>
            Болих
          </Link>
        </div>
      </form>
    </section>
  );
}
