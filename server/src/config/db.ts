import { MongoClient, type Collection, type Db } from "mongodb";
import { env } from "./env.js";
import type {
  EducationDocument,
  MessageDocument,
  ProfileDocument,
  ProjectDocument,
  SkillDocument,
} from "../types/models.js";

interface MongoCache {
  client: MongoClient;
  db: Db;
}

const globalForMongo = globalThis as typeof globalThis & {
  __portfolioMongo?: MongoCache;
};

function createCache(): MongoCache {
  const client = new MongoClient(env.MONGODB_URI, {
    appName: "portfolio-api",
    maxPoolSize: 10,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 8000,
    ignoreUndefined: true,
  });

  return { client, db: client.db(env.MONGODB_DB) };
}

/**
 * Cached singleton. Reusing the client across hot reloads (dev) and warm
 * serverless invocations (Vercel) prevents connection pool exhaustion.
 */
const cache: MongoCache = globalForMongo.__portfolioMongo ?? createCache();
globalForMongo.__portfolioMongo = cache;

export const mongoClient: MongoClient = cache.client;
export const db: Db = cache.db;

export async function connectDb(): Promise<Db> {
  await mongoClient.connect();
  return db;
}

export function getDb(): Db {
  return db;
}

export async function closeDb(): Promise<void> {
  await mongoClient.close();
}

export const projects: Collection<ProjectDocument> = db.collection("projects");
export const skills: Collection<SkillDocument> = db.collection("skills");
export const education: Collection<EducationDocument> = db.collection("education");
export const messages: Collection<MessageDocument> = db.collection("messages");
export const profile: Collection<ProfileDocument> = db.collection("profile");

/**
 * Idempotent index creation. Safe to call on every boot; failures are logged
 * instead of crashing the process so a stale duplicate never takes the API down.
 */
export async function ensureIndexes(): Promise<void> {
  const tasks: Array<Promise<unknown>> = [
    projects.createIndex({ slug: 1 }, { unique: true, name: "uniq_projects_slug" }),
    projects.createIndex({ published: 1, order: 1 }, { name: "projects_public_listing" }),
    skills.createIndex({ order: 1, name: 1 }, { name: "skills_ordering" }),
    education.createIndex({ order: 1 }, { name: "education_ordering" }),
    messages.createIndex({ createdAt: -1 }, { name: "messages_recent_first" }),
  ];

  const results = await Promise.allSettled(tasks);
  for (const result of results) {
    if (result.status === "rejected") {
      console.warn("[db] Failed to create index:", result.reason);
    }
  }
}
