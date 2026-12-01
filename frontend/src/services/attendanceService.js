
const API_URL = import.meta.env.VITE_API_URL ?? "";

// ========================================
// HÀM GỌI API DÙNG CHUNG
// ========================================

const request = async (endpoint, options = {}) => {
  const response = await fetch(
    `${API_URL}/api/attendance${endpoint}`,
    {
      ...options,

      credentials: "include",

      cache: "no-store",

      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    }
  );

  const data = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    const error = new Error(
      data?.message ||
      "Không thể thực hiện yêu cầu chấm công."
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  if (!data) {
    throw new Error(
      "Backend không trả về dữ liệu hợp lệ."
    );
  }

  return data;
};

// ========================================
// CHUẨN HÓA VỊ TRÍ
// ========================================

const formatLocation = (location) => ({
  latitude: location.latitude,
  longitude: location.longitude,
  accuracy: location.accuracy,
  timestamp: location.timestamp,
});

// ========================================
// KIỂM TRA ĐIỀU KIỆN
// ========================================

export const checkAttendanceEnvironment = (location) => {
  return request("/verify", {
    method: "POST",
    body: JSON.stringify(
      formatLocation(location)
    ),
  });
};

// ========================================
// CHECK IN
// ========================================

export const checkIn = (location) => {
  return request("/check-in", {
    method: "POST",
    body: JSON.stringify(
      formatLocation(location)
    ),
  });
};

// ========================================
// CHECK OUT
// ========================================

export const checkOut = (
  location,
  attendanceId
) => {
  return request("/check-out", {
    method: "POST",
    body: JSON.stringify({
      ...formatLocation(location),
      attendanceId,
    }),
  });
};

// ========================================
// TRẠNG THÁI CHẤM CÔNG
// ========================================

export const getAttendanceStatus = () => {
  return request("/status", {
    method: "GET",
  });
};

// ========================================
// LỊCH SỬ CHẤM CÔNG
// ========================================

export const getAttendanceHistory = () => {
  return request("/history", {
    method: "GET",
  });
};
