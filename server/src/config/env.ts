import { config as loadEnv } from "dotenv";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

// Resolve server/.env from this module (src/config or dist/config), not from
// process.cwd(), so `npm start` works from the repo root too. Real environment
// variables (Vercel, Docker) always win because dotenv does not override them.
const serverRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
loadEnv({ path: join(serverRoot, ".env"), quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().max(65535).default(4000),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  MONGODB_DB: z.string().min(1, "MONGODB_DB is required"),
  BETTER_AUTH_SECRET: z
    .string()
    .min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.string().url("BETTER_AUTH_URL must be a valid URL"),
  CLIENT_URL: z.string().url("CLIENT_URL must be a valid URL"),
  ADMIN_EMAIL: z.string().trim().toLowerCase().email("ADMIN_EMAIL must be a valid email"),
  RESEND_API_KEY: z.string().min(1, "RESEND_API_KEY is required"),
  CLOUDINARY_CLOUD_NAME: z.string().min(1, "CLOUDINARY_CLOUD_NAME is required"),
  CLOUDINARY_API_KEY: z.string().min(1, "CLOUDINARY_API_KEY is required"),
  CLOUDINARY_API_SECRET: z.string().min(1, "CLOUDINARY_API_SECRET is required"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("\n");

  throw new Error(
    `Invalid environment variables:\n${details}\n\n` +
      `Create ${join(serverRoot, ".env")} from server/.env.example and fill in the missing values.`,
  );
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === "production";
export const isVercel = Boolean(process.env.VERCEL);
