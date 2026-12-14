import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import requireOrganizationRole from "../middleware/organization.middleware.js";

import {
  createRepository,
  getRepositories,
} from "../controllers/repository.controller.js";

const router = express.Router();

// Create repository
router.post(
  "/:organizationId/projects/:projectId/repositories",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  createRepository
);

// Get all repositories belonging to a project
router.get(
  "/:organizationId/projects/:projectId/repositories",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN", "DEVELOPER", "VIEWER"),
  getRepositories
);
export default router;