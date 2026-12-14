import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import requireOrganizationRole from "../middleware/organization.middleware.js";

import { createTeam,getTeams,getTeamById, updateTeam ,deleteTeam
<<<<<<< HEAD
    ,addTeamMember,removeTeamMember,updateTeamMemberRole
=======
    ,addTeamMember,removeTeamMember
>>>>>>> a884c0d315d5eb2dfa6062fccce08a056a622bd4
} from "../controllers/team.controller.js";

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

// GET SINGLE TEAM
router.get(
  "/:organizationId/teams/:teamId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN", "DEVELOPER", "VIEWER"),
  getTeamById
);

// UPDATE TEAM
router.patch(
  "/:organizationId/teams/:teamId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  updateTeam
);

// DELETE TEAM
router.delete(
  "/:organizationId/teams/:teamId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  deleteTeam
);

// ADD TEAM MEMBER
router.post(
  "/:organizationId/teams/:teamId/members",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  addTeamMember
);

// REMOVE TEAM MEMBER
router.delete(
  "/:organizationId/teams/:teamId/members/:memberId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  removeTeamMember
);
<<<<<<< HEAD

// UPDATE TEAM MEMBER ROLE
router.patch(
  "/:organizationId/teams/:teamId/members/:memberId",
  authMiddleware,
  requireOrganizationRole("OWNER", "ADMIN"),
  updateTeamMemberRole
);

=======
>>>>>>> a884c0d315d5eb2dfa6062fccce08a056a622bd4
export default router;