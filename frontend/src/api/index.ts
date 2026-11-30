import axios, { isAxiosError } from "axios";
import type {
  Assignee, AuthUser, Paged, Stats, Task, TaskPayload, TaskQuery, UserRow, Role, Status,
} from "../types";

export const TOKEN_KEY = "accessToken";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000",
});

// Бүх хүсэлтэд JWT нэмнэ
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Хүчингүй token (401) -> client мэдээллийг цэвэрлэж Login руу шилжүүлнэ
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (isAxiosError(err) && err.response?.status === 401 && !err.config?.url?.includes("/auth/login")) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(err);
  },
);

export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ accessToken: string; user: AuthUser }>("/auth/login", { email, password }).then((r) => r.data),
  register: (body: { name: string; email: string; password: string; confirmPassword: string }) =>
    api.post<AuthUser>("/auth/register", body).then((r) => r.data),
  me: () => api.get<AuthUser>("/auth/me").then((r) => r.data),
};

export const tasksApi = {
  list: (params: TaskQuery) => {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v != null));
    return api.get<Paged<Task>>("/tasks", { params: clean }).then((r) => r.data);
  },
  stats: () => api.get<Stats>("/tasks/stats").then((r) => r.data),
  get: (id: number) => api.get<Task>(`/tasks/${id}`).then((r) => r.data),
  create: (body: TaskPayload) => api.post<Task>("/tasks", body).then((r) => r.data),
  update: (id: number, body: TaskPayload) => api.patch<Task>(`/tasks/${id}`, body).then((r) => r.data),
  setStatus: (id: number, status: Status) =>
    api.patch<Task>(`/tasks/${id}/status`, { status }).then((r) => r.data),
  remove: (id: number) => api.delete(`/tasks/${id}`).then((r) => r.data),
};

export const usersApi = {
  list: () => api.get<UserRow[]>("/users").then((r) => r.data),
  assignees: () => api.get<Assignee[]>("/users/assignees").then((r) => r.data),
  setRole: (id: number, role: Role) => api.patch<UserRow>(`/users/${id}/role`, { role }).then((r) => r.data),
};
