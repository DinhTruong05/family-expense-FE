import { Link } from "react-router-dom";
import "../style/DashboardPage.css";

export default function DashboardPage() {
  const hasToken = Boolean(localStorage.getItem("token"));

  return (
    <div className="dashboard-shell">
      <div className="dashboard-glow dashboard-glow-left" />
      <div className="dashboard-glow dashboard-glow-right" />

      <main className="dashboard-container">
        <section className="dashboard-hero fade-in-up">
          <p className="dashboard-eyebrow">Personal Finance Console</p>
          <h1>Quản lý dòng tiền theo cách trực quan và rõ ràng.</h1>
          <p className="dashboard-lead">
            Ghi lại thu chi nhanh, lọc theo danh mục, và theo dõi biến động tài
            chính mỗi ngày trong một không gian gọn gàng.
          </p>

          <div className="dashboard-actions">
            <Link
              to={hasToken ? "/transactions" : "/login"}
              className="btn btn-primary"
            >
              {hasToken ? "Vào trang giao dịch" : "Bắt đầu ngay"}
            </Link>
            {!hasToken && (
              <Link to="/register" className="btn btn-outline">
                Tạo tài khoản mới
              </Link>
            )}
          </div>
        </section>

        <section className="dashboard-grid">
          <article className="dashboard-card fade-in-up delay-1">
            <h3>Giao dịch</h3>
            <p>Tạo, theo dõi và xóa giao dịch chỉ trong vài thao tác.</p>
            <Link to="/transactions">Đi đến giao dịch</Link>
          </article>

          <article className="dashboard-card fade-in-up delay-2">
            <h3>Xác thực</h3>
            <p>Đăng nhập bảo mật để đồng bộ dữ liệu cá nhân của bạn.</p>
            <Link to="/login">Đăng nhập</Link>
          </article>

          <article className="dashboard-card fade-in-up delay-3">
            <h3>Khởi tạo</h3>
            <p>Đăng ký tài khoản mới để bắt đầu quản lý tài chính.</p>
            <Link to="/register">Đăng ký</Link>
          </article>
        </section>

        <section className="dashboard-stats fade-in-up delay-2">
          <div>
            <strong>24/7</strong>
            <span>Theo dõi mọi lúc</span>
          </div>
          <div>
            <strong>1 Click</strong>
            <span>Thêm giao dịch tức thì</span>
          </div>
          <div>
            <strong>100%</strong>
            <span>Tập trung vào dữ liệu của bạn</span>
          </div>
        </section>
      </main>
    </div>
  );
}
