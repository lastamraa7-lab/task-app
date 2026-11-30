import { Link } from "react-router";

export default function NotFound() {
  return (
    <div className="auth-wrap">
      <div className="card auth-card text-center">
        <h1 style={{ fontSize: 56 }}>404</h1>
        <p className="my-3 text-gray-600">Хуудас олдсонгүй</p>
        <Link to="/">Нүүр хуудас руу буцах</Link>
      </div>
    </div>
  );
}
