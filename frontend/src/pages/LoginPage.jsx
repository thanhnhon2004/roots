
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import LoginBackground from "../components/login/LoginBackground";
import LoginCard from "../components/login/LoginCard";
import LoginForm from "../components/login/LoginForm";

import { login } from "../services/authService";

function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Xử lý đăng nhập
  const handleLogin = async (formData) => {
    try {
      setLoading(true);
      setError("");

      const result = await login(
        formData.username,
        formData.password
      );

      // Kiểm tra dữ liệu người dùng
      if (!result.user) {
        throw new Error(
          "Không nhận được thông tin người dùng."
        );
      }

      // Cập nhật trạng thái đăng nhập ở App
      onLoginSuccess(result.user);

      // Chuyển hướng sang Dashboard
      navigate("/dashboard", {
        replace: true,
      });

    } catch (error) {
      setError(
        error.message || "Đăng nhập thất bại"
      );
    } finally {
      setLoading(false);
    }
  };

  // Quên mật khẩu
  const handleForgotPassword = () => {
    setError(
      "Vui lòng liên hệ quản trị viên để đặt lại mật khẩu."
    );
  };

  // Đăng ký
  const handleRegister = () => {
    setError(
      "Vui lòng liên hệ quản trị viên để được cấp tài khoản."
    );
  };

  return (
    <LoginBackground>
      <LoginCard>

        {/* Thông báo lỗi */}
        {error && (
          <div
            role="alert"
            className="
              mb-4
              rounded-xl
              border border-red-100
              bg-red-50
              px-4 py-3
              text-sm text-red-700
            "
          >
            {error}
          </div>
        )}

        {/* Form đăng nhập */}
        <LoginForm
          onSubmit={handleLogin}
          loading={loading}
          onForgotPassword={handleForgotPassword}
          onRegister={handleRegister}
        />

      </LoginCard>
    </LoginBackground>
  );
}

export default LoginPage;
