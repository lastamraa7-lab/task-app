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
