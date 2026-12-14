import prisma from "../config/prisma.js";

const ALLOWED_SERVICE_TYPES = [
  "API",
  "WEB_APP",
  "WORKER",
  "DATABASE",
  "MICROSERVICE",
  "OTHER",
];

export const createService = async (req, res) => {
  try {
    const { organizationId, projectId } = req.params;
    const { name, description, type } = req.body ?? {};

    // 1. Validate service name
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Service name is required",
      });
    }

    if (name.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Service name cannot exceed 100 characters",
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

    if (typeof description === "string" && description.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Description cannot exceed 1000 characters",
      });
    }

    // 3. Validate service type
    const serviceType = type ?? "MICROSERVICE";

    if (!ALLOWED_SERVICE_TYPES.includes(serviceType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service type",
        allowedTypes: ALLOWED_SERVICE_TYPES,
      });
    }

    // 4. Generate service slug
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Invalid service name",
      });
    }

    // 5. Verify project belongs to organization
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

    // 6. Check duplicate service
    const existingService = await prisma.service.findUnique({
      where: {
        projectId_slug: {
          projectId,
          slug,
        },
      },
    });

    if (existingService) {
      return res.status(409).json({
        success: false,
        message: "Service with this name already exists",
      });
    }

    // 7. Create service
    const service = await prisma.service.create({
      data: {
        name: name.trim(),
        slug,
        description: description?.trim() || null,
        type: serviceType,
        projectId,
      },
    });

    // 8. Send response
    return res.status(201).json({
      success: true,
      message: "Service created successfully",
      service,
    });

  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Service with this name already exists",
      });
    }

    console.error("Create Service Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getServices = async (req, res) => {
  try {
    const { organizationId, projectId } = req.params;

    const {
      search,
      type,
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    // 1. Validate pagination
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      !Number.isInteger(limitNumber) ||
      pageNumber < 1 ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    // 2. Validate sorting
    const allowedSortFields = [
      "name",
      "createdAt",
      "updatedAt",
    ];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort field",
      });
    }

    if (!["asc", "desc"].includes(order)) {
      return res.status(400).json({
        success: false,
        message: "Order must be asc or desc",
      });
    }

    // 3. Validate service type
    const allowedTypes = [
      "API",
      "WEB_APP",
      "WORKER",
      "DATABASE",
      "MICROSERVICE",
      "OTHER",
    ];

    if (type && !allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service type",
        allowedTypes,
      });
    }

    // 4. Verify project belongs to organization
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

    // 5. Build search and filter conditions
    const where = {
      projectId,
      ...(type && { type }),
      ...(search && {
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            description: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      }),
    };

    // 6. Calculate pagination
    const skip = (pageNumber - 1) * limitNumber;

    // 7. Fetch services and total count
    const [services, totalServices] = await prisma.$transaction([
      prisma.service.findMany({
        where,
        skip,
        take: limitNumber,
        orderBy: {
          [sortBy]: order,
        },
      }),

      prisma.service.count({
        where,
      }),
    ]);

    // 8. Return response
    return res.status(200).json({
      success: true,
      message: "Services fetched successfully",

      pagination: {
        currentPage: pageNumber,
        limit: limitNumber,
        totalServices,
        totalPages: Math.ceil(totalServices / limitNumber),
      },

      filters: {
        search: search || null,
        type: type || null,
        sortBy,
        order,
      },

      services,
    });

  } catch (error) {
    console.error("Get Services Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getServiceById = async (req, res) => {
  try {
    const { organizationId, projectId, serviceId } = req.params;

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

    // 2. Find service inside this project
    const service = await prisma.service.findFirst({
      where: {
        id: serviceId,
        projectId,
      },
      include: {
        environments: true,
        deployments: true,
        documents: true,
      },
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found in this project",
      });
    }

    // 3. Return service details
    return res.status(200).json({
      success: true,
      message: "Service fetched successfully",
      service,
    });

  } catch (error) {
    console.error("Get Service By ID Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const updateService = async (req, res) => {
  try {
    const { organizationId, projectId, serviceId } = req.params;
    const { name, description, type } = req.body ?? {};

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

    // 2. Find service inside project
    const existingService = await prisma.service.findFirst({
      where: {
        id: serviceId,
        projectId,
      },
    });

    if (!existingService) {
      return res.status(404).json({
        success: false,
        message: "Service not found in this project",
      });
    }

    // 3. Validate request body
    if (
      name === undefined &&
      description === undefined &&
      type === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update",
      });
    }

    const updateData = {};

    // 4. Validate and update name
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Service name cannot be empty",
        });
      }

      if (name.trim().length > 100) {
        return res.status(400).json({
          success: false,
          message: "Service name cannot exceed 100 characters",
        });
      }

      const slug = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      if (!slug) {
        return res.status(400).json({
          success: false,
          message: "Invalid service name",
        });
      }

      updateData.name = name.trim();
      updateData.slug = slug;
    }

    // 5. Validate description
    if (description !== undefined) {
      if (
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
          message: "Description cannot exceed 1000 characters",
        });
      }

      updateData.description =
        typeof description === "string"
          ? description.trim() || null
          : null;
    }

    // 6. Validate service type
    if (type !== undefined) {
      const allowedTypes = [
        "API",
        "WEB_APP",
        "WORKER",
        "DATABASE",
        "MICROSERVICE",
        "OTHER",
      ];

      if (!allowedTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid service type",
          allowedTypes,
        });
      }

      updateData.type = type;
    }

    // 7. Update service
    const updatedService = await prisma.service.update({
      where: {
        id: serviceId,
      },
      data: updateData,
    });

    // 8. Return response
    return res.status(200).json({
      success: true,
      message: "Service updated successfully",
      service: updatedService,
    });

  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A service with this name already exists in this project",
      });
    }

    console.error("Update Service Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const deleteService = async (req, res) => {
  try {
    const { organizationId, projectId, serviceId } = req.params;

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

    // 2. Verify service belongs to project
    const service = await prisma.service.findFirst({
      where: {
        id: serviceId,
        projectId,
      },
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found in this project",
      });
    }

    // 3. Delete service
    await prisma.service.delete({
      where: {
        id: serviceId,
      },
    });

    // 4. Return response
    return res.status(200).json({
      success: true,
      message: "Service deleted successfully",
      deletedService: {
        id: service.id,
        name: service.name,
        slug: service.slug,
      },
    });

  } catch (error) {
    console.error("Delete Service Error:", error);

    // Related records may prevent deletion depending on
    // the foreign-key deletion rules in your Prisma schema.
    if (error.code === "P2003" || error.code === "P2014") {
      return res.status(409).json({
        success: false,
        message: "Cannot delete service because related records exist",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};