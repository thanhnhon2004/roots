
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import sql from "mssql";

import {
  pool,
  poolConnect
} from "../config/database.js";

// Thời hạn phiên đăng nhập: 24 giờ
const TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

// Cấu hình Cookie dùng chung
const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/"
});

// ========================================
// API ĐĂNG NHẬP
// ========================================

export const login = async (req, res) => {
  try {
    // 1. Nhận dữ liệu từ Request
    const {
      username,
      password
    } = req.body ?? {};

    // 2. Kiểm tra kiểu dữ liệu
    if (
      typeof username !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "Username hoặc password không hợp lệ"
      });
    }

    const normalizedUsername = username.trim();

    // 3. Kiểm tra dữ liệu đầu vào
    if (
      !normalizedUsername ||
      !password
    ) {
      return res.status(400).json({
        message: "Vui lòng nhập username và password"
      });
    }

    // 4. Kiểm tra độ dài
    if (
      normalizedUsername.length > 50 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        message: "Username hoặc password không hợp lệ"
      });
    }

    // 5. Kết nối Database
    await poolConnect;

    // 6. Tìm tài khoản
    const result = await pool.request()
      .input(
        "Username",
        sql.VarChar(50),
        normalizedUsername
      )
      .query(`
        SELECT
          Users.UserId,
          Users.Username,
          Users.PasswordHash,
          Users.IsActive,
          Roles.RoleName
        FROM Users
        INNER JOIN Roles
          ON Users.RoleId = Roles.RoleId
        WHERE Users.Username = @Username
      `);

    // 7. Kiểm tra tài khoản tồn tại
    if (result.recordset.length === 0) {
      return res.status(401).json({
        message: "Username hoặc password không chính xác"
      });
    }

    const user = result.recordset[0];

    // 8. Kiểm tra mật khẩu
    const isPasswordValid = await bcrypt.compare(
      password,
      user.PasswordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Username hoặc password không chính xác"
      });
    }

    // 9. Kiểm tra tài khoản hoạt động
    if (!user.IsActive) {
      return res.status(403).json({
        message: "Tài khoản đã bị khóa"
      });
    }

    // 10. Tạo JWT
    const token = jwt.sign(
      {
        userId: user.UserId,
        username: user.Username,
        role: user.RoleName
      },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "7d"
      }
    );

    // 11. Cập nhật thời gian đăng nhập
    await pool.request()
      .input("UserId", sql.Int, user.UserId)
      .query(`
        UPDATE Users
        SET LastLoginAt = SYSUTCDATETIME()
        WHERE UserId = @UserId
      `);

    // 12. Cấp JWT qua HttpOnly Cookie
    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: TOKEN_MAX_AGE
    });

    res.set("Cache-Control", "no-store");

    // 13. Trả kết quả
    return res.status(200).json({
      message: "Đăng nhập thành công",
      user: {
        userId: user.UserId,
        username: user.Username,
        role: user.RoleName
      }
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Lỗi hệ thống"
    });
  }
};

// ========================================
// API KIỂM TRA PHIÊN ĐĂNG NHẬP
// ========================================

export const getMe = (req, res) => {
  res.set("Cache-Control", "no-store");

  return res.status(200).json({
    message: "Phiên đăng nhập hợp lệ",
    user: req.user
  });
};

// ========================================
// API ĐĂNG XUẤT
// ========================================

export const logout = (req, res) => {
  try {
    // Xóa Cookie với cấu hình tương ứng
    res.clearCookie(
      "token",
      getCookieOptions()
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      message: "Đăng xuất thành công"
    });

  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      message: "Lỗi hệ thống"
    });
  }
};
