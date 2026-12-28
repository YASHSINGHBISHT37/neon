import { getLiveLeaderboard } from "../services/ggsipu.service.js";

export function listLeaderboard(_req, res) {
  res.json({ students: getLiveLeaderboard() });
}
