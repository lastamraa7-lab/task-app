import { useEffect, useState } from "react";
import { usersApi } from "../api";
import Spinner from "../components/Spinner";
import { useAuth } from "../context/auth-context";
import { useToast } from "../context/toast-context";
import { errorMessage, formatDate } from "../lib/format";
import type { Role, UserRow } from "../types";

export default function Users() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    usersApi
      .list()
      .then((u) => alive && setUsers(u))
      .catch((e) => alive && setError(errorMessage(e)));
    return () => {
      alive = false;
    };
  }, []);

  const changeRole = async (u: UserRow, role: Role) => {
    try {
      const updated = await usersApi.setRole(u.id, role);
      setUsers((list) => list?.map((x) => (x.id === u.id ? updated : x)) ?? null);
      toast.success(`${u.name}-ийн эрх ${role} боллоо`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <section className="page">
      <div className="page-head">
        <h1>Хэрэглэгчид</h1>
      </div>
      {error && <div className="alert-error">{error}</div>}
      {!users && !error && <Spinner />}
      {users && (
        <table className="table">
          <thead>
            <tr><th>ID</th><th>Нэр</th><th>Email</th><th>Эрх</th><th>Бүртгүүлсэн</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <select
                    value={u.role}
                    disabled={u.id === me?.id}
                    onChange={(e) => changeRole(u, e.target.value as Role)}
                    className="rounded-lg border border-gray-200 bg-white px-2 py-1"
                  >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
                <td>{formatDate(u.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
