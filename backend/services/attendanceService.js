
import sql from "mssql";

import {
  pool,
  poolConnect,
} from "../config/database.js";

import {
  DeviceError,
  resolveAttendanceDevice,
  updateDeviceLastUsed,
} from "./deviceService.js";

// ========================================
// RECORD COLUMNS
// ========================================

const RECORD_COLUMNS = `
  AttendanceId,
  UserId,
  CONVERT(char(10), WorkDate, 23) AS WorkDate,
  CheckInAt,
  CheckOutAt,
  TotalMinutes,
  CheckInDeviceId,
  CheckOutDeviceId
`;

// ========================================
// SQL TRANSACTION HELPER
// ========================================

const runTransaction = async (callback) => {
  await poolConnect;

  const transaction = new sql.Transaction(pool);

  let rolledBack = false;

  transaction.on("rollback", () => {
    rolledBack = true;
  });

  await transaction.begin(
    sql.ISOLATION_LEVEL.READ_COMMITTED
  );

  try {
    const result = await callback(transaction);

    await transaction.commit();

    return result;

  } catch (error) {
    if (!rolledBack) {
      try {
        await transaction.rollback();

      } catch (rollbackError) {
        console.error(
          "Transaction rollback error:",
          rollbackError
        );
      }
    }

    throw error;
  }
};

// ========================================
// CHECK IN
// ========================================

export const createCheckIn = async ({
  req,
  location,
  network,
}) => {
  const userId = req.user.userId;

  return runTransaction(async (transaction) => {

    // 1. Xác thực hoặc đăng ký thiết bị
    const deviceResult =
      await resolveAttendanceDevice(
        transaction,
        req,
        {
          allowRegistration: true,
        }
      );

    const deviceId =
      deviceResult.device.DeviceId;

    // 2. Ghi nhận Check In
    const result = await transaction
      .request()
      .input(
        "UserId",
        sql.Int,
        userId
      )
      .input(
        "DeviceId",
        sql.Int,
        deviceId
      )
      .input(
        "Latitude",
        sql.Decimal(10, 7),
        location.latitude
      )
      .input(
        "Longitude",
        sql.Decimal(10, 7),
        location.longitude
      )
      .input(
        "Accuracy",
        sql.Float,
        location.accuracy
      )
      .input(
        "Distance",
        sql.Float,
        location.distance
      )
      .input(
        "IpAddress",
        sql.VarChar(45),
        network.ipAddress
      )
      .query(`
        DECLARE @Now DATETIME2(3) =
          SYSUTCDATETIME();

        DECLARE @WorkDate DATE =
          CAST(
            DATEADD(HOUR, 7, @Now)
            AS DATE
          );

        INSERT INTO dbo.AttendanceRecords (
          UserId,
          WorkDate,
          CheckInAt,
          CheckInLatitude,
          CheckInLongitude,
          CheckInAccuracy,
          CheckInDistance,
          CheckInIp,
          CheckInDeviceId
        )

        OUTPUT
          INSERTED.AttendanceId,
          INSERTED.UserId,
          CONVERT(
            char(10),
            INSERTED.WorkDate,
            23
          ) AS WorkDate,
          INSERTED.CheckInAt,
          INSERTED.CheckOutAt,
          INSERTED.TotalMinutes,
          INSERTED.CheckInDeviceId,
          INSERTED.CheckOutDeviceId

        VALUES (
          @UserId,
          @WorkDate,
          @Now,
          @Latitude,
          @Longitude,
          @Accuracy,
          @Distance,
          @IpAddress,
          @DeviceId
        );
      `);

    const record = result.recordset[0];

    // 3. Cập nhật lần sử dụng thiết bị gần nhất
    await updateDeviceLastUsed(
      transaction,
      deviceId,
      userId
    );

    // 4. Trả dữ liệu sau khi Transaction commit
    return {
      record,

      device: deviceResult.device,

      newToken: deviceResult.newToken,

      isNewDevice: deviceResult.isNewDevice,
    };
  });
};

// ========================================
// CHECK OUT
// ========================================

export const createCheckOut = async ({
  req,
  attendanceId,
  location,
  network,
}) => {
  const userId = req.user.userId;

  return runTransaction(async (transaction) => {

    // 1. Kiểm tra thiết bị đã được cấp phép
    const deviceResult =
      await resolveAttendanceDevice(
        transaction,
        req,
        {
          allowRegistration: false,
        }
      );

    const deviceId =
      deviceResult.device.DeviceId;

    // 2. Cập nhật Check Out
    const result = await transaction
      .request()
      .input(
        "UserId",
        sql.Int,
        userId
      )
      .input(
        "AttendanceId",
        sql.Int,
        attendanceId
      )
      .input(
        "DeviceId",
        sql.Int,
        deviceId
      )
      .input(
        "Latitude",
        sql.Decimal(10, 7),
        location.latitude
      )
      .input(
        "Longitude",
        sql.Decimal(10, 7),
        location.longitude
      )
      .input(
        "Accuracy",
        sql.Float,
        location.accuracy
      )
      .input(
        "Distance",
        sql.Float,
        location.distance
      )
      .input(
        "IpAddress",
        sql.VarChar(45),
        network.ipAddress
      )
      .query(`
        DECLARE @Now DATETIME2(3) =
          SYSUTCDATETIME();

        UPDATE dbo.AttendanceRecords

        SET
          CheckOutAt = @Now,
          CheckOutLatitude = @Latitude,
          CheckOutLongitude = @Longitude,
          CheckOutAccuracy = @Accuracy,
          CheckOutDistance = @Distance,
          CheckOutIp = @IpAddress,
          CheckOutDeviceId = @DeviceId,
          UpdatedAt = @Now

        OUTPUT
          INSERTED.AttendanceId,
          INSERTED.UserId,
          CONVERT(
            char(10),
            INSERTED.WorkDate,
            23
          ) AS WorkDate,
          INSERTED.CheckInAt,
          INSERTED.CheckOutAt,
          INSERTED.TotalMinutes,
          INSERTED.CheckInDeviceId,
          INSERTED.CheckOutDeviceId

        WHERE
          UserId = @UserId
          AND AttendanceId = @AttendanceId
          AND CheckOutAt IS NULL;
      `);

    const record =
      result.recordset[0] || null;

    if (!record) {
      throw new DeviceError(
        "ATTENDANCE_NOT_OPEN",
        "Không tìm thấy ca đang làm việc hoặc ca đã Check Out.",
        409
      );
    }

    // 3. Cập nhật lần sử dụng thiết bị gần nhất
    await updateDeviceLastUsed(
      transaction,
      deviceId,
      userId
    );

    return {
      record,

      device: deviceResult.device,

      newToken: null,

      isNewDevice: false,
    };
  });
};

// ========================================
// LẤY TRẠNG THÁI CHẤM CÔNG
// ========================================

export const getAttendanceStatus = async (
  userId
) => {
  await poolConnect;

  const result = await pool
    .request()
    .input("UserId", sql.Int, userId)
    .query(`
      DECLARE @Today DATE =
        CAST(
          DATEADD(HOUR, 7, SYSUTCDATETIME())
          AS DATE
        );

      SELECT TOP (1)
        ${RECORD_COLUMNS}

      FROM dbo.AttendanceRecords

      WHERE UserId = @UserId
        AND (
          WorkDate = @Today
          OR CheckOutAt IS NULL
        )

      ORDER BY
        CASE WHEN CheckOutAt IS NULL
          THEN 0 ELSE 1 END,
        CheckInAt DESC;
    `);

  return result.recordset[0] || null;
};

// ========================================
// LẤY LỊCH SỬ CHẤM CÔNG
// ========================================

export const getAttendanceHistory = async (
  userId
) => {
  await poolConnect;

  const result = await pool
    .request()
    .input("UserId", sql.Int, userId)
    .query(`
      SELECT TOP (30)
        ${RECORD_COLUMNS}

      FROM dbo.AttendanceRecords

      WHERE UserId = @UserId

      ORDER BY
        WorkDate DESC,
        AttendanceId DESC;
    `);

  return result.recordset;
};
