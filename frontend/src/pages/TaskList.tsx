import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { tasksApi, usersApi } from "../api";
import ConfirmDialog from "../components/ConfirmDialog";
import FilterDrawer, { type FilterValues } from "../components/FilterDrawer";
import Pagination from "../components/Pagination";
import Spinner from "../components/Spinner";
import TaskTable from "../components/TaskTable";
import { useToast } from "../context/toast-context";
import {
  DEFAULT_SORT, errorMessage, PRIORITY_LABEL, SORT_OPTIONS, STATUS_LABEL,
} from "../lib/format";
import type { Assignee, Paged, Task } from "../types";

const LIMIT = 10;

export default function TaskList() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();

  const search = params.get("search") ?? "";
  const status = params.get("status") ?? "";
  const priority = params.get("priority") ?? "";
  const assignedTo = params.get("assignedTo") ?? "";
  const sortBy = params.get("sortBy") ?? "createdAt";
  const order = (params.get("order") ?? "desc") as "asc" | "desc";
  const page = Number(params.get("page") ?? 1) || 1;

  const [searchInput, setSearchInput] = useState(search);
  const [data, setData] = useState<Paged<Task> | null>(null);
  const [assignees, setAssignees] = useState<Assignee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [toDelete, setToDelete] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  // Идэвхтэй шүүлтүүрүүд (товчны тоо болон chip-д)
  const sortValue = `${sortBy}:${order}`;
  const chips: { key: string; label: string; clear: Record<string, string> }[] = [];
  if (status) chips.push({ key: "status", label: `Төлөв: ${STATUS_LABEL[status as keyof typeof STATUS_LABEL] ?? status}`, clear: { status: "" } });
  if (priority) chips.push({ key: "priority", label: `Priority: ${PRIORITY_LABEL[priority as keyof typeof PRIORITY_LABEL] ?? priority}`, clear: { priority: "" } });
  if (assignedTo) chips.push({ key: "assignedTo", label: `Хариуцагч: ${assignees.find((u) => String(u.id) === assignedTo)?.name ?? `#${assignedTo}`}`, clear: { assignedTo: "" } });
  if (sortValue !== DEFAULT_SORT) chips.push({ key: "sort", label: `Эрэмбэ: ${SORT_OPTIONS.find((o) => o.value === sortValue)?.label ?? sortValue}`, clear: { sortBy: "", order: "" } });

  const applyFilters = (v: FilterValues) => {
    const [s, o] = v.sort.split(":");
    update({ status: v.status, priority: v.priority, assignedTo: v.assignedTo, sortBy: s, order: o });
    setFilterOpen(false);
  };

  const update = (changes: Record<string, string>, resetPage = true) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (resetPage) next.delete("page");
    setParams(next, { replace: true });
  };

  // Хайлт: 400ms debounce
  useEffect(() => {
    if (searchInput === search) return;
    const t = setTimeout(() => update({ search: searchInput.trim() }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    usersApi.assignees().then(setAssignees).catch(() => undefined);
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    tasksApi
      .list({
        search,
        status: status as Task["status"] | "",
        priority: priority as Task["priority"] | "",
        assignedTo,
        sortBy,
        order,
        page,
        limit: LIMIT,
      })
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(errorMessage(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [search, status, priority, assignedTo, sortBy, order, page, reload]);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await tasksApi.remove(toDelete.id);
      toast.success("Даалгавар устгагдлаа");
      setToDelete(null);
      setReload((n) => n + 1);
    } catch (e) {
      toast.error(errorMessage(e)); // 403 гэх мэт
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="page">
      <div className="page-head">
        <h1>Даалгаврууд</h1>
        <Link to="/tasks/new" className="btn-primary" style={{ textDecoration: "none" }}>
          + Шинэ даалгавар
        </Link>
      </div>

      <div className="filters" style={{ flexWrap: "wrap" }}>
        <input
          placeholder="Нэрээр хайх"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="button" className="btn-outline" onClick={() => setFilterOpen(true)}>
          ⚲ Шүүлтүүр{chips.length > 0 ? ` (${chips.length})` : ""}
        </button>
      </div>

      {chips.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <span key={c.key} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700">
              {c.label}
              <button type="button" aria-label="Устгах" className="ml-1 font-bold" onClick={() => update(c.clear)}>×</button>
            </span>
          ))}
          <button
            type="button"
            className="text-sm text-gray-500 underline"
            onClick={() => update({ status: "", priority: "", assignedTo: "", sortBy: "", order: "" })}
          >
            Бүгдийг цэвэрлэх
          </button>
        </div>
      )}

      {error && <div className="alert-error">{error}</div>}
      {loading && !data ? <Spinner /> : null}
      {data && (
        <div style={{ opacity: loading ? 0.6 : 1 }}>
          <TaskTable tasks={data.items} onDelete={setToDelete} />
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            onChange={(p) => update({ page: String(p) }, false)}
          />
        </div>
      )}

      <FilterDrawer
        open={filterOpen}
        values={{ status, priority, assignedTo, sort: sortValue }}
        assignees={assignees}
        onApply={applyFilters}
        onClose={() => setFilterOpen(false)}
      />

      <ConfirmDialog
        open={!!toDelete}
        title="Даалгавар устгах"
        message={`"${toDelete?.title ?? ""}" даалгаврыг устгах уу? Энэ үйлдлийг буцаах боломжгүй.`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}