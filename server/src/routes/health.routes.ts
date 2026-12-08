import { Router } from "express";
import { getHealth } from "../controllers/health.controller.js";
import { asyncHandler } from "../utils/http.js";

export const healthRouter: Router = Router();

healthRouter.get("/", asyncHandler(getHealth));
