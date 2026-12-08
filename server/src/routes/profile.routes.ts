import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/profile.controller.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { asyncHandler } from "../utils/http.js";

export const profileRouter: Router = Router();

profileRouter
  .route("/")
  .get(asyncHandler(getProfile))
  .patch(requireAdmin, asyncHandler(updateProfile));
