import { useEffect, useState } from "react";
import { DEFAULT_SORT, PRIORITIES, PRIORITY_LABEL, SORT_OPTIONS, STATUS_LABEL, STATUSES } from "../lib/format";
import type { Assignee } from "../types";

export interface FilterValues {
  status: string;
  priority: string;
  assignedTo: string;
  sort: string; // "createdAt:desc" хэлбэртэй
}

interface Props {
  open: boolean;
  values: FilterValues;
  assignees: Assignee[];
  onApply: (v: FilterValues) => void;
  onClose: () => void;
}

/** Баруун талаас гарч ирэх шүүлтүүрийн цонх. Нээгдэх бүрд дотоод төлөв props-оос шинээр эхэлнэ. */
export default function FilterDrawer({ open, ...rest }: Props) {
  if (!open) return null;
  return <DrawerBody {...rest} />;
}

function DrawerBody({ values, assignees, onApply, onClose }: Omit<Props, "open">) {
  const [draft, setDraft] = useState<FilterValues>(values);
  const set = (k: keyof FilterValues) => (e: { target: { value: string } }) =>
    setDraft((d) => ({ ...d, [k]: e.target.value }));

  // Esc товчоор хаах
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const reset = () => setDraft({ status: "", priority: "", assignedTo: "", sort: DEFAULT_SORT });

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label="Шүүлтүүр"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-sm flex-col bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h2 className="text-lg font-semibold">Шүүлтүүр</h2>
          <button className="btn-outline" onClick={onClose} aria-label="Хаах">✕</button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="field">
            <label htmlFor="f-status">Төлөв</label>
            <select id="f-status" value={draft.status} onChange={set("status")}>
              <option value="">Бүх төлөв</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABEL[s]}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="f-priority">Priority</label>
            <select id="f-priority" value={draft.priority} onChange={set("priority")}>
              <option value="">Бүх priority</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="f-assignee">Хариуцагч</label>
            <select id="f-assignee" value={draft.assignedTo} onChange={set("assignedTo")}>
              <option value="">Бүх хариуцагч</option>
              {assignees.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="f-sort">Эрэмбэлэх</label>
            <select id="f-sort" value={draft.sort} onChange={set("sort")}>
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        <footer className="flex gap-3 border-t border-gray-200 px-5 py-4">
          <button className="btn-outline" onClick={reset}>Цэвэрлэх</button>
          <button className="btn-primary ml-auto" onClick={() => onApply(draft)}>Хэрэглэх</button>
        </footer>
      </aside>
    </div>
  );
}