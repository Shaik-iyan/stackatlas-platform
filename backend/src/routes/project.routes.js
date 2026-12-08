import express from "express";
import prisma from "../config/prisma.js";
import authMiddleware from "../middleware/auth.middleware.js";
import requireOrganizationRole from "../middleware/organization.middleware.js";

const router = express.Router();

// GET all projects belonging to an organization

router.get(
  "/:organizationId/projects",
  authMiddleware,
  requireOrganizationRole(
    "OWNER",
    "ADMIN",
    "DEVELOPER",
    "VIEWER"
  ),

  async (req, res) => {
    try {
      const projects = await prisma.project.findMany({
        where: {
          organizationId: req.params.organizationId,
        },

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
        message: "Projects retrieved successfully",
        projects,
      });

    } catch (error) {
      console.error("Get projects error:", error);

      return res.status(500).json({
        message: "Internal server error",
      });
    }
  }
);

router.post(
  "/:organizationId/projects",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  async (req, res) => {
    try {
      const { name, description } = req.body;
      const { organizationId } = req.params;

      if (!name || !name.trim()) {
        return res.status(400).json({
          message: "Project name is required",
        });
      }

      const slug = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      if (!slug) {
        return res.status(400).json({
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
          message: "Project with this name already exists",
        });
      }

      const project = await prisma.project.create({
        data: {
          name: name.trim(),
          slug,
          description,
          organizationId,
        },
      });

      return res.status(201).json({
        message: "Project created successfully",
        project,
      });

    } catch (error) {
      console.error("Create project error:", error);

      return res.status(500).json({
        message: "Internal server error",
      });
    }
  }
);

export default router;