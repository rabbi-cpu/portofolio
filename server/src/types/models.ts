import type { ObjectId } from "mongodb";

export interface Timestamped {
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectDocument extends Timestamped {
  _id?: ObjectId;
  title: string;
  slug: string;
  summary: string;
  description: string;
  tech: string[];
  imageUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
  featured: boolean;
  published: boolean;
  order: number;
}

export type SkillStatus = "confident" | "learning";

export interface SkillDocument extends Timestamped {
  _id?: ObjectId;
  name: string;
  category: string;
  icon?: string;
  status: SkillStatus;
  order: number;
}

export interface EducationDocument extends Timestamped {
  _id?: ObjectId;
  institution: string;
  degree: string;
  field: string;
  startYear: number;
  endYear?: number | null;
  description?: string;
  order: number;
}

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  twitter?: string;
  website?: string;
}

export interface ProfileDocument extends Timestamped {
  _id?: ObjectId;
  name: string;
  role: string;
  bio: string;
  avatarUrl?: string;
  resumeUrl?: string;
  socials: SocialLinks;
}

export interface MessageDocument {
  _id?: ObjectId;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiFailure {
  success: false;
  error: string;
  details?: unknown;
}
