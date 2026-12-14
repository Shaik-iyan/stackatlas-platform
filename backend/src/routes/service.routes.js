import express from "express";

import {
  createService,
} from "../controllers/service.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

import requireOrganizationRole from "../middleware/organization.middleware.js";

const router = express.Router();

// Create Service
router.post(
  "/:organizationId/projects/:projectId/services",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  createService
);

export default router;