import type { ErrorRequestHandler, RequestHandler } from "express";
import { MongoServerError } from "mongodb";
import { MulterError } from "multer";
import { ZodError } from "zod";
import { ApiError } from "../utils/apiError.js";

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: "Validation failed",
      details: error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof ApiError) {
    res.status(error.statusCode).json({
      success: false,
      error: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
    });
    return;
  }

  if (error instanceof MulterError) {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Image exceeds the 5MB limit"
        : `Upload error: ${error.message}`;

    res.status(status).json({ success: false, error: message });
    return;
  }

  if (error instanceof MongoServerError && error.code === 11000) {
    const fields = Object.keys(
      (error.keyPattern as Record<string, unknown> | undefined) ?? {},
    );
    res.status(409).json({
      success: false,
      error: fields.length
        ? `Duplicate value for: ${fields.join(", ")}`
        : "Duplicate key",
    });
    return;
  }

  // Body parser syntax errors surface as SyntaxError with a `body` property.
  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({ success: false, error: "Malformed JSON body" });
    return;
  }

  console.error("[server] Unhandled error:", error);

  res.status(500).json({
    success: false,
    error: "Internal server error",
  });
};
