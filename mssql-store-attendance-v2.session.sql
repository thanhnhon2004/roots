use StoreAttendance;

SELECT
    DeviceId,
    UserId,
    DeviceName,
    Browser,
    OperatingSystem,
    Status,
    RegisteredAt,
    LastUsedAt
FROM dbo.UserDevices
ORDER BY DeviceId DESC;
SET XACT_ABORT ON;

BEGIN TRANSACTION;

-- Add Check In Device

IF COL_LENGTH(
    'dbo.AttendanceRecords',
    'CheckInDeviceId'
) IS NULL
BEGIN
    ALTER TABLE dbo.AttendanceRecords
    ADD CheckInDeviceId INT NULL;
END;

-- Add Check Out Device

IF COL_LENGTH(
    'dbo.AttendanceRecords',
    'CheckOutDeviceId'
) IS NULL
BEGIN
    ALTER TABLE dbo.AttendanceRecords
    ADD CheckOutDeviceId INT NULL;
END;

-- Foreign Key: Check In Device

IF NOT EXISTS (
    SELECT 1
    FROM sys.foreign_keys
    WHERE name = 'FK_Attendance_CheckInDevice'
      AND parent_object_id =
          OBJECT_ID('dbo.AttendanceRecords')
)
BEGIN
    ALTER TABLE dbo.AttendanceRecords
    ADD CONSTRAINT FK_Attendance_CheckInDevice
        FOREIGN KEY (UserId, CheckInDeviceId)
        REFERENCES dbo.UserDevices(UserId, DeviceId);
END;

-- Foreign Key: Check Out Device

IF NOT EXISTS (
    SELECT 1
    FROM sys.foreign_keys
    WHERE name = 'FK_Attendance_CheckOutDevice'
      AND parent_object_id =
          OBJECT_ID('dbo.AttendanceRecords')
)
BEGIN
    ALTER TABLE dbo.AttendanceRecords
    ADD CONSTRAINT FK_Attendance_CheckOutDevice
        FOREIGN KEY (UserId, CheckOutDeviceId)
        REFERENCES dbo.UserDevices(UserId, DeviceId);
END;

COMMIT TRANSACTION;

PRINT 'AttendanceRecords updated successfully.';

