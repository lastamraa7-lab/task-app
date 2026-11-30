export type Role = "ADMIN" | "USER";
export type Status = "TODO" | "IN_PROGRESS" | "DONE";
export type Priority = "LOW" | "MEDIUM" | "HIGH";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface UserRow extends AuthUser {
  createdAt: string;
  updatedAt: string;
}

export interface Assignee {
  id: number;
  name: string;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  dueDate: string | null;
  assignedTo: number | null;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  assignee: Assignee | null;
  creator: Assignee;
  canEdit: boolean;
  canChangeStatus: boolean;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Stats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  overdue: number;
}

export interface TaskQuery {
  search?: string;
  status?: Status | "";
  priority?: Priority | "";
  assignedTo?: string;
  sortBy?: string;
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface TaskPayload {
  title?: string;
  description?: string | null;
  priority?: Priority;
  status?: Status;
  dueDate?: string | null;
  assignedTo?: number | null;
}
