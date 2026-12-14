import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

import env from "./config/env.js";

import healthRoutes from "./routes/health.routes.js";
import notFound from "./middleware/notFound.middleware.js";
import errorHandler from "./middleware/error.middleware.js";
import authRoutes from "./routes/authRoutes.js";
import organizationRoutes from "./routes/organizationRoutes.js";
import projectRoutes from "./routes/project.routes.js";
import teamRoutes from "./routes/team.routes.js";
import repositoryRoutes from "./routes/repository.routes.js";
import serviceRoutes from "./routes/service.routes.js";

const app = express();

// Behind a reverse proxy (Render, Heroku, nginx...) set TRUST_PROXY=1 so
// rate limiting uses the real client IP instead of the proxy's.
if (env.TRUST_PROXY !== undefined) {
  app.set("trust proxy", env.TRUST_PROXY);
}

app.use(helmet()); // security headers
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// --- Rate limiting for auth endpoints (brute-force / signup spam) ---
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10, // 10 failed attempts per IP per window
  skipSuccessfulRequests: true, // successful logins don't count
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 10, // 10 signups per IP per hour
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many signup attempts. Please try again later.",
  },
});

app.use("/api/auth/login", loginLimiter);
app.use("/api/auth/signup", signupLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/v1/health", healthRoutes);
app.use("/api/organizations", organizationRoutes);
app.use("/api/organizations", projectRoutes);
app.use("/api/organizations", teamRoutes);
app.use("/api/organizations", repositoryRoutes);
app.use("/api/organizations", serviceRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`server running on http://localhost:${env.PORT}`);
  console.log(`Environment: ${env.NODE_ENV}`);
});
