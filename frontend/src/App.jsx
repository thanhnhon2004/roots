
import { useState, useEffect, useRef } from "react";

import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import {
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";

import {
  getMe,
  logout,
} from "./services/authService";

function App() {
  // ========================================
  // QUẢN LÝ STATE
  // ========================================

  const [user, setUser] = useState(null);

  const [authLoading, setAuthLoading] = useState(true);

  const [authError, setAuthError] = useState("");

  const [authAttempt, setAuthAttempt] = useState(0);

  const [logoutError, setLogoutError] = useState("");

  const logoutInProgress = useRef(false);

  // ========================================
  // KIỂM TRA PHIÊN ĐĂNG NHẬP
  // ========================================

  useEffect(() => {
    let isActive = true;

    const checkAuth = async () => {
      try {
        // Gọi API kiểm tra Cookie và JWT
        const result = await getMe();

        // Bỏ qua kết quả nếu Effect đã cleanup
        if (!isActive) return;

        // Kiểm tra thông tin người dùng
        if (!result?.user) {
          throw new Error(
            "Không nhận được thông tin phiên đăng nhập"
          );
        }

        // Phiên đăng nhập hợp lệ
        setUser(result.user);
        setAuthError("");

      } catch (error) {
        if (!isActive) return;

        setUser(null);

        // Chưa đăng nhập, hết hạn hoặc bị khóa
        if (
          error.status === 401 ||
          error.status === 403
        ) {
          setAuthError("");
          return;
        }

        // Backend gặp lỗi hoặc mất kết nối
        setAuthError(
          "Không thể kết nối hệ thống xác thực."
        );

      } finally {
        if (isActive) {
          setAuthLoading(false);
        }
      }
    };

    checkAuth();

    // Cleanup Effect
    return () => {
      isActive = false;
    };

  }, [authAttempt]);

  // ========================================
  // THỬ LẠI KHI KẾT NỐI THẤT BẠI
  // ========================================

  const handleRetryAuth = () => {
    setAuthLoading(true);
    setAuthError("");
    setAuthAttempt((prev) => prev + 1);
  };

  // ========================================
  // XỬ LÝ ĐĂNG NHẬP THÀNH CÔNG
  // ========================================

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setLogoutError("");
  };

  // ========================================
  // XỬ LÝ ĐĂNG XUẤT
  // ========================================

  const handleLogout = async () => {
    // Ngăn gửi nhiều yêu cầu đăng xuất
    if (logoutInProgress.current) return;

    try {
      logoutInProgress.current = true;
      setLogoutError("");

      // Gọi API Backend để xóa Cookie
      await logout();

      // Xóa thông tin người dùng
      setUser(null);

    } catch (error) {
      setLogoutError(
        error.message || "Đăng xuất thất bại"
      );

    } finally {
      logoutInProgress.current = false;
    }
  };

  // ========================================
  // MÀN HÌNH KIỂM TRA PHIÊN ĐĂNG NHẬP
  // ========================================

  if (authLoading) {
    return (
      <main
        className="
          h-dvh w-full
          flex flex-col
          items-center justify-center
          bg-[#FDFDFB]
          px-6
        "
      >
        <LoaderCircle
          size={36}
          strokeWidth={2}
          className="animate-spin text-[#326B48]"
        />

        <p className="mt-4 text-sm text-gray-600 text-center">
          Đang kiểm tra phiên đăng nhập...
        </p>
      </main>
    );
  }

  // ========================================
  // MÀN HÌNH LỖI KẾT NỐI BACKEND
  // ========================================

  if (authError) {
    return (
      <main
        className="
          h-dvh w-full
          flex flex-col
          items-center justify-center
          bg-[#FDFDFB]
          px-6
        "
      >
        <AlertCircle
          size={40}
          strokeWidth={1.8}
          className="text-red-500"
        />

        <h2 className="mt-4 text-lg font-semibold text-gray-800">
          Không thể kết nối hệ thống
        </h2>

        <p className="mt-2 text-sm text-gray-600 text-center">
          {authError}
        </p>

        <button
          type="button"
          onClick={handleRetryAuth}
          className="
            mt-5
            rounded-xl
            bg-[#326B48]
            px-6 py-3
            text-sm font-medium text-white
            hover:bg-[#28583B]
            transition-colors
          "
        >
          Thử lại
        </button>
      </main>
    );
  }

  // ========================================
  // CẤU HÌNH ROUTER
  // ========================================

  return (
    <>
      <Routes>

        {/* Đường dẫn mặc định */}
        <Route
          path="/"
          element={
            <Navigate
              to={user ? "/dashboard" : "/login"}
              replace
            />
          }
        />

        {/* Trang đăng nhập */}
        <Route
          path="/login"
          element={
            user ? (
              <Navigate
                to="/dashboard"
                replace
              />
            ) : (
              <LoginPage
                onLoginSuccess={handleLoginSuccess}
              />
            )
          }
        />

        {/* Dashboard bắt buộc đăng nhập */}
        <Route
          path="/dashboard"
          element={
            user ? (
              <DashboardPage
                user={user}
                onLogout={handleLogout}
              />
            ) : (
              <Navigate
                to="/login"
                replace
              />
            )
          }
        />

        {/* Đường dẫn không tồn tại */}
        <Route
          path="*"
          element={
            <Navigate
              to={user ? "/dashboard" : "/login"}
              replace
            />
          }
        />

      </Routes>

      {/* Thông báo lỗi đăng xuất */}
      {logoutError && (
        <div
          role="alert"
          className="
            fixed top-4 right-4 left-4
            sm:left-auto
            z-[100]
            rounded-xl
            border border-red-200
            bg-red-50
            px-4 py-3
            text-sm text-red-700
            shadow-lg
          "
        >
          <div className="flex items-center gap-3">

            <AlertCircle
              size={20}
              className="shrink-0"
            />

            <span>{logoutError}</span>

            <button
              type="button"
              aria-label="Đóng thông báo"
              onClick={() => setLogoutError("")}
              className="
                ml-auto px-2
                text-lg
                text-red-600
                hover:text-red-800
              "
            >
              ×
            </button>

          </div>
        </div>
      )}
    </>
  );
}

export default App;
