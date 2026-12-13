import "server-only";
import { AVATAR_MAX_BYTES, type AvatarType } from "@/lib/profile";
import { deleteObject, getObject, putObject } from "@/server/storage";

// Each user has a sub-folder in the content bucket: users/<userId>/...
const userPrefix = (userId: string) => `users/${userId}`;
const avatarKey = (userId: string) => `${userPrefix(userId)}/avatar`;

/** App URL that serves the avatar. `v` changes on each upload, so browsers can cache it forever. */
export const avatarUrl = (userId: string) => `/api/users/${userId}/avatar?v=${Date.now()}`;

export const isValidUserId = (id: string) => /^[A-Za-z0-9_-]{1,64}$/.test(id);

/** Real file type from the first bytes. Never trust the browser's type. */
export function sniffImageType(bytes: Uint8Array): AvatarType | null {
  const b = bytes;
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (
    b.length >= 12 &&
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && // RIFF
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50 // WEBP
  ) {
    return "image/webp";
  }
  return null;
}

export type AvatarCheck = { ok: true; bytes: Uint8Array; type: AvatarType } | { ok: false; error: string };

export async function checkAvatarFile(file: File): Promise<AvatarCheck> {
  if (file.size === 0) return { ok: false, error: "The image file is empty." };
  if (file.size > AVATAR_MAX_BYTES) return { ok: false, error: "Image is too big (2 MB max)." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImageType(bytes);
  if (!type) return { ok: false, error: "Use a PNG, JPEG or WebP image." };
  return { ok: true, bytes, type };
}

export async function saveAvatar(userId: string, bytes: Uint8Array, type: AvatarType) {
  await putObject(avatarKey(userId), bytes, type);
  return avatarUrl(userId);
}

export async function deleteAvatar(userId: string) {
  await deleteObject(avatarKey(userId));
}

export async function readAvatar(userId: string) {
  return getObject(avatarKey(userId));
}
