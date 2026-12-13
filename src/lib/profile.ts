import { z } from "zod";

/** Profile rules shared by the client form and the server action. */
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024; // 2 MB, checked on the server
export const AVATAR_MAX_SOURCE_BYTES = 15 * 1024 * 1024; // biggest file the browser will try to shrink
export const AVATAR_MAX_PX = 512; // the browser shrinks images to fit 512×512
export const AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
export type AvatarType = (typeof AVATAR_TYPES)[number];

export const profileNameSchema = z
  .string()
  .trim()
  .min(1, "Enter your name.")
  .max(100, "Name is too long (100 characters max).");
