import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { transactionApi } from "../api/transactionApi";
import { categoryApi } from "../api/categoryApi";
import "../style/TransactionPage.css";

function parseTransactionDate(value) {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00`);
  }
  return new Date(value);
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function TransactionPage() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [form, setForm] = useState({
    amount: "",
    note: "",
    type: "EXPENSE",
    transactionDate: "",
    categoryId: "",
  });

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [transData, cateData] = await Promise.all([
        transactionApi.getAll(),
        categoryApi.getAll(),
      ]);
      setTransactions(transData);
      setCategories(cateData);
    } catch (error) {
      console.error(error);
      alert("Không thể tải dữ liệu giao dịch");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const amount = Number(form.amount);
    const categoryId = Number(form.categoryId);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Số tiền phải lớn hơn 0");
      return;
    }

    if (!form.transactionDate) {
      alert("Vui lòng chọn ngày giao dịch");
      return;
    }

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      alert("Vui lòng chọn danh mục hợp lệ");
      return;
    }

    try {
      await transactionApi.create({
        ...form,
        amount,
        categoryId,
      });
      setForm({
        amount: "",
        note: "",
        type: "EXPENSE",
        transactionDate: "",
        categoryId: "",
      });
      loadData();
    } catch (error) {
      console.error(error);
      alert("Tạo giao dịch thất bại");
    }
  };

  const handleDelete = async (id) => {
    try {
      await transactionApi.delete(id);
      setTransactions((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error(error);
      alert("Xóa thất bại");
    }
  };

  const filteredCategories = categories.filter((c) => c.type === form.type);
  const totalIncome = useMemo(
    () =>
      transactions
        .filter((item) => item.type === "INCOME")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [transactions],
  );
  const totalExpense = useMemo(
    () =>
      transactions
        .filter((item) => item.type === "EXPENSE")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [transactions],
  );

  const latestTransactionDate = useMemo(() => {
    const dates = transactions
      .map((item) => parseTransactionDate(item.transactionDate))
      .filter((date) => date && !Number.isNaN(date.getTime()));

    if (dates.length === 0) {
      return new Date();
    }

    return new Date(Math.max(...dates.map((date) => date.getTime())));
  }, [transactions]);

  const monthlyChartData = useMemo(() => {
    const result = [];
    const map = new Map();

    for (let i = 5; i >= 0; i -= 1) {
      const date = new Date(
        latestTransactionDate.getFullYear(),
        latestTransactionDate.getMonth() - i,
        1,
      );
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const label = date.toLocaleDateString("vi-VN", {
        month: "2-digit",
        year: "2-digit",
      });
      const item = { key, label, income: 0, expense: 0 };
      map.set(key, item);
      result.push(item);
    }

    transactions.forEach((item) => {
      const date = parseTransactionDate(item.transactionDate);
      if (!date || Number.isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const target = map.get(key);
      if (!target) return;

      if (item.type === "INCOME") {
        target.income += Number(item.amount || 0);
      } else {
        target.expense += Number(item.amount || 0);
      }
    });

    return result;
  }, [latestTransactionDate, transactions]);

  const dailyChartData = useMemo(() => {
    const result = [];
    const map = new Map();

    for (let i = 13; i >= 0; i -= 1) {
      const date = new Date(latestTransactionDate);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      const key = toDateKey(date);
      const label = date.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
      });
      const item = { key, label, income: 0, expense: 0 };
      map.set(key, item);
      result.push(item);
    }

    transactions.forEach((item) => {
      const date = parseTransactionDate(item.transactionDate);
      if (!date || Number.isNaN(date.getTime())) return;

      const key = toDateKey(date);
      const target = map.get(key);
      if (!target) return;

      if (item.type === "INCOME") {
        target.income += Number(item.amount || 0);
      } else {
        target.expense += Number(item.amount || 0);
      }
    });

    return result;
  }, [latestTransactionDate, transactions]);

  const maxMonthlyValue = useMemo(
    () =>
      monthlyChartData.reduce(
        (max, item) => Math.max(max, item.income, item.expense),
        0,
      ),
    [monthlyChartData],
  );

  const maxDailyValue = useMemo(
    () =>
      dailyChartData.reduce(
        (max, item) => Math.max(max, item.income, item.expense),
        0,
      ),
    [dailyChartData],
  );

  const formatCurrency = (value) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(value || 0);

  const formatDate = (value) => {
    const date = value ? new Date(value) : null;
    if (!date || Number.isNaN(date.getTime())) {
      return value;
    }
    return date.toLocaleDateString("vi-VN");
  };

  const getBarHeight = (value, maxValue) => {
    if (!maxValue || value <= 0) return "0%";
    const percentage = (value / maxValue) * 100;
    return `${Math.max(6, percentage)}%`;
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <main className="transaction-shell">
      <div className="transaction-glow transaction-glow-left" />
      <div className="transaction-glow transaction-glow-right" />

      <section className="transaction-container">
        <header className="transaction-header fade-in-up">
          <div>
            <p className="transaction-eyebrow">Transaction Console</p>
            <h1>Quản lý thu chi cá nhân</h1>
            <p className="transaction-lead">
              Tạo giao dịch mới, theo dõi thu chi theo thời gian và xử lý nhanh
              ngay trên một màn hình.
            </p>
          </div>

          <div className="transaction-actions">
            <Link to="/categories" className="btn btn-outline">
              Tạo danh mục
            </Link>
            <Link to="/" className="btn btn-outline">
              Về dashboard
            </Link>
            <button
              type="button"
              className="btn btn-outline transaction-logout"
              onClick={handleLogout}
            >
              Đăng xuất
            </button>
          </div>
        </header>

        <section className="transaction-stats fade-in-up delay-1">
          <article>
            <span>Tổng thu</span>
            <strong>{formatCurrency(totalIncome)}</strong>
          </article>
          <article>
            <span>Tổng chi</span>
            <strong>{formatCurrency(totalExpense)}</strong>
          </article>
          <article>
            <span>Số dư</span>
            <strong>{formatCurrency(totalIncome - totalExpense)}</strong>
          </article>
        </section>

        <section className="transaction-charts">
          <article className="transaction-card fade-in-up delay-1">
            <div className="transaction-chart-head">
              <h2>Biểu đồ thu chi theo tháng</h2>
              <div className="transaction-chart-legend">
                <span className="legend-item">
                  <i className="legend-dot income" />
                  Thu
                </span>
                <span className="legend-item">
                  <i className="legend-dot expense" />
                  Chi
                </span>
              </div>
            </div>

            <div className="transaction-chart">
              {monthlyChartData.map((item) => (
                <div className="transaction-chart-group" key={item.key}>
                  <div className="transaction-chart-bars">
                    <div
                      className="transaction-chart-bar income"
                      title={`Thu: ${formatCurrency(item.income)}`}
                      style={{
                        height: getBarHeight(item.income, maxMonthlyValue),
                      }}
                    />
                    <div
                      className="transaction-chart-bar expense"
                      title={`Chi: ${formatCurrency(item.expense)}`}
                      style={{
                        height: getBarHeight(item.expense, maxMonthlyValue),
                      }}
                    />
                  </div>
                  <p className="transaction-chart-label">{item.label}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="transaction-card fade-in-up delay-2">
            <div className="transaction-chart-head">
              <h2>Biểu đồ thu chi theo ngày</h2>
              <div className="transaction-chart-legend">
                <span className="legend-item">
                  <i className="legend-dot income" />
                  Thu
                </span>
                <span className="legend-item">
                  <i className="legend-dot expense" />
                  Chi
                </span>
              </div>
            </div>

            <div className="transaction-chart transaction-chart-daily">
              {dailyChartData.map((item) => (
                <div className="transaction-chart-group" key={item.key}>
                  <div className="transaction-chart-bars">
                    <div
                      className="transaction-chart-bar income"
                      title={`Thu: ${formatCurrency(item.income)}`}
                      style={{
                        height: getBarHeight(item.income, maxDailyValue),
                      }}
                    />
                    <div
                      className="transaction-chart-bar expense"
                      title={`Chi: ${formatCurrency(item.expense)}`}
                      style={{
                        height: getBarHeight(item.expense, maxDailyValue),
                      }}
                    />
                  </div>
                  <p className="transaction-chart-label">{item.label}</p>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="transaction-grid">
          <article className="transaction-card fade-in-up delay-1">
            <h2>Tạo giao dịch mới</h2>
            <form className="transaction-form" onSubmit={handleSubmit}>
              <label htmlFor="amount">Số tiền</label>
              <input
                id="amount"
                type="number"
                placeholder="Ví dụ: 250000"
                value={form.amount}
                min="1"
                required
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />

              <label htmlFor="note">Ghi chú</label>
              <input
                id="note"
                type="text"
                placeholder="Nội dung giao dịch"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />

              <label htmlFor="type">Loại giao dịch</label>
              <select
                id="type"
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value, categoryId: "" })
                }
              >
                <option value="EXPENSE">Chi</option>
                <option value="INCOME">Thu</option>
              </select>

              <label htmlFor="transactionDate">Ngày giao dịch</label>
              <input
                id="transactionDate"
                type="date"
                value={form.transactionDate}
                required
                onChange={(e) =>
                  setForm({ ...form, transactionDate: e.target.value })
                }
              />

              <label htmlFor="categoryId">Danh mục</label>
              <select
                id="categoryId"
                value={form.categoryId}
                required
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                <option value="">-- Chọn danh mục --</option>
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {filteredCategories.length === 0 && (
                <p className="transaction-hint">
                  Chưa có danh mục cho loại này.{" "}
                  <Link to="/categories">Tạo danh mục ngay</Link>.
                </p>
              )}

              <button type="submit" className="transaction-submit">
                Thêm giao dịch
              </button>
            </form>
          </article>

          <article className="transaction-card transaction-list-card fade-in-up delay-2">
            <h2>Lịch sử giao dịch</h2>
            {isLoading ? (
              <p className="transaction-empty">Đang tải dữ liệu...</p>
            ) : transactions.length === 0 ? (
              <p className="transaction-empty">
                Chưa có giao dịch nào. Hãy tạo giao dịch đầu tiên.
              </p>
            ) : (
              <div className="transaction-list">
                {transactions.map((item) => (
                  <div className="transaction-item" key={item.id}>
                    <div>
                      <p className="transaction-item-category">{item.categoryName}</p>
                      <p className="transaction-item-note">
                        {item.note || "Không có ghi chú"}
                      </p>
                    </div>
                    <div className="transaction-item-meta">
                      <strong
                        className={
                          item.type === "INCOME"
                            ? "transaction-amount income"
                            : "transaction-amount expense"
                        }
                      >
                        {item.type === "INCOME" ? "+" : "-"}
                        {formatCurrency(Number(item.amount || 0))}
                      </strong>
                      <span>{formatDate(item.transactionDate)}</span>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="transaction-delete"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
        </section>
      </section>
    </main>
  );
}
