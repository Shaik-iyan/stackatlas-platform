import prisma from "../config/prisma.js";

const requireOrganizationRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const { organizationId } = req.params;
      if (!organizationId) {
        return res.status(400).json({
          success: false,
          message: "Organization id is required",
        });
      }

      // find the logged-in user's membership
      const membership = await prisma.organizationMember.findFirst({
        where: { userId: req.user.userId, organizationId:organizationId },
      });
      if (!membership) {
        return res.status(403).json({
          success: false,
          message: "You are not a member of this organization",
        });
      }

      // check the user's role in this organization
      if (!allowedRoles.includes(membership.role)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action",
        });
      }

      req.organizationMembership = membership;
      next();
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
