import { useState } from "react";
import { authApi } from "../api/authApi";
import { Link, useNavigate } from "react-router-dom";
import "../style/AuthPage.css";

function saveAuthData(res) {
  const token = res?.token;
  if (!token) {
    throw new Error("Missing token in register response");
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

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!form.fullName.trim() || !form.email.trim() || !form.password.trim()) {
      setErrorMessage("Vui lòng điền đầy đủ thông tin.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await authApi.register(form);
      saveAuthData(res);
      navigate("/transactions");
    } catch (error) {
      console.error(error);
      setErrorMessage("Đăng ký thất bại. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-shell">
      <div className="auth-glow auth-glow-left" />
      <div className="auth-glow auth-glow-right" />

      <section className="auth-card">
        <p className="auth-eyebrow">Create Account</p>
        <h1>Tạo tài khoản mới</h1>
        <p className="auth-subtitle">
          Bắt đầu theo dõi thu chi hằng ngày với bảng điều khiển cá nhân.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="register-name">Họ tên</label>
          <input
            id="register-name"
            type="text"
            placeholder="Họ và tên đầy đủ"
            value={form.fullName}
            required
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />

          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            type="email"
            placeholder="you@gmail.com"
            value={form.email}
            required
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <label htmlFor="register-password">Mật khẩu</label>
          <input
            id="register-password"
            type="password"
            placeholder="Tối thiểu 6 ký tự"
            value={form.password}
            minLength={6}
            required
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          {errorMessage && <p className="auth-error">{errorMessage}</p>}

          <button type="submit" className="auth-submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang tạo tài khoản..." : "Đăng ký"}
          </button>
        </form>

        <p className="auth-footer">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </p>
      </section>
    </main>
  );
}
