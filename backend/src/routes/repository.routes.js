import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import requireOrganizationRole from "../middleware/organization.middleware.js";

import {
  createRepository,
} from "../controllers/repository.controller.js";

const router = express.Router();

// Create repository
router.post(
  "/:organizationId/projects/:projectId/repositories",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  createRepository
);

export default router;