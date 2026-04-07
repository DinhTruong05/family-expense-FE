import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { categoryApi } from "../api/categoryApi";
import "../style/CategoryPage.css";

export default function CategoryPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "EXPENSE",
  });

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      const data = await categoryApi.getAll();
      setCategories(data);
    } catch (error) {
      console.error(error);
      alert("Không thể tải danh mục");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Tên danh mục không được để trống");
      return;
    }

    try {
      setIsSubmitting(true);
      await categoryApi.create({
        name: form.name.trim(),
        type: form.type,
      });
      setForm({ name: "", type: form.type });
      await loadCategories();
    } catch (error) {
      console.error(error);
      alert("Tạo danh mục thất bại");
    } finally {
      setIsSubmitting(false);
    }
  };

  const expenseCategories = useMemo(
    () => categories.filter((item) => item.type === "EXPENSE"),
    [categories],
  );

  const incomeCategories = useMemo(
    () => categories.filter((item) => item.type === "INCOME"),
    [categories],
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <main className="category-shell">
      <div className="category-glow category-glow-left" />
      <div className="category-glow category-glow-right" />

      <section className="category-container">
        <header className="category-header fade-in-up">
          <div>
            <p className="category-eyebrow">Category Console</p>
            <h1>Tạo và quản lý danh mục</h1>
            <p className="category-lead">
              Khởi tạo danh mục thu/chi để dùng nhanh khi nhập giao dịch.
            </p>
          </div>

          <div className="category-actions">
            <Link className="btn btn-outline" to="/transactions">
              Về giao dịch
            </Link>
            <button
              type="button"
              className="btn btn-outline category-logout"
              onClick={handleLogout}
            >
              Đăng xuất
            </button>
          </div>
        </header>

        <section className="category-grid">
          <article className="category-card fade-in-up delay-1">
            <h2>Tạo danh mục mới</h2>
            <form className="category-form" onSubmit={handleSubmit}>
              <label htmlFor="category-name">Tên danh mục</label>
              <input
                id="category-name"
                type="text"
                placeholder="Ví dụ: Ăn uống, Lương"
                value={form.name}
                required
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <label htmlFor="category-type">Loại danh mục</label>
              <select
                id="category-type"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="EXPENSE">Chi</option>
                <option value="INCOME">Thu</option>
              </select>

              <button
                type="submit"
                className="category-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Đang tạo..." : "Tạo danh mục"}
              </button>
            </form>
          </article>

          <article className="category-card category-list-card fade-in-up delay-2">
            <h2>Danh sách danh mục</h2>
            {isLoading ? (
              <p className="category-empty">Đang tải dữ liệu...</p>
            ) : categories.length === 0 ? (
              <p className="category-empty">Chưa có danh mục nào.</p>
            ) : (
              <div className="category-list-wrapper">
                <div>
                  <p className="category-section-title">Danh mục Chi</p>
                  <div className="category-list">
                    {expenseCategories.map((item) => (
                      <div className="category-item" key={item.id}>
                        <span>{item.name}</span>
                        <small>#{item.id}</small>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="category-section-title">Danh mục Thu</p>
                  <div className="category-list">
                    {incomeCategories.map((item) => (
                      <div className="category-item" key={item.id}>
                        <span>{item.name}</span>
                        <small>#{item.id}</small>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </article>
        </section>
      </section>
    </main>
  );
}
