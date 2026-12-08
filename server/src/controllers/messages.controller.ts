import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import { messages } from "../config/db.js";
import { ApiError } from "../utils/apiError.js";
import {
  isValidObjectId,
  messageSchema,
  messageUpdateSchema,
} from "../validators/schemas.js";

function parseId(rawParam: string | string[]): ObjectId {
  const rawId = Array.isArray(rawParam) ? rawParam[0] : rawParam;

  if (!rawId || !isValidObjectId(rawId)) {
    throw new ApiError(400, "Invalid message id");
  }

  return new ObjectId(rawId);
}

export async function createMessage(req: Request, res: Response): Promise<void> {
  const { website, ...payload } = messageSchema.parse(req.body);

  // Honeypot tripped: pretend success so bots do not learn the rule.
  if (website.length > 0) {
    res.status(201).json({ success: true, data: { received: true } });
    return;
  }

  const document = {
    ...payload,
    read: false,
    createdAt: new Date(),
  };

  const result = await messages.insertOne(document);

  res.status(201).json({
    success: true,
    data: { _id: result.insertedId, received: true },
  });
}

export async function listMessages(req: Request, res: Response): Promise<void> {
  const unreadOnly = req.query.unread === "true";
  const requestedLimit = Number(req.query.limit);
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(Math.trunc(requestedLimit), 1), 200)
    : 100;

  const items = await messages
    .find(unreadOnly ? { read: false } : {})
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  const unreadCount = await messages.countDocuments({ read: false });

  res.status(200).json({
    success: true,
    data: items,
    meta: { count: items.length, unreadCount, limit },
  });
}

export async function updateMessage(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const { read } = messageUpdateSchema.parse(req.body);

  const updated = await messages.findOneAndUpdate(
    { _id: id },
    { $set: { read } },
    { returnDocument: "after" },
  );

  if (!updated) {
    throw new ApiError(404, "Message not found");
  }

  res.status(200).json({ success: true, data: updated });
}

export async function deleteMessage(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);

  const result = await messages.deleteOne({ _id: id });

  if (result.deletedCount === 0) {
    throw new ApiError(404, "Message not found");
  }

  res.status(200).json({ success: true, data: { _id: id.toHexString() } });
}
