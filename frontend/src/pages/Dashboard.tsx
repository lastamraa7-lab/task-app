import { useEffect, useState } from "react";
import { Link } from "react-router";
import { tasksApi } from "../api";
import Spinner from "../components/Spinner";
import StatCards from "../components/StatCards";
import TaskTable from "../components/TaskTable";
import { useAuth } from "../context/auth-context";
import { errorMessage } from "../lib/format";
import type { Stats, Task } from "../types";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Task[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([tasksApi.stats(), tasksApi.list({ limit: 5 })])
      .then(([s, list]) => {
        if (!alive) return;
        setStats(s);
        setRecent(list.items);
      })
      .catch((e) => alive && setError(errorMessage(e)));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section className="page">
      <div className="page-head">
        <h1>Dashboard</h1>
        <Link to="/tasks/new" className="btn-primary" style={{ textDecoration: "none" }}>
          + Шинэ даалгавар
        </Link>
      </div>
      <p className="mb-4 text-sm text-gray-500">
        {user?.role === "ADMIN" ? "Нийт системийн статистик" : "Танд хамаарах даалгаврын статистик"}
      </p>

      {error && <div className="alert-error">{error}</div>}
      {!stats && !error && <Spinner />}
      {stats && <StatCards stats={stats} />}

      {stats && (
        <>
          <h2 className="mb-3 mt-6 text-lg font-semibold">Сүүлийн даалгаврууд</h2>
          <TaskTable tasks={recent} />
        </>
      )}
    </section>
  );
}
