
import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";
import githubRoutes from "./routes/github.routes.js";
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import { errorHandler } from "./shared/http-error.js";
import metricsRoutes from "./routes/metrics.routes.js";

const app = express();



app.use(helmet());

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    message: "Ops Beacon API is running!",
  });
});


app.use(metricsRoutes);

// GitHub integration routes
app.use("/api/github", githubRoutes);

// Health check routes
app.use("/", healthRoutes);

// Authentication routes
app.use("/api/auth", authRoutes);

// Centralized error handler (must come after routes)
app.use(errorHandler);

export default app;
