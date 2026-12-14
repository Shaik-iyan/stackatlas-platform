import express from "express";

import {
  createService,
  getServices,getServiceById,
  updateService,deleteService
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

// Get Single Service
router.get(
  "/:organizationId/projects/:projectId/services/:serviceId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN", "DEVELOPER", "VIEWER"),
  getServiceById
);

// Update Service
router.patch(
  "/:organizationId/projects/:projectId/services/:serviceId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  updateService
);

// Delete Service
router.delete(
  "/:organizationId/projects/:projectId/services/:serviceId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  deleteService
);

export default router;