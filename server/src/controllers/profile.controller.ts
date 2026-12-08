import type { Request, Response } from "express";
import { profile as profileCollection } from "../config/db.js";
import { ApiError } from "../utils/apiError.js";
import { stripUndefined } from "../utils/http.js";
import { profileUpdateSchema } from "../validators/schemas.js";

export async function getProfile(_req: Request, res: Response): Promise<void> {
  const profile = await profileCollection.findOne({});

  res.status(200).json({ success: true, data: profile });
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  const { socials, ...rest } = profileUpdateSchema.parse(req.body);
  const fields = stripUndefined(rest as Record<string, unknown>);

  const update: Record<string, unknown> = { ...fields };

  if (socials) {
    for (const [key, value] of Object.entries(socials)) {
      if (value !== undefined) {
        update[`socials.${key}`] = value;
      }
    }
  }

  if (Object.keys(update).length === 0) {
    throw new ApiError(400, "No fields to update");
  }

  const now = new Date();
  const updated = await profileCollection.findOneAndUpdate(
    {},
    {
      $set: { ...update, updatedAt: now },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true, returnDocument: "after" },
  );

  res.status(200).json({ success: true, data: updated });
}
