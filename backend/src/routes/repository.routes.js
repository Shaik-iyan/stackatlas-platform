import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import requireOrganizationRole from "../middleware/organization.middleware.js";

import {
  createRepository,
  getRepositories,
  getRepositoryById,
  updateRepository,
   deleteRepository,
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

// Get a single repository
router.get(
  "/:organizationId/projects/:projectId/repositories/:repositoryId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN", "DEVELOPER", "VIEWER"),
  getRepositoryById
);

// Update repository
router.patch(
  "/:organizationId/projects/:projectId/repositories/:repositoryId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  updateRepository
);

// DELETE REPOSITORY
router.delete(
  "/:organizationId/projects/:projectId/repositories/:repositoryId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  deleteRepository
);
export default router;