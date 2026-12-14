import prisma from "../config/prisma.js";

// CREATE TEAM
export const createTeam = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const { name, description } = req.body ?? {};

    // 1. Validate team name
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Team name is required",
      });
    }

    if (name.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Team name must be at most 100 characters",
      });
    }

    // 2. Validate description
    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string",
      });
    }

    if (description && description.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Description must be at most 1000 characters",
      });
    }

    // 3. Check whether team already exists
    const existingTeam = await prisma.team.findUnique({
      where: {
        organizationId_name: {
          organizationId,
          name: name.trim(),
        },
      },
    });

    if (existingTeam) {
      return res.status(409).json({
        success: false,
        message: "A team with this name already exists",
      });
    }

    // 4. Create team
    const team = await prisma.team.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        organizationId,
      },
    });

    // 5. Send response
    return res.status(201).json({
      success: true,
      message: "Team created successfully",
      team,
    });

  } catch (error) {
    console.error("Create team error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A team with this name already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create team",
    });
  }
};

// GET ALL TEAMS
export const getTeams = async (req, res) => {
  try {
    const { organizationId } = req.params;

    // 1. Get all teams belonging to this organization
    const teams = await prisma.team.findMany({
      where: {
        organizationId,
      },

      include: {
        _count: {
          select: {
            members: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    // 2. Send response
    return res.status(200).json({
      success: true,
      message: "Teams fetched successfully",
      totalTeams: teams.length,
      teams,
    });

  } catch (error) {
    console.error("Get teams error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch teams",
    });
  }
};

// GET SINGLE TEAM
export const getTeamById = async (req, res) => {
  try {
    const { organizationId, teamId } = req.params;

    // 1. Find team
    const team = await prisma.team.findFirst({
      where: {
        id: teamId,
        organizationId,
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        _count: {
          select: {
            members: true,
          },
        },
      },
    });

    // 2. Check team existence
    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // 3. Return team details
    return res.status(200).json({
      success: true,
      message: "Team fetched successfully",
      team,
    });

  } catch (error) {
    console.error("Get team error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch team",
    });
  }
};

// UPDATE TEAM
export const updateTeam = async (req, res) => {
  try {
    const { organizationId, teamId } = req.params;
    const { name, description } = req.body ?? {};

    // 1. Check whether team exists
    const existingTeam = await prisma.team.findFirst({
      where: {
        id: teamId,
        organizationId,
      },
    });

    if (!existingTeam) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // 2. Check whether request body is empty
    if (name === undefined && description === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide name or description to update",
      });
    }

    // 3. Validate name
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Team name cannot be empty",
        });
      }

      if (name.trim().length > 100) {
        return res.status(400).json({
          success: false,
          message: "Team name must be at most 100 characters",
        });
      }
    }

    // 4. Validate description
    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string or null",
      });
    }

    if (
      typeof description === "string" &&
      description.length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be at most 1000 characters",
      });
    }

    // 5. Update team
    const updatedTeam = await prisma.team.update({
      where: {
        id: teamId,
      },
      data: {
        ...(name !== undefined && {
          name: name.trim(),
        }),
        ...(description !== undefined && {
          description: description?.trim() || null,
        }),
      },
    });

    // 6. Send response
    return res.status(200).json({
      success: true,
      message: "Team updated successfully",
      team: updatedTeam,
    });

  } catch (error) {
    console.error("Update team error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A team with this name already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update team",
    });
  }
};

// DELETE TEAM
export const deleteTeam = async (req, res) => {
  try {
    const { organizationId, teamId } = req.params;

    // 1. Check whether team exists
    const existingTeam = await prisma.team.findFirst({
      where: {
        id: teamId,
        organizationId,
      },
    });

    if (!existingTeam) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // 2. Delete team
    await prisma.team.delete({
      where: {
        id: teamId,
      },
    });

    // 3. Send response
    return res.status(200).json({
      success: true,
      message: "Team deleted successfully",
    });

  } catch (error) {
    console.error("Delete team error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete team",
    });
  }
};

// ADD TEAM MEMBER
export const addTeamMember = async (req, res) => {
  try {
    const { organizationId, teamId } = req.params;
    const { userId, role = "MEMBER" } = req.body ?? {};

    // 1. Validate user ID
    if (!userId || typeof userId !== "string") {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    // 2. Validate role
    if (!["LEAD", "MEMBER"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be LEAD or MEMBER",
      });
    }

    // 3. Check whether team exists in organization
    const team = await prisma.team.findFirst({
      where: {
        id: teamId,
        organizationId,
      },
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // 4. Check whether user belongs to organization
    const organizationMember = await prisma.organizationMember.findFirst({
      where: {
        organizationId,
        userId,
      },
    });

    if (!organizationMember) {
      return res.status(404).json({
        success: false,
        message: "User is not a member of this organization",
      });
    }

    // 5. Check whether user is already in team
    const existingMember = await prisma.teamMember.findUnique({
      where: {
        userId_teamId: {
          userId,
          teamId,
        },
      },
    });

    if (existingMember) {
      return res.status(409).json({
        success: false,
        message: "User is already a member of this team",
      });
    }

    // 6. Add member to team
    const teamMember = await prisma.teamMember.create({
      data: {
        userId,
        teamId,
        role,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // 7. Send response
    return res.status(201).json({
      success: true,
      message: "Team member added successfully",
      teamMember,
    });

  } catch (error) {
    console.error("Add team member error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "User is already a member of this team",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to add team member",
    });
  }
};

// REMOVE TEAM MEMBER
export const removeTeamMember = async (req, res) => {
  try {
    const { organizationId, teamId, memberId } = req.params;

    // 1. Check whether team exists in organization
    const team = await prisma.team.findFirst({
      where: {
        id: teamId,
        organizationId,
      },
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // 2. Find team membership
    const teamMember = await prisma.teamMember.findFirst({
      where: {
        id: memberId,
        teamId,
      },
    });

    if (!teamMember) {
      return res.status(404).json({
        success: false,
        message: "Team member not found",
      });
    }

    // 3. Remove member
    await prisma.teamMember.delete({
      where: {
        id: memberId,
      },
    });

    // 4. Send response
    return res.status(200).json({
      success: true,
      message: "Team member removed successfully",
    });

  } catch (error) {
    console.error("Remove team member error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove team member",
    });
  }
<<<<<<< HEAD
};

// UPDATE TEAM MEMBER ROLE
export const updateTeamMemberRole = async (req, res) => {
  try {
    const { organizationId, teamId, memberId } = req.params;
    const { role } = req.body ?? {};

    // Validate role
    if (!["LEAD", "MEMBER"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be LEAD or MEMBER",
      });
    }

    // Check whether team belongs to organization
    const team = await prisma.team.findFirst({
      where: {
        id: teamId,
        organizationId,
      },
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // Check whether member belongs to this team
    const existingMember = await prisma.teamMember.findFirst({
      where: {
        id: memberId,
        teamId,
      },
    });

    if (!existingMember) {
      return res.status(404).json({
        success: false,
        message: "Team member not found",
      });
    }

    // Update role
    const updatedMember = await prisma.teamMember.update({
      where: {
        id: memberId,
      },
      data: {
        role,
      },
      select: {
        id: true,
        userId: true,
        teamId: true,
        role: true,
        joinedAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Team member role updated successfully",
      teamMember: updatedMember,
    });
  } catch (error) {
    console.error("Update team member role error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update team member role",
    });
  }
=======
>>>>>>> a884c0d315d5eb2dfa6062fccce08a056a622bd4
};