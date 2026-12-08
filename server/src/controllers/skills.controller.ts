import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import { skills } from "../config/db.js";
import { ApiError } from "../utils/apiError.js";
import { stripUndefined } from "../utils/http.js";
import {
  isValidObjectId,
  skillCreateSchema,
  skillUpdateSchema,
} from "../validators/schemas.js";

function parseId(rawParam: string | string[]): ObjectId {
  const rawId = Array.isArray(rawParam) ? rawParam[0] : rawParam;

  if (!rawId || !isValidObjectId(rawId)) {
    throw new ApiError(400, "Invalid skill id");
  }

  return new ObjectId(rawId);
}

export async function listSkills(_req: Request, res: Response): Promise<void> {
  const items = await skills.find({}).sort({ order: 1, name: 1 }).toArray();

  res.status(200).json({ success: true, data: items });
}

export async function getSkill(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const skill = await skills.findOne({ _id: id });

  if (!skill) {
    throw new ApiError(404, "Skill not found");
  }

  res.status(200).json({ success: true, data: skill });
}

export async function createSkill(req: Request, res: Response): Promise<void> {
  const payload = stripUndefined(skillCreateSchema.parse(req.body));
  const now = new Date();

  const document = { ...payload, createdAt: now, updatedAt: now };
  const result = await skills.insertOne(document);

  res.status(201).json({
    success: true,
    data: { ...document, _id: result.insertedId },
  });
}

export async function updateSkill(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const payload = stripUndefined(skillUpdateSchema.parse(req.body));

  if (Object.keys(payload).length === 0) {
    throw new ApiError(400, "No fields to update");
  }

  const updated = await skills.findOneAndUpdate(
    { _id: id },
    { $set: { ...payload, updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!updated) {
    throw new ApiError(404, "Skill not found");
  }

  res.status(200).json({ success: true, data: updated });
}

export async function deleteSkill(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);

  const result = await skills.deleteOne({ _id: id });

  if (result.deletedCount === 0) {
    throw new ApiError(404, "Skill not found");
  }

  res.status(200).json({ success: true, data: { _id: id.toHexString() } });
}
