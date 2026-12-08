import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./config/auth.js";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { apiRouter } from "./routes/index.js";

export function createApp(): Express {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  // 1. CORS first, with credentials, so the browser can carry auth cookies.
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    }),
  );

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  // 2. Better Auth BEFORE express.json(): it must receive the raw request
  //    stream, otherwise auth requests hang waiting for a consumed body.
  //    Express 5 wildcard syntax.
  app.all("/api/auth/*splat", toNodeHandler(auth));

  // 3. Body parsers only after the auth handler.
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      data: { name: "portfolio-api", health: "/api/health" },
    });
  });

  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app: Express = createApp();

export default app;
