import { Router } from "express";
import {
  createEducationEntry,
  deleteEducationEntry,
  getEducationEntry,
  listEducation,
  updateEducationEntry,
} from "../controllers/education.controller.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { asyncHandler } from "../utils/http.js";

export const educationRouter: Router = Router();

educationRouter
  .route("/")
  .get(asyncHandler(listEducation))
  .post(requireAdmin, asyncHandler(createEducationEntry));

educationRouter
  .route("/:id")
  .get(asyncHandler(getEducationEntry))
  .patch(requireAdmin, asyncHandler(updateEducationEntry))
  .delete(requireAdmin, asyncHandler(deleteEducationEntry));
