import { Router } from "express";
import { fetchResult, getCaptcha } from "../controllers/ipu.controller.js";

const ipuRouter = Router();

ipuRouter.get("/captcha", getCaptcha);
ipuRouter.post("/fetch-result", fetchResult);

export default ipuRouter;
