import prisma from "../config/prisma.js";

// GET all projects inside an organization
export const getProjects = async (req, res) => {
  try {
    const { organizationId } = req.params;

    const projects = await prisma.project.findMany({
      where: { organizationId },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        organizationId: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      message: "Projects retrieved successfully",
      projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET one project inside an organization
export const getProjectById = async (req, res) => {
  try {
    const { organizationId, projectId } = req.params;

    // Important: search using BOTH IDs.
    // This prevents access to another organization's project.
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        organizationId,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        organizationId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    return res.status(200).json({
      message: "Project retrieved successfully",
      project,
    });
  } catch (error) {
    console.error("Get project by ID error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// CREATE a project
export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    const { organizationId } = req.params;

    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!slug) {
      return res.status(400).json({
        message: "Invalid project name",
      });
    }

    const existingProject = await prisma.project.findUnique({
      where: {
        organizationId_slug: {
          organizationId,
          slug,
        },
      },
    });

    if (existingProject) {
      return res.status(409).json({
        message: "Project with this name already exists",
      });
    }

    const project = await prisma.project.create({
      data: {
        name: name.trim(),
        slug,
        description: description?.trim() || null,
        organizationId,
      },
    });

    return res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    console.error("Create project error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};