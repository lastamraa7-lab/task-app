import { NavLink } from "react-router";
import { useAuth } from "../context/auth-context";

export default function Sidebar() {
  const { user } = useAuth();
  const items = [
    { name: "Dashboard", path: "/" },
    { name: "Даалгаврууд", path: "/tasks" },
    ...(user?.role === "ADMIN" ? [{ name: "Хэрэглэгчид", path: "/users" }] : []),
  ];

  return (
    <aside className="sidebar">
      <div className="logo">◍ Atlas</div>
      <nav className="nav-group">
        {items.map(({ name, path }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
          >
            {name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
