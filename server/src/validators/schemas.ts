import { ObjectId } from "mongodb";
import { z } from "zod";

/** URL that also accepts an empty string (clears the field on update). */
const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => value === "" || z.url().safeParse(value).success, {
    message: "Must be a valid URL",
  })
  .transform((value) => (value === "" ? undefined : value));

const slug = z
  .string()
  .trim()
  .min(1)
  .max(160)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must be lowercase letters, numbers and single hyphens",
  );

/* ------------------------------- Projects ------------------------------- */

const projectFields = {
  title: z.string().trim().min(1).max(140),
  slug,
  summary: z.string().trim().min(1).max(400),
  description: z.string().trim().min(1).max(20_000),
  tech: z.array(z.string().trim().min(1).max(40)).max(30),
  imageUrl: optionalUrl.optional(),
  liveUrl: optionalUrl.optional(),
  repoUrl: optionalUrl.optional(),
  featured: z.boolean(),
  published: z.boolean(),
  order: z.coerce.number().int().min(0).max(9999),
};

export const projectCreateSchema = z.object({
  ...projectFields,
  tech: projectFields.tech.default([]),
  featured: projectFields.featured.default(false),
  published: projectFields.published.default(true),
  order: projectFields.order.default(0),
});

export const projectUpdateSchema = z.object(projectFields).partial();

/* -------------------------------- Skills -------------------------------- */

const skillFields = {
  name: z.string().trim().min(1).max(80),
  category: z.string().trim().min(1).max(60),
  icon: z.string().trim().max(200).optional(),
  status: z.enum(["confident", "learning"]),
  order: z.coerce.number().int().min(0).max(9999),
};

export const skillCreateSchema = z.object({
  ...skillFields,
  status: skillFields.status.default("confident"),
  order: skillFields.order.default(0),
});

export const skillUpdateSchema = z.object(skillFields).partial();

/* ------------------------------- Education ------------------------------ */

const educationFields = {
  institution: z.string().trim().min(1).max(160),
  degree: z.string().trim().min(1).max(160),
  field: z.string().trim().min(1).max(160),
  startYear: z.coerce.number().int().min(1950).max(2100),
  endYear: z.coerce.number().int().min(1950).max(2100).nullable().optional(),
  description: z.string().trim().max(4000).optional(),
  order: z.coerce.number().int().min(0).max(9999),
};

export const educationCreateSchema = z.object({
  ...educationFields,
  order: educationFields.order.default(0),
});

export const educationUpdateSchema = z.object(educationFields).partial();

/* -------------------------------- Profile ------------------------------- */

const socialsSchema = z.object({
  github: optionalUrl.optional(),
  linkedin: optionalUrl.optional(),
  twitter: optionalUrl.optional(),
  website: optionalUrl.optional(),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  role: z.string().trim().min(1).max(160).optional(),
  bio: z.string().trim().min(1).max(5000).optional(),
  avatarUrl: optionalUrl.optional(),
  resumeUrl: optionalUrl.optional(),
  socials: socialsSchema.optional(),
});

/* ------------------------------- Messages ------------------------------- */

export const messageSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(254),
  subject: z.string().trim().min(3).max(140),
  message: z.string().trim().min(10).max(5000),
  /** Honeypot: real users never fill this hidden field. */
  website: z.string().max(500).optional().default(""),
});

export const messageUpdateSchema = z.object({
  read: z.boolean().default(true),
});

/* ------------------------------ Utilities ------------------------------- */

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

/** Strict `ObjectId.isValid` check (rejects 12-char legacy strings). */
export function isValidObjectId(id: string): boolean {
  return typeof id === "string" && OBJECT_ID_PATTERN.test(id) && ObjectId.isValid(id);
}

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
export type SkillCreateInput = z.infer<typeof skillCreateSchema>;
export type SkillUpdateInput = z.infer<typeof skillUpdateSchema>;
export type EducationCreateInput = z.infer<typeof educationCreateSchema>;
export type EducationUpdateInput = z.infer<typeof educationUpdateSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
