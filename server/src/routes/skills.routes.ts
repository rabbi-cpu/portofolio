import { Router } from "express";
import {
  createSkill,
  deleteSkill,
  getSkill,
  listSkills,
  updateSkill,
} from "../controllers/skills.controller.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { asyncHandler } from "../utils/http.js";

export const skillsRouter: Router = Router();

skillsRouter
  .route("/")
  .get(asyncHandler(listSkills))
  .post(requireAdmin, asyncHandler(createSkill));

skillsRouter
  .route("/:id")
  .get(asyncHandler(getSkill))
  .patch(requireAdmin, asyncHandler(updateSkill))
  .delete(requireAdmin, asyncHandler(deleteSkill));
