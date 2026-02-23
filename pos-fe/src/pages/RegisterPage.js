import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import useStore from "../store/useStore";

const RegisterPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { registerUser } = useStore();

    const sessionToken = searchParams.get("session_token");

    const [formData, setFormData] = useState({
        phone: "", 
        first_name: "",
        last_name: "",
        gender: "M",
        birthday: "",
        password: "",
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        if (!formData.phone || !formData.password || !formData.last_name || !formData.birthday) {
            toast.error("請填寫完整資訊");
            setIsLoading(false);
            return;
        }

        if (formData.password.length < 8) {
            toast.error("密碼長度需至少 8 碼");
            setIsLoading(false);
            return;
        }

        try {

            const payload = {
                ...formData,
                username: formData.phone, 
                session_token: sessionToken || undefined, 
            };

            const result = await registerUser(payload);

            if (result.success) {
                toast.success("註冊成功！請登入");
                navigate("/");
            } else {
                toast.error(result.message || "註冊失敗");
            }
        } catch (error) {
            toast.error("發生錯誤，請稍後再試");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center min-vh-100 bg-light">
            <div className="card border-0 shadow-sm p-4" style={{ maxWidth: "400px", width: "100%" }}>
                <div className="text-center mb-4">
                    <h2 className="fw-bold text-primary">會員註冊</h2>
                    <p className="text-muted">加入會員，享受專屬優惠</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor="phone" className="form-label fw-bold">
                            手機號碼
                        </label>
                        <input
                            type="tel"
                            className="form-control"
                            id="phone"
                            name="phone"
                            placeholder="0912345678"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="password" className="form-label fw-bold">
                            密碼 <span className="text-muted small fw-normal">(最少 8 碼)</span>
                        </label>
                        <input
                            type="password"
                            className="form-control"
                            id="password"
                            name="password"
                            placeholder="請輸入密碼 (最少 8 碼)"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="row g-2 mb-3">
                        <div className="col-6">
                            <label htmlFor="last_name" className="form-label fw-bold">
                                姓氏
                            </label>
                            <input
                                type="text"
                                className="form-control"
                                id="last_name"
                                name="last_name"
                                placeholder="王"
                                value={formData.last_name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="col-6">
                            <label htmlFor="first_name" className="form-label fw-bold">
                                名字(選填)
                            </label>
                            <input
                                type="text"
                                className="form-control"
                                id="first_name"
                                name="first_name"
                                placeholder="小明"
                                value={formData.first_name}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="row g-2 mb-3">
                        <div className="col-7">
                            <label htmlFor="birthday" className="form-label fw-bold">
                                生日
                            </label>
                            <input
                                type="date"
                                className="form-control"
                                id="birthday"
                                name="birthday"
                                value={formData.birthday}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="col-5">
                            <label htmlFor="gender" className="form-label fw-bold">
                                性別
                            </label>
                            <select
                                className="form-select"
                                id="gender"
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                            >
                                <option value="M">男</option>
                                <option value="F">女</option>
                                <option value="O">其他</option>
                            </select>
                        </div>
                    </div>

                    <div className="d-grid gap-2 mt-4">
                        <button
                            type="submit"
                            className="btn btn-primary rounded-pill py-2 fw-bold"
                            disabled={isLoading}
                        >
                            {isLoading ? "註冊中..." : "立即註冊"}
                        </button>
                    </div>
                </form>

                <div className="text-center mt-3">
                    <span className="text-muted small">已經有帳號了嗎？ </span>
                    <Link to="/" className="text-decoration-none fw-bold">
                        登入
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
