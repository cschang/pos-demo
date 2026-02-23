import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import useStore from "../store/useStore";

const LoginPage = () => {
  const [username, setUsername] = useState(`${process.env.REACT_APP_LOGIN_NAME || ""}`);
  const [password, setPassword] = useState(`${process.env.REACT_APP_LOGIN_PASSWORD || ""}`);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = useStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await login(username, password);

    if (result.success) {

      const currentUser = useStore.getState().user;
      let targetPath = "/order-management"; 

      if (currentUser?.role === "CUSTOMER") {
        targetPath = "/profile"; 
      }

      if (from === "/" || from === "/login") {
        navigate(targetPath, { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } else {
      setError(result.message || "帳號或密碼錯誤");
    }
    setLoading(false);
  };

  return (
    <div className="container-fluid vh-100 d-flex align-items-center justify-content-center bg-light">
      <div
        className="card shadow-sm border-0 rounded-4"
        style={{ maxWidth: "420px", width: "100%", background: "#ffffff" }}
      >
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <div
              className="bg-primary bg-opacity-10 text-primary rounded-3 d-inline-flex align-items-center justify-content-center mb-3"
              style={{ width: "60px", height: "60px" }}
            >
              <i className="bi bi-shield-lock-fill fs-2"></i>
            </div>
            <h3 className="fw-bold text-dark mb-1">雲端 POS 管理系統</h3>
            <p className="text-muted small">請輸入您的帳號密碼以訪問控制台</p>
          </div>

          {error && (
            <div className="alert alert-danger border-0 py-2 small d-flex align-items-center" role="alert">
              <i className="bi bi-exclamation-circle-fill me-2"></i>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold text-secondary">帳號名稱</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-0">
                  <i className="bi bi-person text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control bg-light border-0"
                  placeholder="用戶名"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold text-secondary">安全密碼</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-0">
                  <i className="bi bi-key text-muted"></i>
                </span>
                <input
                  type="password"
                  className="form-control bg-light border-0"
                  placeholder="密碼"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 fw-bold py-2 rounded-3 shadow-sm transition-all"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  系統驗證中...
                </>
              ) : (
                "登入系統"
              )}
            </button>
          </form>

          <div className="text-center mt-4">
            <p className="text-muted extra-small mb-1" style={{ fontSize: "0.75rem" }}>
              © 2026 SmartPOS Inc. All Rights Reserved.
            </p>
            {process.env.REACT_APP_VERSION && (
              <span className="badge bg-light text-muted fw-normal" style={{ fontSize: "0.65rem" }}>
                v{process.env.REACT_APP_VERSION}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
