import { fromNodeHeaders } from "better-auth/node";
import type { RequestHandler } from "express";
import type { IncomingHttpHeaders } from "node:http";
import { auth } from "../config/auth.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";

/** True only for the verified, whitelisted administrator. */
export async function isAdminRequest(headers: IncomingHttpHeaders): Promise<boolean> {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(headers),
    });

    return Boolean(
      session &&
        session.user.email.toLowerCase() === env.ADMIN_EMAIL &&
        session.user.emailVerified === true,
    );
  } catch {
    return false;
  }
}

export const requireAdmin: RequestHandler = async (req, _res, next) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      throw new ApiError(401, "Authentication required");
    }

    if (
      session.user.email.toLowerCase() !== env.ADMIN_EMAIL ||
      session.user.emailVerified !== true
    ) {
      throw new ApiError(403, "Administrator access required");
    }

    next();
  } catch (error) {
    next(error);
  }
};
