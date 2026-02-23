import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

import useStore from "../store/useStore";

const Navbar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const { isAuthenticated, logout, user } = useStore();

  if (!isAuthenticated) {
    return null;
  }

  const isActive = (path) => (location.pathname === path ? "active" : "");
  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  const handleLogout = () => {
    if (window.confirm("確定要登出系統嗎？")) {
      logout();
      closeMenu();
    }
  };

  return (
    <>
      <nav className="navbar navbar-dark bg-primary shadow-sm px-3 sticky-top">
        <button
          className="navbar-toggler border-0"
          type="button"
          onClick={toggleMenu}
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <span className="navbar-brand mb-0 h1 fw-bold">{user?.store_name}</span>
        <div style={{ width: "40px" }}></div>
      </nav>

      <div
        className={`offcanvas offcanvas-start ${isOpen ? "show" : ""}`}
        style={{ visibility: isOpen ? "visible" : "hidden", width: "280px" }}
      >
        <div className="offcanvas-header border-bottom">
          <h5 className="offcanvas-title fw-bold">
            <i className="bi bi-shop me-2"></i>功能選單
          </h5>
          <button
            type="button"
            className="btn-close"
            onClick={closeMenu}
          ></button>
        </div>

        <div className="offcanvas-body">
          <div className="list-group list-group-flush">
            <div className="d-flex align-items-center gap-2">
              <div
                className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: "35px", height: "35px" }}
              >
                <i className="bi bi-person-fill"></i>
              </div>
              <div>
                <h5
                  className="offcanvas-title fw-bold mb-0"
                  id="offcanvasNavbarLabel"
                >
                  {user?.username}
                </h5>
                <small className="text-muted">
                  {user?.role === "OWNER"
                    ? "店長權限"
                    : user?.role === "CUSTOMER"
                      ? "客戶帳號"
                      : "店員帳號"}
                </small>
              </div>
            </div>
            <button
              className="list-group-item list-group-item-action border-0 text-danger"
              onClick={handleLogout}
            >
              <i className="bi bi-box-arrow-right me-3"></i>登出系統
            </button>
            <div className="text-muted small fw-bold mt-2 mb-2 ms-2 text-uppercase">
              管理中心
            </div>
            {(user?.role === "STAFF" || user?.role === "OWNER" || user?.is_superuser) && (
              <Link
                className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive(
                  "/order-management"
                )}`}
                to="/order-management"
                onClick={closeMenu}
              >
                <i className="bi bi-clipboard-data me-3"></i>訂單管理
              </Link>
            )}

            {(user?.role === "STAFF" || user?.role === "OWNER") && (
              <Link
                className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive(
                  "/qr-generator"
                )}`}
                to="/qr-generator"
                onClick={closeMenu}
              >
                <i className="bi bi-qr-code-scan me-3"></i>掃碼功能
              </Link>
            )}

            {user?.role !== "CUSTOMER" && (
              <Link
                className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive(
                  "/orders"
                )}`}
                to="/orders"
                onClick={closeMenu}
              >
                <i className="bi bi-cart-plus me-3"></i>點餐
              </Link>
            )}
            {user?.role === "CUSTOMER" && (
              <>
                <Link
                  className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive(
                    "/order-confirmation"
                  )}`}
                  to="/order-confirmation"
                  onClick={closeMenu}
                >
                  <i className="bi bi-receipt-cutoff me-3"></i>訂單頁面
                </Link>
                <Link
                  className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive(
                    "/profile"
                  )}`}
                  to="/profile"
                  onClick={closeMenu}
                >
                  <i className="bi bi-person-circle me-3"></i>我的帳號
                </Link>
              </>
            )}

            {(user?.role === "OWNER" || user?.is_superuser) && (
              <>
                <div className="text-muted small fw-bold mt-4 mb-2 ms-2 text-uppercase">
                  設定與維護
                </div>

                <Link
                  className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive(
                    "/products"
                  )}`}
                  to="/products"
                  onClick={closeMenu}
                >
                  <i className="bi bi-box-seam me-3"></i>餐點管理
                </Link>
                <Link
                  className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive(
                    "/categories"
                  )}`}
                  to="/categories"
                  onClick={closeMenu}
                >
                  <i className="bi bi-tags me-3"></i>分類管理
                </Link>
                <Link
                  className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive(
                    "/settings"
                  )}`}
                  to="/settings"
                  onClick={closeMenu}
                >
                  <i className="bi bi-gear-fill me-3"></i>商店設定
                </Link>
                <Link
                  className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive(
                    "/members"
                  )}`}
                  to="/members"
                  onClick={closeMenu}
                >
                  <i className="bi bi-people-fill me-3"></i>人員管理
                </Link>
                <Link
                  className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 ${isActive(
                    "/statistics"
                  )}`}
                  to="/statistics"
                  onClick={closeMenu}
                >
                  <i className="bi bi-bar-chart-line me-3"></i>營業統計
                </Link>
              </>
            )}

          </div>
        </div>
      </div>

      {isOpen && (
        <div
          className="offcanvas-backdrop fade show"
          onClick={closeMenu}
          style={{ zIndex: 1040 }}
        ></div>
      )}
    </>
  );
};

export default Navbar;
