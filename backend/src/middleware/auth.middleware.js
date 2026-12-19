import jwt from "jsonwebtoken";
import env from "../config/env.js";

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Accept exactly one Bearer token; reject malformed or ambiguous headers.
  const match =
    typeof authHeader === "string" &&
    authHeader.match(/^Bearer\s+([^\s]+)$/i);

  if (!match) {
    return res.status(401).json({
      success: false,
      message: "Authentication token required",
    });
  }

  try {
    const decoded = jwt.verify(match[1], env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    // A valid signature is not enough: downstream authorization relies on
    // a stable user identifier, so reject tokens without the required claim.
    if (
      !decoded ||
      typeof decoded !== "object" ||
      typeof decoded.userId !== "string" ||
      decoded.userId.trim().length === 0
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }

    req.user = {
      userId: decoded.userId,
      email: typeof decoded.email === "string" ? decoded.email : null,
    };

    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

export default authMiddleware;
