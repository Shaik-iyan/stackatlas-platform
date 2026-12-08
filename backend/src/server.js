import express from "express";
import cors from "cors";

import cookieParser from "cookie-parser";
import helmet from "helmet";

import env from "./config/env.js";

import healthRoutes from "./routes/health.routes.js";
import notFound from "./middleware/notFound.middleware.js";
import errorHandler from "./middleware/error.middleware.js";
import authRoutes from "./routes/authRoutes.js";
import organizationRoutes from "./routes/organizationRoutes.js";
import projectRoutes from "./routes/project.routes.js";

const app=express();
app.use(helmet());//sec med
app.use(cors({
    origin:env.CLIENT_URL,
    credentials:true
}));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth",authRoutes);
app.use("/api/v1/health",healthRoutes);
app.use("/api/organizations",organizationRoutes);
app.use("/api/organizations",projectRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(env.PORT,()=>{
    console.log(`server running on http://localhost:${env.PORT}`);
    console.log(`Environment: ${env.NODE_ENV}`);
});