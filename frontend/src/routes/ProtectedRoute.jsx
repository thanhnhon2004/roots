
import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute({ user }) {
  // Chưa đăng nhập
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Đã đăng nhập, cho phép truy cập
  return <Outlet />;
}

export default ProtectedRoute;
