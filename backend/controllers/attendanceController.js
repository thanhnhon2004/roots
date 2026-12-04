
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

import {
  DeviceError,
  getCurrentDeviceStatus,
} from "../services/deviceService.js";

import {
  setDeviceCookie,
} from "../utils/deviceToken.js";

// ========================================
// HÀM XÁC THỰC GPS VÀ MẠNG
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

  if (
    !locationResult.isVerified &&
    !networkResult.isVerified
  ) {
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
      device: false,
      isEligible,
    },

    locationVerified:
      locationResult.isVerified,

    serverTime:
      new Date().toISOString(),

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
      checkInDeviceId: null,
      checkOutDeviceId: null,
    };
  }

  return {
    attendanceId:
      record.AttendanceId,

    status: record.CheckOutAt
      ? "completed"
      : "checked_in",

    isCheckedIn:
      !record.CheckOutAt,

    workDate:
      record.WorkDate,

    checkInTime:
      record.CheckInAt,

    checkOutTime:
      record.CheckOutAt,

    totalMinutes:
      record.TotalMinutes == null
        ? null
        : Number(record.TotalMinutes),

    totalHours:
      record.TotalMinutes == null
        ? null
        : Number(record.TotalMinutes) / 60,

    checkInDeviceId:
      record.CheckInDeviceId ?? null,

    checkOutDeviceId:
      record.CheckOutDeviceId ?? null,
  };
};

// ========================================
// CHUẨN HÓA THIẾT BỊ HỢP LỆ
// ========================================

const formatVerifiedDevice = (result) => {
  return {
    isVerified: true,

    code: result.isNewDevice
      ? "DEVICE_REGISTERED"
      : "DEVICE_VERIFIED",

    deviceId:
      result.device.DeviceId,

    deviceName:
      result.device.DeviceName,

    status: "active",

    isNewDevice:
      result.isNewDevice,

    message: result.isNewDevice
      ? "Đăng ký thiết bị thành công."
      : "Thiết bị chấm công hợp lệ.",
  };
};

// ========================================
// XỬ LÝ LỖI THIẾT BỊ
// ========================================

const handleDeviceError = (
  res,
  error,
  verification
) => {
  // Lỗi nghiệp vụ Attendance, không phải
  // lỗi xác thực thiết bị.
  if (error.code === "ATTENDANCE_NOT_OPEN") {
    return res.status(409).json({
      code: error.code,
      message: error.message,
      attendanceRecorded: false,
    });
  }

  return res.status(error.status || 403).json({
    ...verification,

    code: error.code,

    message: error.message,

    device: {
      isVerified: false,
      code: error.code,
      message: error.message,
    },

    verification: {
      ...verification?.verification,

      device: false,

      isEligible: false,
    },

    attendanceRecorded: false,
  });
};

// ========================================
// KIỂM TRA ĐIỀU KIỆN CHẤM CÔNG
// ========================================

export const verifyAttendance = async (
  req,
  res
) => {
  try {
    res.set("Cache-Control", "no-store");

    const result =
      await validateAttendance(req);

    const device =
      await getCurrentDeviceStatus(req);

    const record =
      await getAttendanceStatus(
        req.user.userId
      );

    const attendance =
      formatAttendance(record);

    // Chỉ cho phép đăng ký lần đầu nếu
    // người dùng đang ở trạng thái Check In.
    const canRegisterFirstDevice =
      device.canRegister === true &&
      attendance.status === "not_checked_in";

    const deviceEligible =
      device.isVerified === true ||
      canRegisterFirstDevice;

    const isEligible =
      result.verification.isEligible &&
      deviceEligible &&
      attendance.status !== "completed";

    let message = result.message;

    if (result.verification.isEligible) {
      if (attendance.status === "completed") {
        message =
          "Bạn đã hoàn tất chấm công hôm nay.";

      } else if (!deviceEligible) {
        message =
          attendance.isCheckedIn &&
          device.canRegister
            ? "Ca làm việc chưa có thiết bị đăng ký. Vui lòng liên hệ quản lý."
            : device.message;

      } else if (canRegisterFirstDevice) {
        message =
          "Thiết bị sẽ được đăng ký khi Check In thành công.";

      } else {
        message =
          "Vị trí, kết nối mạng và thiết bị hợp lệ.";
      }
    }

    return res.status(200).json({
      ...result,

      message,

      device,

      attendance,

      verification: {
        ...result.verification,

        device: device.isVerified === true,

        canRegisterFirstDevice,

        isEligible,
      },

      user: {
        userId: req.user.userId,

        username: req.user.username,

        role: req.user.role,
      },
    });

  } catch (error) {
    console.error(
      "Verify attendance error:",
      error
    );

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
  let verification;

  try {
    res.set("Cache-Control", "no-store");

    // 1. Xác thực GPS và mạng
    verification =
      await validateAttendance(req);

    if (
      !verification.verification.isEligible
    ) {
      return res.status(403).json({
        ...verification,

        device: {
          isVerified: false,

          code: "DEVICE_NOT_CHECKED",

          message:
            "Chưa kiểm tra thiết bị.",
        },
      });
    }

    // 2. Xác thực thiết bị và ghi nhận
    // Check In trong cùng Transaction
    const result = await createCheckIn({
      req,

      location:
        verification.location,

      network:
        verification.network,
    });

    // 3. Chỉ lưu Cookie sau khi
    // Database Transaction thành công
    if (result.newToken) {
      setDeviceCookie(
        res,
        result.newToken
      );
    }

    const device =
      formatVerifiedDevice(result);

    // 4. Trả kết quả
    return res.status(201).json({
      ...verification,

      message: result.isNewDevice
        ? "Check In và đăng ký thiết bị thành công."
        : "Check In thành công.",

      device,

      verification: {
        ...verification.verification,

        device: true,

        isEligible: true,
      },

      attendanceRecorded: true,

      attendance:
        formatAttendance(result.record),
    });

  } catch (error) {

    // Lỗi xác thực thiết bị
    if (error instanceof DeviceError) {
      return handleDeviceError(
        res,
        error,
        verification
      );
    }

    // SQL Server phát hiện trùng dữ liệu
    if ([2601, 2627].includes(error.number)) {
      return res.status(409).json({
        code: "ATTENDANCE_ALREADY_EXISTS",

        message:
          "Bạn đã Check In hôm nay hoặc còn ca làm việc chưa kết thúc.",

        attendanceRecorded: false,
      });
    }

    console.error(
      "Check in error:",
      error
    );

    return res.status(500).json({
      message:
        "Không thể ghi nhận Check In.",
    });
  }
};

// ========================================
// CHECK OUT
// ========================================

export const checkOut = async (req, res) => {
  let verification;

  try {
    res.set("Cache-Control", "no-store");

    const { attendanceId } =
      req.body ?? {};

    if (
      !Number.isSafeInteger(attendanceId) ||
      attendanceId <= 0 ||
      attendanceId > 2147483647
    ) {
      return res.status(400).json({
        message:
          "Bản ghi chấm công không hợp lệ.",
      });
    }

    // 1. Xác thực GPS và mạng
    verification =
      await validateAttendance(req);

    if (
      !verification.verification.isEligible
    ) {
      return res.status(403).json({
        ...verification,

        device: {
          isVerified: false,

          code: "DEVICE_NOT_CHECKED",

          message:
            "Chưa kiểm tra thiết bị.",
        },
      });
    }

    // 2. Xác thực thiết bị và Check Out
    const result = await createCheckOut({
      req,

      attendanceId,

      location:
        verification.location,

      network:
        verification.network,
    });

    const device =
      formatVerifiedDevice(result);

    // 3. Trả kết quả
    return res.status(200).json({
      ...verification,

      message:
        "Check Out thành công.",

      device,

      verification: {
        ...verification.verification,

        device: true,

        isEligible: true,
      },

      attendanceRecorded: true,

      attendance:
        formatAttendance(result.record),
    });

  } catch (error) {

    // Lỗi thiết bị hoặc trạng thái ca
    if (error instanceof DeviceError) {
      return handleDeviceError(
        res,
        error,
        verification
      );
    }

    console.error(
      "Check out error:",
      error
    );

    return res.status(500).json({
      message:
        "Không thể ghi nhận Check Out.",
    });
  }
};

// ========================================
// TRẠNG THÁI CHẤM CÔNG
// ========================================

export const getStatus = async (
  req,
  res
) => {
  try {
    res.set("Cache-Control", "no-store");

    const record =
      await getAttendanceStatus(
        req.user.userId
      );

    const device =
      await getCurrentDeviceStatus(req);

    return res.status(200).json({
      attendance:
        formatAttendance(record),

      device,
    });

  } catch (error) {
    console.error(
      "Attendance status error:",
      error
    );

    return res.status(500).json({
      message:
        "Không thể lấy trạng thái chấm công.",
    });
  }
};

// ========================================
// LỊCH SỬ CHẤM CÔNG
// ========================================

export const getHistory = async (
  req,
  res
) => {
  try {
    res.set("Cache-Control", "no-store");

    const records =
      await getAttendanceHistory(
        req.user.userId
      );

    return res.status(200).json({
      records:
        records.map(formatAttendance),
    });

  } catch (error) {
    console.error(
      "Attendance history error:",
      error
    );

    return res.status(500).json({
      message:
        "Không thể lấy lịch sử chấm công.",
    });
  }
};
