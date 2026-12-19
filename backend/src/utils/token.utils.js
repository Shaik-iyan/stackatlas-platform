import jwt from "jsonwebtoken";
import crypto from "crypto";
import env from "../config/env.js";

// Generate short-lived access token
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      tokenType: "access",
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN,
      algorithm: "HS256",
    }
  );
};

// Generate long-lived refresh token
export const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      tokenType: "refresh",
    },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
      algorithm: "HS256",
    }
  );
};

// Verify refresh token
export const verifyRefreshToken = (token) => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET, {
    algorithms: ["HS256"],
  });
};

// Hash refresh token before saving it in database
export const hashRefreshToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

// Refresh token cookie configuration
export const getRefreshCookieOptions = () => {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};

// Clear refresh token cookie
export const getClearRefreshCookieOptions = () => {
  const {
    httpOnly,
    secure,
    sameSite,
    path,
  } = getRefreshCookieOptions();

  return {
    httpOnly,
    secure,
    sameSite,
    path,
  };
};