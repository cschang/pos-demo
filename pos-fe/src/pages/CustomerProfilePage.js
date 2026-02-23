import React from "react";
import useStore from "../store/useStore";

const CustomerProfilePage = () => {
    const { user } = useStore();

    if (!user) {
        return (
            <div className="d-flex justify-content-center align-items-center vh-100">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-8 col-lg-6">
                    <div className="card border-0 shadow-lg rounded-4">
                        <div className="card-header bg-primary text-white p-4 rounded-top-4 text-center">
                            <div
                                className="bg-white text-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3 shadow"
                                style={{ width: "80px", height: "80px", fontSize: "2rem" }}
                            >
                                <i className="bi bi-person-fill"></i>
                            </div>
                            <h3 className="fw-bold mb-0">
                                {(user?.first_name || user?.last_name)
                                    ? `${user?.last_name || ""} ${user?.first_name || ""}`
                                    : user?.username}
                            </h3>
                            <p className="mb-0 opacity-75">
                                {user?.role === "OWNER" ? "店長" : user?.role === "STAFF" ? "店員" : "尊貴會員"}
                            </p>
                        </div>
                        <div className="card-body p-4">
                            <h5 className="mb-4 border-bottom pb-2 fw-bold text-secondary">
                                <i className="bi bi-person-vcard me-2"></i>個人資訊
                            </h5>

                            <div className="row g-3">
                                <div className="col-sm-6">
                                    <label className="text-muted small fw-bold text-uppercase">使用者名稱</label>
                                    <p className="fw-semibold fs-5 text-dark mb-0">@{user?.username}</p>
                                </div>

                                <div className="col-sm-6">
                                    <label className="text-muted small fw-bold text-uppercase">手機號碼</label>
                                    <p className="fw-semibold fs-5 text-dark mb-0">{user?.phone || "未填寫"}</p>
                                </div>

                                <div className="col-sm-6">
                                    <label className="text-muted small fw-bold text-uppercase">電子信箱</label>
                                    <p className="fw-semibold fs-5 text-dark mb-0">{user?.email || "未填寫"}</p>
                                </div>

                                <div className="col-sm-6">
                                    <label className="text-muted small fw-bold text-uppercase">性別</label>
                                    <p className="fw-semibold fs-5 text-dark mb-0">
                                        {user?.gender === "M" ? "男" : user?.gender === "F" ? "女" : "其他/未填寫"}
                                    </p>
                                </div>

                                <div className="col-sm-6">
                                    <label className="text-muted small fw-bold text-uppercase">生日</label>
                                    <p className="fw-semibold fs-5 text-dark mb-0">{user?.birthday || "未填寫"}</p>
                                </div>

                                <div className="col-sm-6">
                                    <label className="text-muted small fw-bold text-uppercase">加入日期</label>
                                    <p className="fw-semibold fs-5 text-dark mb-0">
                                        {user?.date_joined ? new Date(user.date_joined).toLocaleDateString() : "未知"}
                                    </p>
                                </div>

                                <div className="col-sm-6">
                                    <label className="text-muted small fw-bold text-uppercase">帳號狀態</label>
                                    <p className="fw-semibold fs-5 text-dark mb-0">
                                        {user?.is_active ? <span className="badge bg-success">啟用中</span> : <span className="badge bg-danger">停用</span>}
                                    </p>
                                </div>

                                <div className="col-sm-6">
                                    <label className="text-muted small fw-bold text-uppercase">員工身分</label>
                                    <p className="fw-semibold fs-5 text-dark mb-0">
                                        {user?.is_staff ? <span className="badge bg-info text-dark">是</span> : "否"}
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerProfilePage;
