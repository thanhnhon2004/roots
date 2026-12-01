
// ========================================
// LOCATION SERVICE
// ========================================

// Chuyen do sang radian
const toRadians = (degree) => {
  return (degree * Math.PI) / 180;
};

// Doc cau hinh so tu bien moi truong
const readEnvNumber = (key) => {
  const value = process.env[key];

  if (
    typeof value !== "string" ||
    value.trim() === ""
  ) {
    return NaN;
  }

  return Number(value);
};

// ========================================
// TINH KHOANG CACH HAVERSINE
// ========================================

export const calculateDistance = (
  lat1,
  lon1,
  lat2,
  lon2
) => {
  // Ban kinh Trai Dat (met)
  const earthRadius = 6371000;

  const deltaLatitude = toRadians(lat2 - lat1);

  const deltaLongitude = toRadians(lon2 - lon1);

  const a =
    Math.sin(deltaLatitude / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(deltaLongitude / 2) ** 2;

  const safeA = Math.min(1, Math.max(0, a));

  const c =
    2 * Math.atan2(
      Math.sqrt(safeA),
      Math.sqrt(1 - safeA)
    );

  return earthRadius * c;
};

// ========================================
// XAC THUC VI TRI ROOTS
// ========================================

export const verifyRootsLocation = (location) => {
  const {
    latitude,
    longitude,
    accuracy,
    timestamp,
  } = location ?? {};

  // Doc cau hinh ROOTS
  const rootsLatitude = readEnvNumber(
    "ROOTS_LATITUDE"
  );

  const rootsLongitude = readEnvNumber(
    "ROOTS_LONGITUDE"
  );

  const allowedRadius = readEnvNumber(
    "ROOTS_ALLOWED_RADIUS"
  );

  const maxAccuracy = readEnvNumber(
    "ROOTS_MAX_ACCURACY"
  );

  const maxLocationAge = readEnvNumber(
    "ROOTS_MAX_LOCATION_AGE"
  );

  // Cau truc ket qua mac dinh
  const result = {
    isVerified: false,
    distance: null,
    allowedRadius: Number.isFinite(allowedRadius)
      ? allowedRadius
      : null,
    accuracy,
    maxAccuracy: Number.isFinite(maxAccuracy)
      ? maxAccuracy
      : null,
    code: null,
    message: "",
  };

  // 1. Kiem tra cau hinh ROOTS
  if (
    !Number.isFinite(rootsLatitude) ||
    !Number.isFinite(rootsLongitude) ||
    !Number.isFinite(allowedRadius) ||
    !Number.isFinite(maxAccuracy) ||
    !Number.isFinite(maxLocationAge) ||
    rootsLatitude < -90 ||
    rootsLatitude > 90 ||
    rootsLongitude < -180 ||
    rootsLongitude > 180 ||
    allowedRadius <= 0 ||
    maxAccuracy <= 0 ||
    maxLocationAge <= 0
  ) {
    return {
      ...result,
      code: "LOCATION_NOT_CONFIGURED",
      message:
        "Hệ thống chưa cấu hình vị trí chấm công ROOTS hợp lệ.",
    };
  }

  // 2. Kiem tra du lieu vi tri
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    !Number.isFinite(accuracy) ||
    !Number.isFinite(timestamp) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180 ||
    accuracy <= 0 ||
    timestamp <= 0
  ) {
    return {
      ...result,
      code: "INVALID_LOCATION",
      message: "Dữ liệu vị trí không hợp lệ.",
    };
  }

  // 3. Kiem tra thoi gian lay vi tri
  const locationAge = Date.now() - timestamp;

  // Cho phep dong ho thiet bi lech toi da 10 giay
  if (
    locationAge > maxLocationAge * 1000 ||
    locationAge < -10000
  ) {
    return {
      ...result,
      code: "LOCATION_EXPIRED",
      message:
        "Dữ liệu vị trí đã hết hạn hoặc thời gian thiết bị không hợp lệ.",
    };
  }

  // 4. Tinh khoang cach den ROOTS
  const distance = calculateDistance(
    latitude,
    longitude,
    rootsLatitude,
    rootsLongitude
  );

  result.distance = Math.round(distance);

  // 5. Kiem tra sai so GPS
  if (accuracy > maxAccuracy) {
    return {
      ...result,
      code: "LOW_LOCATION_ACCURACY",
      message:
        "Độ chính xác vị trí chưa đạt yêu cầu. Vui lòng thử lại.",
    };
  }

  // 6. Kiem tra nam ngoai ban kinh
  if (distance > allowedRadius) {
    return {
      ...result,
      code: "OUTSIDE_ALLOWED_RADIUS",
      message:
        "Bạn đang nằm ngoài phạm vi chấm công ROOTS.",
    };
  }

  // 7. Kiem tra pham vi sai so
  if (distance + accuracy > allowedRadius) {
    return {
      ...result,
      code: "LOCATION_UNCERTAIN",
      message:
        "Vị trí quá gần ranh giới chấm công hoặc sai số GPS quá lớn.",
    };
  }

  // 8. Xac thuc thanh cong
  return {
    ...result,
    isVerified: true,
    code: "LOCATION_VERIFIED",
    message:
      "Vị trí nằm trong phạm vi chấm công ROOTS.",
  };
};
