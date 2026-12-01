
import sql from "mssql";
import {
  pool,
  poolConnect,
} from "../config/database.js";

// Các cột trả về cho Frontend
const RECORD_COLUMNS = `
  AttendanceId,
  UserId,
  CONVERT(char(10), WorkDate, 23) AS WorkDate,
  CheckInAt,
  CheckOutAt,
  TotalMinutes
`;

// ========================================
// CHECK IN
// ========================================

export const createCheckIn = async ({
  userId,
  location,
  network,
}) => {
  await poolConnect;

  const result = await pool
    .request()
    .input("UserId", sql.Int, userId)
    .input("Latitude", sql.Decimal(10, 7), location.latitude)
    .input("Longitude", sql.Decimal(10, 7), location.longitude)
    .input("Accuracy", sql.Float, location.accuracy)
    .input("Distance", sql.Float, location.distance)
    .input("IpAddress", sql.VarChar(45), network.ipAddress)
    .query(`
      DECLARE @Now DATETIME2(3) = SYSUTCDATETIME();

      DECLARE @WorkDate DATE =
        CAST(DATEADD(HOUR, 7, @Now) AS DATE);

      INSERT INTO dbo.AttendanceRecords (
        UserId,
        WorkDate,
        CheckInAt,
        CheckInLatitude,
        CheckInLongitude,
        CheckInAccuracy,
        CheckInDistance,
        CheckInIp
      )

      OUTPUT
        INSERTED.AttendanceId,
        INSERTED.UserId,
        CONVERT(char(10), INSERTED.WorkDate, 23)
          AS WorkDate,
        INSERTED.CheckInAt,
        INSERTED.CheckOutAt,
        INSERTED.TotalMinutes

      VALUES (
        @UserId,
        @WorkDate,
        @Now,
        @Latitude,
        @Longitude,
        @Accuracy,
        @Distance,
        @IpAddress
      );
    `);

  return result.recordset[0];
};

// ========================================
// CHECK OUT
// ========================================

export const createCheckOut = async ({
  userId,
  attendanceId,
  location,
  network,
}) => {
  await poolConnect;

  const result = await pool
    .request()
    .input("UserId", sql.Int, userId)
    .input("AttendanceId", sql.Int, attendanceId)
    .input("Latitude", sql.Decimal(10, 7), location.latitude)
    .input("Longitude", sql.Decimal(10, 7), location.longitude)
    .input("Accuracy", sql.Float, location.accuracy)
    .input("Distance", sql.Float, location.distance)
    .input("IpAddress", sql.VarChar(45), network.ipAddress)
    .query(`
      DECLARE @Now DATETIME2(3) = SYSUTCDATETIME();

      UPDATE dbo.AttendanceRecords

      SET
        CheckOutAt = @Now,
        CheckOutLatitude = @Latitude,
        CheckOutLongitude = @Longitude,
        CheckOutAccuracy = @Accuracy,
        CheckOutDistance = @Distance,
        CheckOutIp = @IpAddress,
        UpdatedAt = @Now

      OUTPUT
        INSERTED.AttendanceId,
        INSERTED.UserId,
        CONVERT(char(10), INSERTED.WorkDate, 23)
          AS WorkDate,
        INSERTED.CheckInAt,
        INSERTED.CheckOutAt,
        INSERTED.TotalMinutes

      WHERE
        UserId = @UserId
        AND AttendanceId = @AttendanceId
        AND CheckOutAt IS NULL;
    `);

  return result.recordset[0] || null;
};

// ========================================
// LẤY TRẠNG THÁI CHẤM CÔNG
// ========================================

export const getAttendanceStatus = async (userId) => {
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

export const getAttendanceHistory = async (userId) => {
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
