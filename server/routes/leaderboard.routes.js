import { Router } from "express";
import { listLeaderboard } from "../controllers/leaderboard.controller.js";

const leaderboardRouter = Router();

leaderboardRouter.get("/", listLeaderboard);

export default leaderboardRouter;
