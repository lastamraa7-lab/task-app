import { isAxiosError } from "axios";
import type { Priority, Status, Task } from "../types";

export const STATUSES: Status[] = ["TODO", "IN_PROGRESS", "DONE"];
export const PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH"];

export const STATUS_LABEL: Record<Status, string> = {
  TODO: "Хийх",
  IN_PROGRESS: "Хийгдэж буй",
  DONE: "Дууссан",
};
export const PRIORITY_LABEL: Record<Priority, string> = {
  LOW: "Бага",
  MEDIUM: "Дунд",
  HIGH: "Өндөр",
};

export const DEFAULT_SORT = "createdAt:desc";

export const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Үүсгэсэн огноо ↓ (шинэ нь эхэнд)" },
  { value: "createdAt:asc", label: "Үүсгэсэн огноо ↑ (хуучин нь эхэнд)" },
  { value: "dueDate:asc", label: "Хугацаа ↑ (ойрхон нь эхэнд)" },
  { value: "dueDate:desc", label: "Хугацаа ↓" },
  { value: "priority:desc", label: "Priority ↓" },
  { value: "title:asc", label: "Нэр А-Я" },
];

export const statusClass = (s: Status) =>
  s === "TODO" ? "to-do" : s === "IN_PROGRESS" ? "in-progress" : "complete";
export const priorityClass = (p: Priority) => p.toLowerCase();

export const formatDate = (iso?: string | null) => (iso ? iso.slice(0, 10) : "—");
export const formatDateTime = (iso: string) => new Date(iso).toLocaleString("en-CA", { hour12: false });

export const isOverdue = (t: Pick<Task, "dueDate" | "status">) =>
  !!t.dueDate && t.status !== "DONE" && new Date(t.dueDate).getTime() < Date.now();

export function errorMessage(e: unknown): string {
  if (isAxiosError(e)) {
    if (!e.response) return "Серверт холбогдож чадсангүй";
    const m = e.response.data?.message;
    if (Array.isArray(m)) return m.join(", ");
    if (typeof m === "string") return m;
  }
  return "Алдаа гарлаа";
}