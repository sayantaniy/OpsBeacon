import { Router } from "express";
import client from "prom-client";

const metricsRouter = Router();

client.collectDefaultMetrics({ register: client.register });

metricsRouter.get("/metrics", async (_req, res, next) => {
  try {
    res.setHeader("Content-Type", client.register.contentType);
    res.send(await client.register.metrics());
  } catch (error) {
    next(error);
  }
});

export default metricsRouter;
