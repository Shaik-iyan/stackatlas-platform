import express from "express";

import {
  createService,
  getServices,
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

// Get All Services
router.get(
  "/:organizationId/projects/:projectId/services",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN", "DEVELOPER", "VIEWER"),
  getServices
);
export default router;