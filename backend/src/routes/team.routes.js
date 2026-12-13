import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import requireOrganizationRole from "../middleware/organization.middleware.js";

import { createTeam,getTeams } from "../controllers/team.controller.js";

const router = express.Router();

// CREATE TEAM
router.post(
  "/:organizationId/teams",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  createTeam
);

// GET ALL TEAMS
router.get(
  "/:organizationId/teams",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN", "DEVELOPER", "VIEWER"),
  getTeams
);

export default router;