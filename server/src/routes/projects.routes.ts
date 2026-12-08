import { Router } from "express";
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from "../controllers/projects.controller.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { asyncHandler } from "../utils/http.js";

export const projectsRouter: Router = Router();

projectsRouter
  .route("/")
  .get(asyncHandler(listProjects))
  .post(requireAdmin, asyncHandler(createProject));

projectsRouter
  .route("/:id")
  .get(asyncHandler(getProject))
  .patch(requireAdmin, asyncHandler(updateProject))
  .delete(requireAdmin, asyncHandler(deleteProject));
