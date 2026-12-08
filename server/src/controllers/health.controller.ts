import type { Request, Response } from "express";
import { getDb } from "../config/db.js";

export async function getHealth(_req: Request, res: Response): Promise<void> {
  const startedAt = performance.now();

  try {
    await getDb().command({ ping: 1 });

    res.status(200).json({
      success: true,
      data: {
        status: "ok",
        database: "connected",
        latencyMs: Math.round(performance.now() - startedAt),
        uptimeSeconds: Math.round(process.uptime()),
        environment: process.env.NODE_ENV ?? "development",
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      error: "Database unavailable",
      details: error instanceof Error ? error.message : String(error),
    });
  }
}
