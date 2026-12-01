
import express from "express";

import {
  verifyAttendance,
  checkIn,
  checkOut,
  getStatus,
  getHistory,
} from "../controllers/attendanceController.js";

import {
  authenticateToken,
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Tất cả API chấm công yêu cầu đăng nhập
router.use(authenticateToken);

// Kiểm tra điều kiện GPS và mạng
router.post("/verify", verifyAttendance);

// Check In chính thức
router.post("/check-in", checkIn);

// Check Out chính thức
router.post("/check-out", checkOut);

// Trạng thái chấm công hiện tại
router.get("/status", getStatus);

// Lịch sử chấm công
router.get("/history", getHistory);

export default router;
