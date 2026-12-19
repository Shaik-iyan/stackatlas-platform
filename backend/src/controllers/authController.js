import prisma from "../config/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  getRefreshCookieOptions,
} from "../utils/token.utils.js";
import { randomUUID } from "node:crypto";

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

    // 6. Generate a short-lived access token and a long-lived refresh token.
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Store only a hash of the refresh token. Never store the raw token in the DB.
    const refreshTokenHash = hashRefreshToken(refreshToken);
    const refreshTokenPayload = jwt.decode(refreshToken);

    if (!refreshTokenPayload || typeof refreshTokenPayload.exp !== "number") {
      throw new Error("Could not determine refresh token expiration");
    }

    // Create a server-side session for this login/device.
    await prisma.session.create({
      data: {
        userId: user.id,
        refreshTokenHash,
        userAgent: req.get("user-agent") || null,
        ipAddress: req.ip || null,
        expiresAt: new Date(refreshTokenPayload.exp * 1000),
      },
    });

    // Send the refresh token only in an HttpOnly cookie.
    res.cookie("refreshToken", refreshToken, getRefreshCookieOptions());

    // 7. Send the access token and user details to the client.
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token: accessToken,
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
