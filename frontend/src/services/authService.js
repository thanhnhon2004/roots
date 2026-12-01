
const API_URL = import.meta.env.VITE_API_URL ?? "";

// Hàm gọi API dùng chung
const request = async (endpoint, options = {}) => {
  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,

      credentials: "include",

      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      data?.message || "Yêu cầu thất bại"
    );

    error.status = response.status;

    throw error;
  }

  return data;
};

// ========================================
// ĐĂNG NHẬP
// ========================================

export const login = async (username, password) => {
  return request("/api/auth/login", {
    method: "POST",

    body: JSON.stringify({
      username,
      password
    })
  });
};

// ========================================
// KIỂM TRA PHIÊN ĐĂNG NHẬP
// ========================================

export const getMe = async () => {
  return request("/api/auth/me", {
    method: "GET",
    cache: "no-store"
  });
};

// ========================================
// ĐĂNG XUẤT
// ========================================

export const logout = async () => {
  return request("/api/auth/logout", {
    method: "POST"
  });
};
