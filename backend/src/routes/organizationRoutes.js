import express from "express";
import prisma from "../config/prisma.js";
import authMiddleware from "../middleware/auth.middleware.js";
import requireOrganizationRole from "../middleware/organization.middleware.js";

const router = express.Router();

// GET all organizations the logged-in user belongs to
router.get("/", authMiddleware, async (req, res) => {
  try {
    const memberships = await prisma.organizationMember.findMany({
      where: {
        userId: req.user.userId,
      },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
            createdAt: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: "Organizations retrieved successfully",
      organizations: memberships.map((membership) => ({
        ...membership.organization,
        role: membership.role,
      })),
    });
  } catch (error) {
    console.error("Get organizations error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// GET one organization (with its projects)
router.get(
  "/:organizationId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN", "DEVELOPER", "VIEWER"),
  async (req, res) => {
    try {
      const organization = await prisma.organization.findUnique({
        where: {
          id: req.params.organizationId,
        },
        select: {
          id: true,
          name: true,
          slug: true,
          projects: {
            select: {
              id: true,
              name: true,
              slug: true,
              description: true,
              createdAt: true,
            },
          },
        },
      });

      if (!organization) {
        return res.status(404).json({
          success: false,
          message: "Organization not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Organization retrieved successfully",
        organization,
        role: req.organizationMembership.role,
      });
    } catch (error) {
      console.error("Organization error:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
);

export default router;
