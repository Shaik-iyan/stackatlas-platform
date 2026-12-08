import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";

import requireOrganizationRole from "../middleware/organization.middleware.js";

import {
  getProjects,
  getProjectById,
  createProject,
} from "../controllers/project.controller.js";

const router = express.Router();

// GET all projects
router.get(
  "/:organizationId/projects",
  authMiddleware,
  requireOrganizationRole(
    "OWNER",
    "ADMIN",
    "DEVELOPER",
    "VIEWER"
  ),
  getProjects
);

// GET one project by ID
router.get(
  "/:organizationId/projects/:projectId",
  authMiddleware,
  requireOrganizationRole(
    "OWNER",
    "ADMIN",
    "DEVELOPER",
    "VIEWER"
  ),
  getProjectById
);

// CREATE project
router.post(
  "/:organizationId/projects",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  createProject
);

export default router;