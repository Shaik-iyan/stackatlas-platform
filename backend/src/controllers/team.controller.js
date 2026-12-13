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

