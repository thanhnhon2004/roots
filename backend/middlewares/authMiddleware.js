
import jwt from "jsonwebtoken";
import sql from "mssql";

import {
  pool,
  poolConnect
} from "../config/database.js";

export const authenticateToken = async (req, res, next) => {
  // 1. Lấy JWT từ Cookie
  const token = req.cookies?.token;

  // 2. Kiểm tra Cookie tồn tại
  if (!token) {
    return res.status(401).json({
      message: "Bạn chưa đăng nhập"
    });
  }

  let decoded;

  // 3. Xác thực JWT
  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"]
      }
    );
  } catch (error) {
    return res.status(401).json({
      message: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn"
    });
  }

  try {
    // 4. Kiểm tra thông tin tài khoản hiện tại
    await poolConnect;

    const result = await pool.request()
      .input("UserId", sql.Int, decoded.userId)
      .query(`
        SELECT
          Users.UserId,
          Users.Username,
          Users.IsActive,
          Roles.RoleName
        FROM Users
        INNER JOIN Roles
          ON Users.RoleId = Roles.RoleId
        WHERE Users.UserId = @UserId
      `);

    // 5. Kiểm tra tài khoản tồn tại
    if (result.recordset.length === 0) {
      return res.status(401).json({
        message: "Tài khoản không tồn tại"
      });
    }

    const user = result.recordset[0];

    // 6. Kiểm tra tài khoản bị khóa
    if (!user.IsActive) {
      return res.status(403).json({
        message: "Tài khoản đã bị khóa"
      });
    }

    // 7. Gắn thông tin người dùng vào Request
    req.user = {
      userId: user.UserId,
      username: user.Username,
      role: user.RoleName
    };

    // 8. Cho phép xử lý tiếp
    next();

  } catch (error) {
    console.error("Authentication error:", error);

    return res.status(500).json({
      message: "Lỗi xác thực hệ thống"
    });
  }
};
