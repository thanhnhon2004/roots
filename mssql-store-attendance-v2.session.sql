use StoreAttendance;

DECLARE @CheckInAt DATETIME2(3) =
    '2026-11-27 08:00:00';

DECLARE @CheckOutAt DATETIME2(3) =
    '2026-11-27 17:30:00';

SELECT
    @CheckInAt AS CheckInAt,

    @CheckOutAt AS CheckOutAt,

    DATEDIFF_BIG(
        SECOND,
        @CheckInAt,
        @CheckOutAt
    ) / 60.0 AS TotalMinutes,

    DATEDIFF_BIG(
        SECOND,
        @CheckInAt,
        @CheckOutAt
    ) / 3600.0 AS TotalHours;
