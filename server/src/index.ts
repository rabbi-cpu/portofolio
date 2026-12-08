import { app } from "./app.js";
import { closeDb, connectDb, ensureIndexes } from "./config/db.js";
import { env, isProd, isVercel } from "./config/env.js";

export { app };
export default app;

async function bootstrap(): Promise<void> {
  try {
    await connectDb();
    await ensureIndexes();
  } catch (error) {
    // Production fails fast; local dev still boots so /api/health can report
    // the outage and the driver can reconnect on the next request.
    if (isProd) {
      throw error;
    }

    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[server] MongoDB unavailable: ${message}`);
    console.warn("[server] Starting in degraded mode (health checks will report 503).");
    console.warn("[server] Fix MONGODB_URI in server/.env or start MongoDB, then restart.");
  }

  const server = app.listen(env.PORT, () => {
    console.log(`[server] Portfolio API listening on http://localhost:${env.PORT}`);
    console.log(`[server] Environment: ${env.NODE_ENV}`);
  });

  const shutdown = (signal: string): void => {
    console.log(`[server] ${signal} received, shutting down...`);

    server.close(() => {
      void closeDb()
        .catch((error: unknown) => console.error("[server] Error closing DB:", error))
        .finally(() => process.exit(0));
    });

    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

if (!isVercel) {
  bootstrap().catch((error: unknown) => {
    console.error("[server] Failed to start:", error);
    process.exit(1);
  });
}
