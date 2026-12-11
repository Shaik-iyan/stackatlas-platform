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


const MAX_NAME_LENGTH = 100;

// POST - Create an organization
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name } = req.body ?? {};

    // 1. Validate organization name
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Organization name is required",
      });
    }

    const trimmedName = name.trim();

    if (trimmedName.length > MAX_NAME_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Organization name must be at most ${MAX_NAME_LENGTH} characters`,
      });
    }

    // 2. Generate slug
    const slug = trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Invalid organization name",
      });
    }

    // 3. Create organization and owner membership
    const result = await prisma.$transaction(async (tx) => {

      const organization = await tx.organization.create({
        data: {
          name: trimmedName,
          slug,
        },
      });

      const membership = await tx.organizationMember.create({
        data: {
          userId: req.user.userId,
          organizationId: organization.id,
          role: "OWNER",
        },
        select: {
          id: true,
          role: true,
          joinedAt: true,
        },
      });

      return { organization, membership };
    });

    // 4. Send response
    return res.status(201).json({
      success: true,
      message: "Organization created successfully",
      organization: result.organization,
      membership: result.membership,
    });

  } catch (error) {

    // Duplicate slug
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "An organization with this name already exists",
      });
    }

    console.error("Create organization error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});



// PATCH - Update organization
router.patch(
  "/:organizationId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  async (req, res) => {
    try {
      const { organizationId } = req.params;
      const { name } = req.body ?? {};

      // 1. Check whether name was provided
      if (name === undefined) {
        return res.status(400).json({
          success: false,
          message: "Provide organization name to update",
        });
      }

      // 2. Validate name
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Organization name must be a non-empty string",
        });
      }

      const trimmedName = name.trim();

      if (trimmedName.length > MAX_NAME_LENGTH) {
        return res.status(400).json({
          success: false,
          message: `Organization name must be at most ${MAX_NAME_LENGTH} characters`,
        });
      }

      // 3. Generate updated slug
      const slug = trimmedName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      if (!slug) {
        return res.status(400).json({
          success: false,
          message: "Invalid organization name",
        });
      }

      // 4. Check organization exists
      const existingOrganization =
        await prisma.organization.findUnique({
          where: {
            id: organizationId,
          },
        });

      if (!existingOrganization) {
        return res.status(404).json({
          success: false,
          message: "Organization not found",
        });
      }

      // 5. Update organization
      const updatedOrganization =
        await prisma.organization.update({
          where: {
            id: organizationId,
          },
          data: {
            name: trimmedName,
            slug,
          },
          select: {
            id: true,
            name: true,
            slug: true,
            updatedAt: true,
          },
        });

      // 6. Send response
      return res.status(200).json({
        success: true,
        message: "Organization updated successfully",
        organization: updatedOrganization,
      });

    } catch (error) {

      // Duplicate slug
      if (error.code === "P2002") {
        return res.status(409).json({
          success: false,
          message: "An organization with this name already exists",
        });
      }

      console.error("Update organization error:", error);

      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
);


// DELETE ORGANIZATION
router.delete(
  "/:organizationId",
  authMiddleware,
  requireOrganizationRole("OWNER"),
  async (req, res) => {
    try {
      const { organizationId } = req.params;

      // Check whether organization exists
      const organization = await prisma.organization.findUnique({
        where: {
          id: organizationId,
        },
        select: {
          id: true,
          name: true,
          slug: true,
        },
      });

      if (!organization) {
        return res.status(404).json({
          success: false,
          message: "Organization not found",
        });
      }

      // Delete organization
      await prisma.organization.delete({
        where: {
          id: organizationId,
        },
      });

      return res.status(200).json({
        success: true,
        message: "Organization deleted successfully",
        organization: {
          id: organization.id,
          name: organization.name,
          slug: organization.slug,
        },
      });
    } catch (error) {
      console.error("Delete organization error:", error);

      if (error.code === "P2025") {
        return res.status(404).json({
          success: false,
          message: "Organization not found",
        });
      }

      return res.status(500).json({
        success: false,
        message: "Failed to delete organization",
      });
    }
  }
);

export default router;
