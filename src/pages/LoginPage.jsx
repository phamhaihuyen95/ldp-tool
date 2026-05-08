// src/pages/LoginPage.jsx
export default function LoginPage({ onLogin }) {
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">LDP <span>Clone</span></div>
        <p className="login-sub">Tool clone & chỉnh sửa Landing Page</p>
        <div className="login-divider" />
        <p className="login-note">🔒 Chỉ dành cho thành viên được mời</p>
        <button className="btn btn-primary btn-lg" onClick={onLogin}>
          Đăng nhập →
        </button>
        <p className="login-footer">Chưa có tài khoản? Liên hệ admin để được invite.</p>
      </div>
    </div>
  )
}
