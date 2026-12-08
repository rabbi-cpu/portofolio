import { Router } from "express";
import multer from "multer";
import { uploadImage } from "../controllers/upload.controller.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/http.js";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      callback(
        new ApiError(
          400,
          "Unsupported file type. Allowed: JPEG, PNG, WebP, AVIF.",
        ),
      );
      return;
    }
    callback(null, true);
  },
});

export const uploadRouter: Router = Router();

uploadRouter.post(
  "/",
  requireAdmin,
  upload.single("file"),
  asyncHandler(uploadImage),
);
