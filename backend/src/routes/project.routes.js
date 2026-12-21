import express from "express";
import prisma from "../config/prisma.js";
import authMiddleware from "../middleware/auth.middleware.js";
import requireOrganizationRole from "../middleware/organization.middleware.js";

const router = express.Router();

const MAX_NAME_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 1000;

// NOTE for future nested routes (services, environments, monitors...):
// Always scope a record lookup to the organization from the URL.

router.get(
  "/:organizationId/projects",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN", "DEVELOPER", "VIEWER"),
  async (req, res) => {
    try {
      const projects = await prisma.project.findMany({
        where: { organizationId: req.params.organizationId },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          organizationId: true,
          createdAt: true,
        },
      });

      return res.status(200).json({
        success: true,
        message: "Projects retrieved successfully",
        projects,
      });
    } catch (error) {
      console.error("Get projects error:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
);

// Create a project in an organization.
router.post(
  "/:organizationId/projects",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  async (req, res) => {
    try {
      const { name, description } = req.body ?? {};
      const { organizationId } = req.params;

      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Project name is required",
        });
      }

      if (name.trim().length > MAX_NAME_LENGTH) {
        return res.status(400).json({
          success: false,
          message: `Project name must be at most ${MAX_NAME_LENGTH} characters`,
        });
      }

      if (
        description !== undefined &&
        description !== null &&
        typeof description !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Description must be a string",
        });
      }

      if (description && description.length > MAX_DESCRIPTION_LENGTH) {
        return res.status(400).json({
          success: false,
          message: `Description must be at most ${MAX_DESCRIPTION_LENGTH} characters`,
        });
      }

      const slug = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      if (!slug) {
        return res.status(400).json({
          success: false,
          message: "Invalid project name",
        });
      }

      const existingProject = await prisma.project.findUnique({
        where: {
          organizationId_slug: {
            organizationId,
            slug,
          },
        },
      });

      if (existingProject) {
        return res.status(409).json({
          success: false,
          message: "Project with this name already exists",
        });
      }

      const project = await prisma.project.create({
        data: {
          name: name.trim(),
          slug,
          description: description?.trim() || null,
          organizationId,
        },
      });

      return res.status(201).json({
        success: true,
        message: "Project created successfully",
        project,
      });
    } catch (error) {
      if (error.code === "P2002") {
        return res.status(409).json({
          success: false,
          message: "Project with this name already exists",
        });
      }

      console.error("Create project error:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
);

// Update a project. Name and description can be updated independently.
router.patch(
  "/:organizationId/projects/:projectId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  async (req, res) => {
    try {
      const { organizationId, projectId } = req.params;
      const { name, description } = req.body ?? {};

      if (name === undefined && description === undefined) {
        return res.status(400).json({
          success: false,
          message: "Provide at least one field to update",
        });
      }

      if (name !== undefined) {
        if (typeof name !== "string" || !name.trim()) {
          return res.status(400).json({
            success: false,
            message: "Project name must be a non-empty string",
          });
        }

        if (name.trim().length > MAX_NAME_LENGTH) {
          return res.status(400).json({
            success: false,
            message: `Project name must be at most ${MAX_NAME_LENGTH} characters`,
          });
        }
      }

      if (
        description !== undefined &&
        description !== null &&
        typeof description !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Description must be a string",
        });
      }

      if (
        typeof description === "string" &&
        description.length > MAX_DESCRIPTION_LENGTH
      ) {
        return res.status(400).json({
          success: false,
          message: `Description must be at most ${MAX_DESCRIPTION_LENGTH} characters`,
        });
      }

      const existingProject = await prisma.project.findFirst({
        where: { id: projectId, organizationId },
      });

      if (!existingProject) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      const updateData = {};

      if (name !== undefined) {
        const slug = name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");

        if (!slug) {
          return res.status(400).json({
            success: false,
            message: "Invalid project name",
          });
        }

        updateData.name = name.trim();
        updateData.slug = slug;
      }

      if (description !== undefined) {
        updateData.description = description?.trim() || null;
      }

      const updatedProject = await prisma.project.update({
        where: { id: projectId },
        data: updateData,
      });

      return res.status(200).json({
        success: true,
        message: "Project updated successfully",
        project: updatedProject,
      });
    } catch (error) {
      if (error.code === "P2002") {
        return res.status(409).json({
          success: false,
          message: "Project with this name already exists",
        });
      }

      console.error("Update project error:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
);

// Delete a project.
router.delete(
  "/:organizationId/projects/:projectId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  async (req, res) => {
    try {
      const { organizationId, projectId } = req.params;

      const existingProject = await prisma.project.findFirst({
        where: { id: projectId, organizationId },
      });

      if (!existingProject) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      await prisma.project.delete({ where: { id: projectId } });

      return res.status(200).json({
        success: true,
        message: "Project deleted successfully",
      });
    } catch (error) {
      console.error("Delete project error:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
);

export default router;
