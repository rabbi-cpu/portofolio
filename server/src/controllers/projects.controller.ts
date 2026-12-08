import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import { projects } from "../config/db.js";
import { isAdminRequest } from "../middleware/requireAdmin.js";
import { ApiError } from "../utils/apiError.js";
import { stripUndefined } from "../utils/http.js";
import {
  isValidObjectId,
  projectCreateSchema,
  projectUpdateSchema,
} from "../validators/schemas.js";

function parseId(rawParam: string | string[]): ObjectId {
  const rawId = Array.isArray(rawParam) ? rawParam[0] : rawParam;

  if (!rawId || !isValidObjectId(rawId)) {
    throw new ApiError(400, "Invalid project id");
  }

  return new ObjectId(rawId);
}

export async function listProjects(req: Request, res: Response): Promise<void> {
  const isAdmin = await isAdminRequest(req.headers);
  const filter = isAdmin ? {} : { published: true };

  const items = await projects
    .find(filter)
    .sort({ order: 1, createdAt: -1 })
    .toArray();

  res.status(200).json({ success: true, data: items });
}

export async function getProject(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const isAdmin = await isAdminRequest(req.headers);

  const project = await projects.findOne({
    _id: id,
    ...(isAdmin ? {} : { published: true }),
  });

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  res.status(200).json({ success: true, data: project });
}

export async function createProject(req: Request, res: Response): Promise<void> {
  const payload = stripUndefined(projectCreateSchema.parse(req.body));
  const now = new Date();

  const document = {
    ...payload,
    createdAt: now,
    updatedAt: now,
  };

  const result = await projects.insertOne(document);

  res.status(201).json({
    success: true,
    data: { ...document, _id: result.insertedId },
  });
}

export async function updateProject(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const payload = stripUndefined(projectUpdateSchema.parse(req.body));

  if (Object.keys(payload).length === 0) {
    throw new ApiError(400, "No fields to update");
  }

  const updated = await projects.findOneAndUpdate(
    { _id: id },
    { $set: { ...payload, updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!updated) {
    throw new ApiError(404, "Project not found");
  }

  res.status(200).json({ success: true, data: updated });
}

export async function deleteProject(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);

  const result = await projects.deleteOne({ _id: id });

  if (result.deletedCount === 0) {
    throw new ApiError(404, "Project not found");
  }

  res.status(200).json({ success: true, data: { _id: id.toHexString() } });
}
