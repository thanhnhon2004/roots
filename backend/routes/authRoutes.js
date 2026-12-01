
import express from "express";

import {
  login,
  logout,
  getMe
} from "../controllers/authController.js";

import {
  authenticateToken
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// API đăng nhập
router.post("/login", login);

// API kiểm tra phiên đăng nhập
router.get("/me", authenticateToken, getMe);

// API đăng xuất
router.post("/logout", logout);

export default router;
