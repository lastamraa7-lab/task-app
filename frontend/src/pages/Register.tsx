import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { authApi } from "../api";
import { useAuth } from "../context/auth-context";
import { useToast } from "../context/toast-context";
import { errorMessage } from "../lib/format";

interface Errors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function Register() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!form.name.trim()) next.name = "Нэр заавал байна";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Email буруу байна";
    if (form.password.length < 8) next.password = "Нууц үг 8-аас доошгүй тэмдэгттэй байна";
    if (form.confirmPassword !== form.password) next.confirmPassword = "Нууц үг таарахгүй байна";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    setServerError("");
    try {
      await authApi.register({ ...form, name: form.name.trim(), email: form.email.trim() });
      toast.success("Амжилттай бүртгэгдлээ. Нэвтэрнэ үү.");
      navigate("/login", { replace: true });
    } catch (err) {
      setServerError(errorMessage(err)); // жишээ: 409 "Энэ email бүртгэлтэй байна"
      setBusy(false);
    }
  };

  const fields: { key: keyof typeof form; label: string; type: string; auto: string }[] = [
    { key: "name", label: "Нэр", type: "text", auto: "name" },
    { key: "email", label: "Email", type: "email", auto: "email" },
    { key: "password", label: "Нууц үг (8+ тэмдэгт)", type: "password", auto: "new-password" },
    { key: "confirmPassword", label: "Нууц үг давтах", type: "password", auto: "new-password" },
  ];

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={onSubmit} noValidate>
        <div className="logo">◍ Atlas</div>
        <h1 style={{ fontSize: 24, marginBottom: 18 }}>Бүртгүүлэх</h1>
        {serverError && <div className="alert-error">{serverError}</div>}

        {fields.map((f) => (
          <div className="field" key={f.key}>
            <label htmlFor={f.key}>{f.label}</label>
            <input id={f.key} type={f.type} value={form[f.key]} onChange={set(f.key)} autoComplete={f.auto} />
            {errors[f.key] && <span className="err">{errors[f.key]}</span>}
          </div>
        ))}

        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Түр хүлээнэ үү..." : "Бүртгүүлэх"}
        </button>
        <p className="mt-4 text-center text-sm text-gray-600">
          Бүртгэлтэй юу? <Link to="/login">Нэвтрэх</Link>
        </p>
      </form>
    </div>
  );
}
