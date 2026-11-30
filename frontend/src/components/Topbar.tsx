import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/auth-context";

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="topbar" style={{ justifyContent: "flex-end" }}>
      <div className="topbar-right">
        <Link to="/tasks/new" className="btn-outline" style={{ textDecoration: "none" }}>
          + Шинэ даалгавар
        </Link>
        <div className="user">
          <div className="avatar">{user?.name.charAt(0).toUpperCase()}</div>
          <div>
            <strong>{user?.name}</strong>
            <small>{user?.role}</small>
          </div>
        </div>
        <button className="btn-outline" onClick={onLogout}>
          Гарах
        </button>
      </div>
    </header>
  );
}
