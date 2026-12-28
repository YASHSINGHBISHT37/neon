import express from "express";
import ipuRouter from "./routes/ipu.routes.js";
import leaderboardRouter from "./routes/leaderboard.routes.js";
import { getPortalOrigin } from "./services/ggsipu.service.js";

export function createApiApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", portal: getPortalOrigin() });
  });

  app.use("/api/ipu", ipuRouter);
  app.use("/api/leaderboard", leaderboardRouter);

  return app;
}
