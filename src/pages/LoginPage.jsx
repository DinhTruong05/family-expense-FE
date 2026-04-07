import { useState } from "react";
import { authApi } from "../api/authApi";
import { Link, useNavigate } from "react-router-dom";
import "../style/AuthPage.css";

function saveAuthData(res) {
  const token = res?.token;
  if (!token) {
    throw new Error("Missing token in login response");
  }

  localStorage.setItem("token", token);

  const user = res?.user
    ? {
        id: res.user.id,
        fullName: res.user.fullName,
        email: res.user.email,
      }
    : {
        id: res?.id,
        fullName: res?.fullName,
        email: res?.email,
      };

  if (user.id || user.email) {
    localStorage.setItem("user", JSON.stringify(user));
  } else {
    localStorage.removeItem("user");
  }
}

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!form.email.trim() || !form.password.trim()) {
      setErrorMessage("Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await authApi.login(form);
      saveAuthData(res);
      navigate("/transactions");
    } catch (error) {
      console.error(error);
      setErrorMessage("Đăng nhập thất bại. Kiểm tra lại email hoặc mật khẩu.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-shell">
      <div className="auth-glow auth-glow-left" />
      <div className="auth-glow auth-glow-right" />

      <section className="auth-card">
        <p className="auth-eyebrow">Welcome Back</p>
        <h1>Đăng nhập tài khoản</h1>
        <p className="auth-subtitle">
          Truy cập khu vực giao dịch để quản lý thu chi của bạn.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            placeholder="you@gmail.com"
            value={form.email}
            required
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <label htmlFor="login-password">Mật khẩu</label>
          <input
            id="login-password"
            type="password"
            placeholder="Nhập mật khẩu"
            value={form.password}
            minLength={6}
            required
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          {errorMessage && <p className="auth-error">{errorMessage}</p>}

          <button type="submit" className="auth-submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>

        <p className="auth-footer">
          Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
        </p>
      </section>
    </main>
  );
}
