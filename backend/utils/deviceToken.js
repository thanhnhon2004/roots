
import crypto from "node:crypto";

// ========================================
// DEVICE COOKIE CONFIG
// ========================================

export const DEVICE_COOKIE_NAME =
  "roots_device_token";

const DEVICE_COOKIE_MAX_AGE =
  365 * 24 * 60 * 60 * 1000;

// ========================================
// GENERATE DEVICE TOKEN
// ========================================

export const generateDeviceToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

// ========================================
// VALIDATE DEVICE TOKEN
// ========================================

export const isValidDeviceToken = (token) => {
  return (
    typeof token === "string" &&
    /^[a-f0-9]{64}$/.test(token)
  );
};

// ========================================
// HASH DEVICE TOKEN
// ========================================

export const hashDeviceToken = (token) => {
  if (!isValidDeviceToken(token)) {
    throw new Error("Invalid device token.");
  }

  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

// ========================================
// READ DEVICE COOKIE
// ========================================

export const getDeviceToken = (req) => {
  const token =
    req.cookies?.[DEVICE_COOKIE_NAME];

  return isValidDeviceToken(token)
    ? token
    : null;
};

// ========================================
// SET DEVICE COOKIE
// ========================================

export const setDeviceCookie = (res, token) => {
  if (!isValidDeviceToken(token)) {
    throw new Error("Invalid device token.");
  }

  res.cookie(DEVICE_COOKIE_NAME, token, {
    httpOnly: true,

    secure:
      process.env.NODE_ENV === "production",

    sameSite: "strict",

    path: "/",

    maxAge: DEVICE_COOKIE_MAX_AGE,
  });
};
