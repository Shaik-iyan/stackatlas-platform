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


/* ADD EXISTING USER TO ORGANIZATION */
router.post(
  "/:organizationId/members",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  async (req, res) => {
    try {
      const { organizationId } = req.params;
      const { email, role } = req.body;

      // Validate email
      if (!email || typeof email !== "string") {
        return res.status(400).json({
          success: false,
          message: "Email is required",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid email",
        });
      }

      // Validate role
      const allowedRoles = ["ADMIN", "DEVELOPER", "VIEWER"];

      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role. Allowed roles: ADMIN, DEVELOPER, VIEWER",
        });
      }

      // Find existing user
      const user = await prisma.user.findUnique({
        where: {
          email: normalizedEmail,
        },
        select: {
          id: true,
          name: true,
          email: true,
        },
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found. They must register first.",
        });
      }

      // Check whether user is already a member
      const existingMembership =
        await prisma.organizationMember.findUnique({
          where: {
            userId_organizationId: {
              userId: user.id,
              organizationId,
            },
          },
        });

      if (existingMembership) {
        return res.status(409).json({
          success: false,
          message: "User is already a member of this organization",
        });
      }

      // Create organization membership
      const membership = await prisma.organizationMember.create({
        data: {
          userId: user.id,
          organizationId,
          role,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      return res.status(201).json({
        success: true,
        message: "Member added successfully",
        member: {
          id: membership.id,
          userId: membership.userId,
          organizationId: membership.organizationId,
          name: membership.user.name,
          email: membership.user.email,
          role: membership.role,
          joinedAt: membership.joinedAt,
        },
      });
    } catch (error) {
      console.error("Add organization member error:", error);

      if (error.code === "P2002") {
        return res.status(409).json({
          success: false,
          message: "User is already a member of this organization",
        });
      }

      return res.status(500).json({
        success: false,
        message: "Failed to add organization member",
      });
    }
  }
);


/* GET ORGANIZATION MEMBERS */
router.get(
  "/:organizationId/members",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN", "DEVELOPER", "VIEWER"),
  async (req, res) => {
    try {
      const { organizationId } = req.params;

      // Get all members of this organization
      const members = await prisma.organizationMember.findMany({
        where: {
          organizationId: organizationId,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          joinedAt: "asc",
        },
      });

      return res.status(200).json({
        success: true,
        totalMembers: members.length,
        members: members.map((member) => ({
          id: member.id,
          userId: member.userId,
          name: member.user.name,
          email: member.user.email,
          role: member.role,
          joinedAt: member.joinedAt,
        })),
      });
    } catch (error) {
      console.error("Get organization members error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to retrieve organization members",
      });
    }
  }
);

// UPDATE ORGANIZATION MEMBER ROLE
router.patch(
  "/:organizationId/members/:memberId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  async (req, res) => {
    try {
      const { organizationId, memberId } = req.params;
      const { role } = req.body;

      const allowedRoles = ["ADMIN", "DEVELOPER", "VIEWER"];

      // Validate role
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role",
        });
      }

      // Find member inside this organization
      const member = await prisma.organizationMember.findFirst({
        where: {
          id: memberId,
          organizationId,
        },
      });

      if (!member) {
        return res.status(404).json({
          success: false,
          message: "Member not found",
        });
      }

      // Protect organization OWNER
      if (member.role === "OWNER") {
        return res.status(403).json({
          success: false,
          message: "Cannot change OWNER role",
        });
      }

      // ADMIN cannot manage another ADMIN
      if (
        req.organizationMembership.role === "ADMIN" &&
        member.role === "ADMIN"
      ) {
        return res.status(403).json({
          success: false,
          message: "ADMIN cannot modify another ADMIN",
        });
      }

      // Update role
      const updatedMember = await prisma.organizationMember.update({
        where: {
          id: memberId,
        },
        data: {
          role,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      return res.status(200).json({
        success: true,
        message: "Member role updated successfully",
        member: {
          id: updatedMember.id,
          userId: updatedMember.userId,
          name: updatedMember.user.name,
          email: updatedMember.user.email,
          role: updatedMember.role,
        },
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Failed to update member role",
      });
    }
  }
);

// REMOVE ORGANIZATION MEMBER
router.delete(
  "/:organizationId/members/:memberId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  async (req, res) => {
    try {
      const { organizationId, memberId } = req.params;

      // Find member
      const member = await prisma.organizationMember.findFirst({
        where: {
          id: memberId,
          organizationId,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      if (!member) {
        return res.status(404).json({
          success: false,
          message: "Member not found",
        });
      }

      // Protect OWNER
      if (member.role === "OWNER") {
        return res.status(403).json({
          success: false,
          message: "Cannot remove organization OWNER",
        });
      }

      // ADMIN cannot remove another ADMIN
      if (
        req.organizationMembership.role === "ADMIN" &&
        member.role === "ADMIN"
      ) {
        return res.status(403).json({
          success: false,
          message: "ADMIN cannot remove another ADMIN",
        });
      }

      // Remove membership only
    await prisma.$transaction([
  prisma.teamMember.deleteMany({
    where: { userId: member.userId, team: { organizationId } },
  }),
  prisma.organizationMember.delete({ where: { id: memberId } }),
]);

      return res.status(200).json({
        success: true,
        message: "Member removed successfully",
        removedMember: {
          id: member.id,
          name: member.user.name,
          email: member.user.email,
        },
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Failed to remove member",
      });
    }
  }
);
export default router;
