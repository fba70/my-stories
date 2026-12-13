"use server";

import { headers } from "next/headers";
import { profileNameSchema } from "@/lib/profile";
import { auth } from "@/server/auth";
import { getSession } from "@/server/auth/session";
import { checkAvatarFile, deleteAvatar, saveAvatar } from "@/server/profile";

export type UpdateProfileResult =
  | { ok: true; name: string; image: string | null }
  | { ok: false; error: string };

/**
 * FormData fields:
 * - name: string (required)
 * - image: File (optional, new avatar)
 * - removeImage: "1" (optional, delete the avatar)
 */
export async function updateProfile(form: FormData): Promise<UpdateProfileResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "You are signed out. Sign in again." };
  const userId = session.user.id;

  const name = profileNameSchema.safeParse(form.get("name") ?? "");
  if (!name.success) return { ok: false, error: name.error.issues[0]?.message ?? "Invalid name." };

  let image: string | null | undefined; // undefined = no change
  const file = form.get("image");
  try {
    if (file instanceof File && file.size > 0) {
      const checked = await checkAvatarFile(file);
      if (!checked.ok) return checked;
      image = await saveAvatar(userId, checked.bytes, checked.type);
    } else if (form.get("removeImage") === "1") {
      await deleteAvatar(userId);
      image = null;
    }
  } catch (err) {
    console.error("avatar storage failed", err);
    return { ok: false, error: "Could not save the image. Try again." };
  }

  await auth.api.updateUser({
    headers: await headers(),
    body: { name: name.data, ...(image !== undefined ? { image } : {}) },
  });

  return {
    ok: true,
    name: name.data,
    image: image === undefined ? (session.user.image ?? null) : image,
  };
}
