import prisma from "../config/prisma.js";

const VALID_ROLES = new Set(["OWNER", "ADMIN", "DEVELOPER", "VIEWER"]);

const requireOrganizationRole = (...allowedRoles) => {
  const invalidRoles = allowedRoles.filter((role) => !VALID_ROLES.has(role));
  if (invalidRoles.length > 0) {
    throw new Error(`Invalid organization role configuration: ${invalidRoles.join(", ")}`);
  }

  return async (req, res, next) => {
    try {
      const { organizationId } = req.params ?? {};

      if (!req.user?.userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      if (typeof organizationId !== "string" || !organizationId.trim()) {
        return res.status(400).json({
          success: false,
          message: "Organization id is required",
        });
      }

      const membership = await prisma.organizationMember.findUnique({
        where: {
          userId_organizationId: {
            userId: req.user.userId,
            organizationId,
          },
        },
      });

      if (!membership) {
        return res.status(403).json({
          success: false,
          message: "You are not a member of this organization",
        });
      }

      if (!VALID_ROLES.has(membership.role) || !allowedRoles.includes(membership.role)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action",
        });
      }

      req.organizationMembership = membership;
      req.organizationId = organizationId;
      return next();
    } catch (error) {
      console.error("Organization authorization error:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  };
};

export default requireOrganizationRole;
