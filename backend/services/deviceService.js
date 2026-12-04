
import {
  sql,
  pool,
  poolConnect,
} from "../config/database.js";

import {
  generateDeviceToken,
  hashDeviceToken,
  getDeviceToken,
} from "../utils/deviceToken.js";

// ========================================
// DEVICE ERROR
// ========================================

export class DeviceError extends Error {
  constructor(code, message, status = 403) {
    super(message);

    this.name = "DeviceError";
    this.code = code;
    this.status = status;
  }
}

// ========================================
// DEVICE INFORMATION
// ========================================

const getDeviceInformation = (req) => {
  const userAgent = String(
    req.get("User-Agent") || ""
  ).slice(0, 1000);

  let operatingSystem = "Unknown";
  let browser = "Unknown";

  if (/Android/i.test(userAgent)) {
    operatingSystem = "Android";
  } else if (/iPhone|iPad|iPod/i.test(userAgent)) {
    operatingSystem = "iOS";
  } else if (/Windows/i.test(userAgent)) {
    operatingSystem = "Windows";
  } else if (/Macintosh|Mac OS X/i.test(userAgent)) {
    operatingSystem = "macOS";
  } else if (/Linux/i.test(userAgent)) {
    operatingSystem = "Linux";
  }

  if (/Edg|EdgiOS|EdgA/i.test(userAgent)) {
    browser = "Edge";
  } else if (/SamsungBrowser/i.test(userAgent)) {
    browser = "Samsung Internet";
  } else if (/Chrome|CriOS/i.test(userAgent)) {
    browser = "Chrome";
  } else if (/Firefox|FxiOS/i.test(userAgent)) {
    browser = "Firefox";
  } else if (/Safari/i.test(userAgent)) {
    browser = "Safari";
  }

  return {
    userAgent,
    browser,
    operatingSystem,

    deviceName:
      `${operatingSystem} - ${browser}`,
  };
};

// ========================================
// DEVICE LOOKUP
// ========================================

const findDeviceByToken = async (
  connection,
  token
) => {
  if (!token) {
    return null;
  }

  const tokenHash = hashDeviceToken(token);

  const result = await connection
    .request()
    .input(
      "TokenHash",
      sql.Char(64),
      tokenHash
    )
    .query(`
      SELECT
        DeviceId,
        UserId,
        DeviceName,
        Status,
        RegisteredAt,
        LastUsedAt
      FROM dbo.UserDevices
      WHERE DeviceTokenHash = @TokenHash
    `);

  return result.recordset[0] || null;
};

// ========================================
// COUNT REGISTERED DEVICES
// ========================================

const countUserDevices = async (
  connection,
  userId
) => {
  const result = await connection
    .request()
    .input("UserId", sql.Int, userId)
    .query(`
      SELECT COUNT(*) AS DeviceCount
      FROM dbo.UserDevices
      WHERE UserId = @UserId
    `);

  return Number(
    result.recordset[0].DeviceCount
  );
};

// ========================================
// VERIFY EXISTING DEVICE
// ========================================

const validateExistingDevice = (
  device,
  userId
) => {
  if (Number(device.UserId) !== Number(userId)) {
    throw new DeviceError(
      "DEVICE_LINKED_TO_OTHER_USER",
      "Thiết bị này đã được liên kết với tài khoản khác."
    );
  }

  if (device.Status === "pending") {
    throw new DeviceError(
      "DEVICE_PENDING",
      "Thiết bị đang chờ quản lý phê duyệt."
    );
  }

  if (device.Status === "revoked") {
    throw new DeviceError(
      "DEVICE_REVOKED",
      "Thiết bị này đã bị thu hồi quyền chấm công."
    );
  }

  if (device.Status !== "active") {
    throw new DeviceError(
      "DEVICE_NOT_AUTHORIZED",
      "Thiết bị chưa được cấp phép chấm công."
    );
  }
};

// ========================================
// LOCK USER FOR DEVICE OPERATIONS
// ========================================

const lockUser = async (
  transaction,
  userId
) => {
  const result = await transaction
    .request()
    .input("UserId", sql.Int, userId)
    .query(`
      SELECT UserId
      FROM dbo.Users WITH (UPDLOCK, HOLDLOCK)
      WHERE UserId = @UserId
    `);

  if (!result.recordset.length) {
    throw new DeviceError(
      "USER_NOT_FOUND",
      "Không tìm thấy tài khoản.",
      404
    );
  }
};

// ========================================
// REGISTER FIRST DEVICE
// ========================================

const registerFirstDevice = async (
  transaction,
  userId,
  req
) => {
  const token = generateDeviceToken();

  const tokenHash = hashDeviceToken(token);

  const deviceInfo =
    getDeviceInformation(req);

  const result = await transaction
    .request()
    .input("UserId", sql.Int, userId)
    .input(
      "TokenHash",
      sql.Char(64),
      tokenHash
    )
    .input(
      "DeviceName",
      sql.NVarChar(150),
      deviceInfo.deviceName
    )
    .input(
      "Browser",
      sql.NVarChar(100),
      deviceInfo.browser
    )
    .input(
      "OperatingSystem",
      sql.NVarChar(100),
      deviceInfo.operatingSystem
    )
    .input(
      "UserAgent",
      sql.NVarChar(1000),
      deviceInfo.userAgent
    )
    .query(`
      INSERT INTO dbo.UserDevices (
        UserId,
        DeviceTokenHash,
        DeviceName,
        Browser,
        OperatingSystem,
        UserAgent,
        Status,
        ApprovedAt
      )
      OUTPUT
        INSERTED.DeviceId,
        INSERTED.UserId,
        INSERTED.DeviceName,
        INSERTED.Status,
        INSERTED.RegisteredAt
      VALUES (
        @UserId,
        @TokenHash,
        @DeviceName,
        @Browser,
        @OperatingSystem,
        @UserAgent,
        'active',
        SYSUTCDATETIME()
      )
    `);

  return {
    device: result.recordset[0],
    newToken: token,
    isNewDevice: true,
  };
};

// ========================================
// RESOLVE ATTENDANCE DEVICE
// Must run inside attendance transaction.
// ========================================

export const resolveAttendanceDevice = async (
  transaction,
  req,
  { allowRegistration = false } = {}
) => {
  const userId = req.user.userId;

  await lockUser(transaction, userId);

  const token = getDeviceToken(req);

  const device = await findDeviceByToken(
    transaction,
    token
  );

  // Existing device
  if (device) {
    validateExistingDevice(
      device,
      userId
    );

    return {
      device,
      newToken: null,
      isNewDevice: false,
    };
  }

  // Check historical registrations
  const deviceCount = await countUserDevices(
    transaction,
    userId
  );

  // Already registered before
  if (deviceCount > 0) {
    throw new DeviceError(
      "DEVICE_NOT_AUTHORIZED",
      "Thiết bị này chưa được cấp phép. Vui lòng liên hệ quản lý."
    );
  }

  // Registration only during valid check-in
  if (!allowRegistration) {
    throw new DeviceError(
      "DEVICE_NOT_REGISTERED",
      "Tài khoản chưa có thiết bị chấm công hợp lệ."
    );
  }

  // First registration
  return registerFirstDevice(
    transaction,
    userId,
    req
  );
};

// ========================================
// UPDATE LAST USED TIME
// ========================================

export const updateDeviceLastUsed = async (
  transaction,
  deviceId,
  userId
) => {
  const result = await transaction
    .request()
    .input("DeviceId", sql.Int, deviceId)
    .input("UserId", sql.Int, userId)
    .query(`
      UPDATE dbo.UserDevices
      SET
        LastUsedAt = SYSUTCDATETIME(),
        UpdatedAt = SYSUTCDATETIME()
      WHERE DeviceId = @DeviceId
        AND UserId = @UserId
        AND Status = 'active'
    `);

  if (result.rowsAffected[0] !== 1) {
    throw new DeviceError(
      "DEVICE_NOT_AUTHORIZED",
      "Thiết bị không còn quyền chấm công."
    );
  }
};

// ========================================
// GET CURRENT DEVICE STATUS
// Read only - never register automatically.
// ========================================

export const getCurrentDeviceStatus = async (
  req
) => {
  await poolConnect;

  const userId = req.user.userId;

  const token = getDeviceToken(req);

  const device = await findDeviceByToken(
    pool,
    token
  );

  if (device) {
    if (
      Number(device.UserId) !== Number(userId)
    ) {
      return {
        isVerified: false,
        code: "DEVICE_LINKED_TO_OTHER_USER",
        message:
          "Thiết bị đã được liên kết với tài khoản khác.",
      };
    }

    return {
      isVerified:
        device.Status === "active",

      code:
        device.Status === "active"
          ? "DEVICE_VERIFIED"
          : `DEVICE_${device.Status.toUpperCase()}`,

      deviceId: device.DeviceId,

      deviceName: device.DeviceName,

      status: device.Status,

      message:
        device.Status === "active"
          ? "Thiết bị chấm công hợp lệ."
          : "Thiết bị chưa được cấp phép.",
    };
  }

  const deviceCount = await countUserDevices(
    pool,
    userId
  );

  if (deviceCount === 0) {
    return {
      isVerified: false,
      canRegister: true,
      code: "FIRST_DEVICE",
      message:
        "Thiết bị sẽ được đăng ký khi Check In hợp lệ lần đầu.",
    };
  }

  return {
    isVerified: false,
    canRegister: false,
    code: "DEVICE_NOT_AUTHORIZED",
    message:
      "Thiết bị chưa được cấp phép. Vui lòng liên hệ quản lý.",
  };
};
