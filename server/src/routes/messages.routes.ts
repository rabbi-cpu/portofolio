import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  createMessage,
  deleteMessage,
  listMessages,
  updateMessage,
} from "../controllers/messages.controller.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { asyncHandler } from "../utils/http.js";

const submitLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many messages sent. Please try again later.",
  },
});

export const messagesRouter: Router = Router();

messagesRouter
  .route("/")
  .post(submitLimiter, asyncHandler(createMessage))
  .get(requireAdmin, asyncHandler(listMessages));

messagesRouter
  .route("/:id")
  .patch(requireAdmin, asyncHandler(updateMessage))
  .delete(requireAdmin, asyncHandler(deleteMessage));
