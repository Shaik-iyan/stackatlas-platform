import prisma from "../config/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

import { randomBytes, createHash } from "node:crypto";
import { sendPasswordResetEmail } from "../utils/email.utils.js";

import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  getRefreshCookieOptions,
  verifyRefreshToken,
  getClearRefreshCookieOptions,
} from "../utils/token.utils.js";

const hashResetToken = (token) => {
  return createHash("sha256")
    .update(token)
    .digest("hex");
};
// bcrypt only uses the first 72 BYTES of a password; anything longer is
// silently truncated (and costs extra CPU), so we reject it up front.
const MAX_PASSWORD_BYTES = 72;

// Used by login() so a request for an unknown email costs the same time as a
// request for a known email (prevents learning which emails are registered).
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("stackatlas-dummy-password", 12);

export const signup = async (req, res) => {
  try {
    const { name, email, password, organizationName } = req.body ?? {};

    // 1. Validate user details
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) {
      return res.status(400).json({
        success: false,
        message: `Password must be at most ${MAX_PASSWORD_BYTES} bytes`,
      });
    }

    // 2. Validate optional organization name
    if (
      organizationName !== undefined &&
      (typeof organizationName !== "string" || !organizationName.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Organization name must be valid",
      });
    }

    // 3. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 4. Check existing user
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // 5. Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // 6. Create user and optional organization
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          name: name.trim(),
          email: normalizedEmail,
          passwordHash,
        },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      });

      // Normal signup: no organization
      if (!organizationName) {
        return { user, organization: null, membership: null };
      }

      // Generate organization slug
      const baseSlug = organizationName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      if (!baseSlug) {
        throw new Error("Invalid organization name");
      }

      const slug = `${baseSlug}-${randomUUID().slice(0, 8)}`;

      // Create organization
      const organization = await tx.organization.create({
        data: {
          name: organizationName.trim(),
          slug,
        },
      });

      // Connect user with organization
      const membership = await tx.organizationMember.create({
        data: {
          userId: user.id,
          organizationId: organization.id,
          role: "OWNER",
        },
      });

      return { user, organization, membership };
    });

    // 7. Send response
    return res.status(201).json({
      success: true,
      message: result.organization
        ? "Account and organization created successfully"
        : "Account created successfully",
      user: result.user,
      organization: result.organization,
      membership: result.membership,
    });
  } catch (error) {
    console.error("Signup error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Email or organization identifier already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const login = async (req, res) => {
  try {
    // 1. Receive credentials
    const { email, password } = req.body ?? {};

    // 2. Validate input
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // 3. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 4. Find user in database
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
      },
    });

    // 5. Always run bcrypt (against a dummy hash if the user doesn't exist)
    //    so response time doesn't reveal whether the email is registered.
    const isPasswordValid = await bcrypt.compare(
      password,
      user ? user.passwordHash : DUMMY_PASSWORD_HASH
    );

    if (!user || !isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
// 6. Generate access token and refresh token
const accessToken = generateAccessToken(user);
const refreshToken = generateRefreshToken(user);

// 7. Hash refresh token before storing it
const refreshTokenHash = hashRefreshToken(refreshToken);

// Decode refresh token to get expiration date
const refreshTokenPayload = jwt.decode(refreshToken);

if (!refreshTokenPayload || typeof refreshTokenPayload.exp !== "number") {
  throw new Error("Could not determine refresh token expiration");
}

// 8. Create session and initial refresh token record
await prisma.session.create({
  data: {
    userId: user.id,

    // Keep the current session hash for compatibility
    refreshTokenHash,

    userAgent: req.get("user-agent") || null,
    ipAddress: req.ip || null,

    expiresAt: new Date(refreshTokenPayload.exp * 1000),

    // Store refresh token history
    refreshTokens: {
      create: {
        tokenHash: refreshTokenHash,
        expiresAt: new Date(refreshTokenPayload.exp * 1000),
      },
    },
  },
});

// 9. Store refresh token in HttpOnly cookie
res.cookie(
  "refreshToken",
  refreshToken,
  getRefreshCookieOptions()
);

    // 7. Send successful response
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token:accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const refresh = async (req, res) => {
  try {
    // 1. Read refresh token from cookie
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    // 2. Verify JWT signature and expiration
    let decoded;

    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      res.clearCookie(
        "refreshToken",
        getClearRefreshCookieOptions()
      );

      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token",
      });
    }

    // 3. Validate token payload
    if (
      !decoded ||
      decoded.tokenType !== "refresh" ||
      typeof decoded.userId !== "string"
    ) {
      res.clearCookie(
        "refreshToken",
        getClearRefreshCookieOptions()
      );

      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    // 4. Hash incoming refresh token
    const tokenHash = hashRefreshToken(refreshToken);

    // 5. Process rotation inside a transaction
    const result = await prisma.$transaction(async (tx) => {
      const now = new Date();

      // Find token history record and its session
      const tokenRecord = await tx.refreshToken.findUnique({
        where: {
          tokenHash,
        },
        include: {
          session: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      // Token does not belong to any recorded session
      if (!tokenRecord) {
        return {
          status: "INVALID",
        };
      }

      const session = tokenRecord.session;

      // Make sure token belongs to the expected user
      if (session.userId !== decoded.userId) {
        return {
          status: "INVALID",
        };
      }

      // 6. Detect refresh token reuse
      if (tokenRecord.usedAt) {
        await tx.session.updateMany({
          where: {
            id: session.id,
            revokedAt: null,
          },
          data: {
            revokedAt: now,
          },
        });

        return {
          status: "REUSED",
        };
      }

      // 7. Validate session
      if (
        session.revokedAt ||
        session.expiresAt <= now ||
        tokenRecord.expiresAt <= now
      ) {
        return {
          status: "INVALID",
        };
      }

      // 8. Atomically claim this token
      const claimed = await tx.refreshToken.updateMany({
        where: {
          id: tokenRecord.id,
          usedAt: null,
          expiresAt: {
            gt: now,
          },
        },
        data: {
          usedAt: now,
        },
      });

      // Another request may have consumed this token
      if (claimed.count !== 1) {
        await tx.session.updateMany({
          where: {
            id: session.id,
            revokedAt: null,
          },
          data: {
            revokedAt: now,
          },
        });

        return {
          status: "REUSED",
        };
      }

      // 9. Generate new tokens
      const newAccessToken = generateAccessToken(session.user);
      const newRefreshToken = generateRefreshToken(session.user);

      const newRefreshPayload = jwt.decode(newRefreshToken);

      if (
        !newRefreshPayload ||
        typeof newRefreshPayload.exp !== "number"
      ) {
        throw new Error(
          "Could not determine refresh token expiration"
        );
      }

      const newTokenHash = hashRefreshToken(newRefreshToken);

      const newExpiresAt = new Date(
        newRefreshPayload.exp * 1000
      );

      // 10. Save replacement token history
      await tx.refreshToken.create({
        data: {
          sessionId: session.id,
          tokenHash: newTokenHash,
          expiresAt: newExpiresAt,
        },
      });

      // 11. Update current session token hash
      await tx.session.update({
        where: {
          id: session.id,
        },
        data: {
          refreshTokenHash: newTokenHash,
          expiresAt: newExpiresAt,
          lastUsedAt: now,
        },
      });

      return {
        status: "SUCCESS",
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    });

    // 12. Handle transaction result
    if (result.status !== "SUCCESS") {
      res.clearCookie(
        "refreshToken",
        getClearRefreshCookieOptions()
      );

      return res.status(401).json({
        success: false,
        message:
          result.status === "REUSED"
            ? "Refresh token reuse detected. Session revoked."
            : "Session is invalid or expired",
      });
    }

    // 13. Set replacement refresh token cookie
    res.cookie(
      "refreshToken",
      result.refreshToken,
      getRefreshCookieOptions()
    );

    // 14. Return new access token
    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      token: result.accessToken,
    });

  } catch (error) {
    console.error("Refresh token error:", error);

    res.clearCookie(
      "refreshToken",
      getClearRefreshCookieOptions()
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const logout = async (req, res) => {
  try {
    // 1. Read refresh token from cookie
    const refreshToken = req.cookies?.refreshToken;

    // 2. If no token exists, clear cookie and return success
    if (!refreshToken) {
      res.clearCookie(
        "refreshToken",
        getClearRefreshCookieOptions()
      );

      return res.status(200).json({
        success: true,
        message: "Logged out successfully",
      });
    }

    // 3. Verify refresh token
    let decoded;

    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      res.clearCookie(
        "refreshToken",
        getClearRefreshCookieOptions()
      );

      return res.status(200).json({
        success: true,
        message: "Logged out successfully",
      });
    }

    // 4. Validate token payload
    if (
      !decoded ||
      decoded.tokenType !== "refresh" ||
      typeof decoded.userId !== "string"
    ) {
      res.clearCookie(
        "refreshToken",
        getClearRefreshCookieOptions()
      );

      return res.status(200).json({
        success: true,
        message: "Logged out successfully",
      });
    }

    // 5. Hash refresh token
    const refreshTokenHash = hashRefreshToken(refreshToken);

    // 6. Revoke the matching active session
    await prisma.session.updateMany({
      where: {
        refreshTokenHash,
        userId: decoded.userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    // 7. Clear refresh token cookie
    res.clearCookie(
      "refreshToken",
      getClearRefreshCookieOptions()
    );

    // 8. Send response
    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });

  } catch (error) {
    console.error("Logout error:", error);

    res.clearCookie(
      "refreshToken",
      getClearRefreshCookieOptions()
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const logoutAll = async (req, res) => {
  try {
    // 1. Get authenticated user ID
    const userId = req.user.userId;

    // 2. Revoke all active sessions
    const result = await prisma.session.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    // 3. Clear refresh token cookie
    res.clearCookie(
      "refreshToken",
      getClearRefreshCookieOptions()
    );

    // 4. Return response
    return res.status(200).json({
      success: true,
      message: "Logged out from all devices successfully",
      revokedSessions: result.count,
    });

  } catch (error) {
    console.error("Logout all error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body ?? {};

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid email is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
      select: {
        id: true,
        email: true,
      },
    });

    // Always return the same response, whether the account exists or not.
    const response = {
      success: true,
      message:
        "If an account exists with this email, a password reset link will be sent.",
    };

    if (!user) {
      return res.status(200).json(response);
    }

    // Generate a cryptographically secure token.
    const resetToken = randomBytes(32).toString("hex");

    // Store only its hash.
    const tokenHash = hashResetToken(resetToken);

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Invalidate previous unused reset tokens.
    await prisma.passwordResetToken.updateMany({
      where: {
        userId: user.id,
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    });

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    try {
      await sendPasswordResetEmail(user.email, resetToken);
    } catch (emailError) {
      console.error("Password reset email failed:", emailError);

      // Invalidate the token if the email could not be delivered.
      await prisma.passwordResetToken.updateMany({
        where: {
          tokenHash,
          usedAt: null,
        },
        data: {
          usedAt: new Date(),
        },
      });
    }

    return res.status(200).json(response);

  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body ?? {};

    if (
      typeof token !== "string" ||
      typeof newPassword !== "string" ||
      !token ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Token and new password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    if (Buffer.byteLength(newPassword, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must not exceed 72 bytes",
      });
    }

    // Hash the token received from the frontend.
    const tokenHash = hashResetToken(token);

    const passwordHash = await bcrypt.hash(newPassword, 12);

    const result = await prisma.$transaction(async (tx) => {
      const now = new Date();

      const resetRecord = await tx.passwordResetToken.findUnique({
        where: {
          tokenHash,
        },
      });

      if (
        !resetRecord ||
        resetRecord.usedAt ||
        resetRecord.expiresAt <= now
      ) {
        return false;
      }

      // Claim the token atomically to prevent concurrent reuse.
      const claimed = await tx.passwordResetToken.updateMany({
        where: {
          id: resetRecord.id,
          usedAt: null,
          expiresAt: {
            gt: now,
          },
        },
        data: {
          usedAt: now,
        },
      });

      if (claimed.count !== 1) {
        return false;
      }

      // Update the user's password.
      await tx.user.update({
        where: {
          id: resetRecord.userId,
        },
        data: {
          passwordHash,
        },
      });

      // Revoke all active sessions on all devices.
      await tx.session.updateMany({
        where: {
          userId: resetRecord.userId,
          revokedAt: null,
        },
        data: {
          revokedAt: now,
        },
      });

      return true;
    });

    if (!result) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset link",
      });
    }

    // Clear any refresh cookie belonging to the current browser.
    res.clearCookie(
      "refreshToken",
      getClearRefreshCookieOptions()
    );

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please log in again.",
    });

  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};