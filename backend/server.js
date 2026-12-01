
import "dotenv/config";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import {
  pool,
  poolConnect,
} from "./config/database.js";

import authRoutes from "./routes/authRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";

// ========================================
// SERVER CONFIG
// ========================================

const app = express();

const PORT = Number(process.env.PORT || 2004);

const HOST = process.env.HOST || "127.0.0.1";

const isProduction =
  process.env.NODE_ENV === "production";

// ========================================
// VALIDATE CONFIG
// ========================================

if (!process.env.JWT_SECRET) {
  throw new Error(
    "JWT_SECRET chưa được cấu hình."
  );
}

// ========================================
// MIDDLEWARE
// ========================================

app.disable("x-powered-by");

// Không sử dụng Proxy
app.set("trust proxy", false);

// Cho phép Frontend Localhost gọi Backend
app.use(
  cors({
    origin: "http://localhost:5173",

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// Đọc JSON Request
app.use(
  express.json({
    limit: "100kb",
  })
);

// Đọc JWT Cookie
app.use(cookieParser());

// Không lưu cache dữ liệu API
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// ========================================
// ROOT API
// ========================================

app.get("/", (req, res) => {
  return res.status(200).json({
    message: "ROOTS Attendance API",
  });
});

// ========================================
// HEALTH CHECK
// ========================================

app.get("/api/health", (req, res) => {
  return res.status(200).json({
    status: "ok",
  });
});

// ========================================
// DATABASE TEST
// ========================================

if (!isProduction) {
  app.get("/api/db-test", async (req, res) => {
    try {
      await poolConnect;

      const result = await pool.request().query(`
        SELECT
          DB_NAME() AS DatabaseName,
          GETDATE() AS ServerTime
      `);

      return res.status(200).json({
        message: "Kết nối Database thành công.",
        data: result.recordset[0],
      });

    } catch (error) {
      console.error(
        "Database test error:",
        error
      );

      return res.status(500).json({
        message: "Không thể kết nối Database.",
      });
    }
  });
}

// ========================================
// API ROUTES
// ========================================

// Authentication
app.use("/api/auth", authRoutes);

// Attendance
app.use("/api/attendance", attendanceRoutes);

// ========================================
// NOT FOUND
// ========================================

app.use((req, res) => {
  return res.status(404).json({
    message: "API không tồn tại.",
  });
});

// ========================================
// START SERVER
// ========================================

const startServer = async () => {
  try {
    await poolConnect;

    console.log(
      "SQL Server connected successfully."
    );

    app.listen(PORT, HOST, () => {
      console.log(
        `Server running at http://${HOST}:${PORT}`
      );

      console.log(
        `Environment: ${process.env.NODE_ENV}`
      );

      console.log(
        "ROOTS Attendance Backend is ready."
      );
    });

  } catch (error) {
    console.error(
      "Server startup error:",
      error
    );

    process.exit(1);
  }
};

startServer();
