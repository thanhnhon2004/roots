-- =============================================
-- DATABASE: StoreAttendance
-- PROJECT: Store Attendance System
-- =============================================

-- PHẦN 1: TẠO DATABASE
-- =============================================

-- tạo bảng roles
-- ==============================================
USE StoreAttendance;
GO
select *
from roles;

CREATE TABLE Roles (
    RoleId INT IDENTITY(1,1) PRIMARY KEY,
    RoleName VARCHAR(50) NOT NULL UNIQUE,
    Descripttion NVARCHAR(255),
    CreatedAt DATETIME2 NOT NULL
        DEFAULT SYSUTCDATETIME()
);
GO


--  thêm dữ liệu mẫu :
INSERT INTO Roles (RoleName, Descripttion)
VALUES
    ('Admin', N'Quản trị hệ thống'),
    ('Manager', N'Quản lý cửa hàng'),
    ('Employee', N'Nhân viên');



-- =============================================

-- tạo bảng Users

-- ==============================================
CREATE TABLE Users (
    UserId INT IDENTITY(1,1) PRIMARY KEY,

    RoleId INT NOT NULL,

    Username VARCHAR(50) NOT NULL UNIQUE,

    PasswordHash VARCHAR(255) NOT NULL,

    IsActive BIT NOT NULL DEFAULT 1,

    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),

    UpdatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),

    LastLoginAt DATETIME2 NULL,

    CONSTRAINT FK_Users_Roles
        FOREIGN KEY (RoleId)
        REFERENCES Roles(RoleId)
);

SELECT
    Users.UserId,
    Users.Username,
    Users.PasswordHash,
    Users.IsActive,
    Roles.RoleName
FROM Users
INNER JOIN Roles
    ON Users.RoleId = Roles.RoleId;