import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import { education } from "../config/db.js";
import { ApiError } from "../utils/apiError.js";
import { stripUndefined } from "../utils/http.js";
import {
  educationCreateSchema,
  educationUpdateSchema,
  isValidObjectId,
} from "../validators/schemas.js";

function parseId(rawParam: string | string[]): ObjectId {
  const rawId = Array.isArray(rawParam) ? rawParam[0] : rawParam;

  if (!rawId || !isValidObjectId(rawId)) {
    throw new ApiError(400, "Invalid education id");
  }

  return new ObjectId(rawId);
}

export async function listEducation(_req: Request, res: Response): Promise<void> {
  const items = await education
    .find({})
    .sort({ order: 1, startYear: -1 })
    .toArray();

  res.status(200).json({ success: true, data: items });
}

export async function getEducationEntry(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const entry = await education.findOne({ _id: id });

  if (!entry) {
    throw new ApiError(404, "Education entry not found");
  }

  res.status(200).json({ success: true, data: entry });
}

export async function createEducationEntry(
  req: Request,
  res: Response,
): Promise<void> {
  const payload = stripUndefined(educationCreateSchema.parse(req.body));
  const now = new Date();

  const document = { ...payload, createdAt: now, updatedAt: now };
  const result = await education.insertOne(document);

  res.status(201).json({
    success: true,
    data: { ...document, _id: result.insertedId },
  });
}

export async function updateEducationEntry(
  req: Request,
  res: Response,
): Promise<void> {
  const id = parseId(req.params.id);
  const payload = stripUndefined(educationUpdateSchema.parse(req.body));

  if (Object.keys(payload).length === 0) {
    throw new ApiError(400, "No fields to update");
  }

  const updated = await education.findOneAndUpdate(
    { _id: id },
    { $set: { ...payload, updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!updated) {
    throw new ApiError(404, "Education entry not found");
  }

  res.status(200).json({ success: true, data: updated });
}

export async function deleteEducationEntry(
  req: Request,
  res: Response,
): Promise<void> {
  const id = parseId(req.params.id);

  const result = await education.deleteOne({ _id: id });

  if (result.deletedCount === 0) {
    throw new ApiError(404, "Education entry not found");
  }

  res.status(200).json({ success: true, data: { _id: id.toHexString() } });
}
