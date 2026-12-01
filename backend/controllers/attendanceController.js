
import {
  verifyRootsNetwork,
} from "../services/networkService.js";

import {
  verifyRootsLocation,
} from "../services/locationService.js";

import {
  createCheckIn,
  createCheckOut,
  getAttendanceStatus,
  getAttendanceHistory,
} from "../services/attendanceService.js";

// ========================================
// HÀM XÁC THỰC DÙNG CHUNG
// ========================================

const validateAttendance = async (req) => {
  const {
    latitude,
    longitude,
    accuracy,
    timestamp,
  } = req.body ?? {};

  const location = {
    latitude,
    longitude,
    accuracy,
    timestamp,
  };

  const locationResult =
    verifyRootsLocation(location);

  const networkResult =
    await verifyRootsNetwork(req);

  const isEligible =
    locationResult.isVerified === true &&
    networkResult.isVerified === true;

  let message;

  if (!locationResult.isVerified &&
      !networkResult.isVerified) {
    message =
      "Vị trí và kết nối mạng chưa đáp ứng điều kiện chấm công.";
  } else if (!locationResult.isVerified) {
    message = locationResult.message;
  } else if (!networkResult.isVerified) {
    message = networkResult.message;
  } else {
    message =
      "Đã xác thực vị trí và mạng ROOTS.";
  }

  return {
    message,

    location: {
      ...location,
      ...locationResult,
    },

    network: networkResult,

    verification: {
      authentication: true,
      location: locationResult.isVerified,
      network: networkResult.isVerified,
      isEligible,
    },

    locationVerified: locationResult.isVerified,

    serverTime: new Date().toISOString(),

    attendanceRecorded: false,
  };
};

// ========================================
// CHUẨN HÓA DỮ LIỆU CHẤM CÔNG
// ========================================

const formatAttendance = (record) => {
  if (!record) {
    return {
      attendanceId: null,
      status: "not_checked_in",
      isCheckedIn: false,
      workDate: null,
      checkInTime: null,
      checkOutTime: null,
      totalMinutes: null,
      totalHours: null,
    };
  }

  return {
    attendanceId: record.AttendanceId,

    status: record.CheckOutAt
      ? "completed"
      : "checked_in",

    isCheckedIn: !record.CheckOutAt,

    workDate: record.WorkDate,

    checkInTime: record.CheckInAt,

    checkOutTime: record.CheckOutAt,

    totalMinutes: record.TotalMinutes == null
      ? null
      : Number(record.TotalMinutes),

    totalHours: record.TotalMinutes == null
      ? null
      : Number(record.TotalMinutes) / 60,
  };
};

// ========================================
// KIỂM TRA ĐIỀU KIỆN CHẤM CÔNG
// ========================================

export const verifyAttendance = async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");

    const result = await validateAttendance(req);

    return res.status(200).json({
      ...result,

      user: {
        userId: req.user.userId,
        username: req.user.username,
        role: req.user.role,
      },
    });

  } catch (error) {
    console.error("Verify attendance error:", error);

    return res.status(500).json({
      message:
        "Lỗi hệ thống khi kiểm tra chấm công.",
    });
  }
};

// ========================================
// CHECK IN
// ========================================

export const checkIn = async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");

    // Xác thực lại GPS và mạng tại Backend
    const verification =
      await validateAttendance(req);

    if (!verification.verification.isEligible) {
      return res.status(403).json(verification);
    }

    // Ghi dữ liệu vào SQL Server
    const record = await createCheckIn({
      userId: req.user.userId,
      location: verification.location,
      network: verification.network,
    });

    return res.status(201).json({
      ...verification,

      message: "Check In thành công.",

      attendanceRecorded: true,

      attendance: formatAttendance(record),
    });

  } catch (error) {
    // SQL Server phát hiện trùng dữ liệu
    if ([2601, 2627].includes(error.number)) {
      return res.status(409).json({
        message:
          "Bạn đã Check In hôm nay hoặc còn ca làm việc chưa kết thúc.",
      });
    }

    console.error("Check in error:", error);

    return res.status(500).json({
      message: "Không thể ghi nhận Check In.",
    });
  }
};

// ========================================
// CHECK OUT
// ========================================

export const checkOut = async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");

    const { attendanceId } = req.body ?? {};

    if (
      !Number.isSafeInteger(attendanceId) ||
      attendanceId <= 0 ||
      attendanceId > 2147483647
    ) {
      return res.status(400).json({
        message: "Bản ghi chấm công không hợp lệ.",
      });
    }

    // Xác thực lại GPS và mạng tại Backend
    const verification =
      await validateAttendance(req);

    if (!verification.verification.isEligible) {
      return res.status(403).json(verification);
    }

    // Cập nhật giờ ra
    const record = await createCheckOut({
      userId: req.user.userId,
      attendanceId,
      location: verification.location,
      network: verification.network,
    });

    if (!record) {
      return res.status(409).json({
        message:
          "Không tìm thấy ca đang làm việc hoặc ca đã Check Out.",
      });
    }

    return res.status(200).json({
      ...verification,

      message: "Check Out thành công.",

      attendanceRecorded: true,

      attendance: formatAttendance(record),
    });

  } catch (error) {
    console.error("Check out error:", error);

    return res.status(500).json({
      message: "Không thể ghi nhận Check Out.",
    });
  }
};

// ========================================
// TRẠNG THÁI CHẤM CÔNG
// ========================================

export const getStatus = async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");

    const record = await getAttendanceStatus(
      req.user.userId
    );

    return res.status(200).json({
      attendance: formatAttendance(record),
    });

  } catch (error) {
    console.error("Attendance status error:", error);

    return res.status(500).json({
      message: "Không thể lấy trạng thái chấm công.",
    });
  }
};

// ========================================
// LỊCH SỬ CHẤM CÔNG
// ========================================

export const getHistory = async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");

    const records = await getAttendanceHistory(
      req.user.userId
    );

    return res.status(200).json({
      records: records.map(formatAttendance),
    });

  } catch (error) {
    console.error("Attendance history error:", error);

    return res.status(500).json({
      message: "Không thể lấy lịch sử chấm công.",
    });
  }
};
