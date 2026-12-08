import type { Request, Response } from "express";
import { uploadImageBuffer } from "../config/cloudinary.js";
import { ApiError } from "../utils/apiError.js";

export async function uploadImage(req: Request, res: Response): Promise<void> {
  const file = req.file;

  if (!file) {
    throw new ApiError(400, "No image file provided (expected field 'file')");
  }

  const uploaded = await uploadImageBuffer(file.buffer);

  res.status(201).json({ success: true, data: uploaded });
}
