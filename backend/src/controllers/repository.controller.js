import prisma from "../config/prisma.js";

// CREATE REPOSITORY
export const createRepository = async (req, res) => {
  try {
    const { organizationId, projectId } = req.params;

    const {
      name,
      fullName,
      url,
      provider,
      description,
      defaultBranch,
    } = req.body ?? {};

    // 1. Validate repository name
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Repository name is required",
      });
    }

    // 2. Validate full name
    if (typeof fullName !== "string" || !fullName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Repository full name is required",
      });
    }

    // 3. Validate URL
    if (typeof url !== "string" || !url.trim()) {
      return res.status(400).json({
        success: false,
        message: "Repository URL is required",
      });
    }

    try {
      const parsedUrl = new URL(url.trim());

      if (
        !["http:", "https:"].includes(parsedUrl.protocol) ||
        !parsedUrl.hostname
      ) {
        throw new Error("Invalid URL");
      }
    } catch {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid repository URL",
      });
    }

    // 4. Validate provider
    const allowedProviders = [
      "GITHUB",
      "GITLAB",
      "BITBUCKET",
      "OTHER",
    ];

    const selectedProvider = provider ?? "GITHUB";

    if (!allowedProviders.includes(selectedProvider)) {
      return res.status(400).json({
        success: false,
        message: "Invalid repository provider",
      });
    }

    // 5. Validate description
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

    // 6. Validate default branch
    if (
      defaultBranch !== undefined &&
      (typeof defaultBranch !== "string" || !defaultBranch.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Default branch must be a non-empty string",
      });
    }

    // 7. Check whether project belongs to organization
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        organizationId,
      },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found in this organization",
      });
    }

    // 8. Create repository
    const repository = await prisma.repository.create({
      data: {
        name: name.trim(),
        fullName: fullName.trim(),
        url: url.trim(),
        provider: selectedProvider,
        description: description?.trim() || null,
        defaultBranch: defaultBranch?.trim() || "main",
        projectId,
      },
    });

    // 9. Send response
    return res.status(201).json({
      success: true,
      message: "Repository added successfully",
      repository,
    });

  } catch (error) {
    console.error("Create repository error:", error);

    // Duplicate repository
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Repository already exists in this project",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create repository",
    });
  }
};

// GET ALL REPOSITORIES BELONGING TO A PROJECT
export const getRepositories = async (req, res) => {
  try {
    const { organizationId, projectId } = req.params;

    // 1. Verify project belongs to organization
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        organizationId,
      },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found in this organization",
      });
    }

    // 2. Get all repositories
    const repositories = await prisma.repository.findMany({
      where: {
        projectId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // 3. Send response
    return res.status(200).json({
      success: true,
      message: "Repositories retrieved successfully",
      totalRepositories: repositories.length,
      repositories,
    });

  } catch (error) {
    console.error("Get repositories error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve repositories",
    });
  }
};

// GET SINGLE REPOSITORY
export const getRepositoryById = async (req, res) => {
  try {
    const { organizationId, projectId, repositoryId } = req.params;

    // 1. Verify project belongs to organization
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        organizationId,
      },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found in this organization",
      });
    }

    // 2. Find repository inside this project
    const repository = await prisma.repository.findFirst({
      where: {
        id: repositoryId,
        projectId,
      },
    });

    if (!repository) {
      return res.status(404).json({
        success: false,
        message: "Repository not found in this project",
      });
    }

    // 3. Return repository
    return res.status(200).json({
      success: true,
      message: "Repository retrieved successfully",
      repository,
    });

  } catch (error) {
    console.error("Get repository error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve repository",
    });
  }
};