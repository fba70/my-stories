"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageUp, Trash2 } from "lucide-react";
import {
  AVATAR_MAX_BYTES,
  AVATAR_MAX_PX,
  AVATAR_MAX_SOURCE_BYTES,
  AVATAR_TYPES,
  profileNameSchema,
} from "@/lib/profile";
import { updateProfile } from "@/server/profile-actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

type Props = { name: string; email: string; image?: string | null };

export function initials(text: string) {
  return (
    text
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "?"
  );
}

/** Shrink to fit AVATAR_MAX_PX and encode as WebP (PNG if the browser cannot make WebP). */
async function shrinkImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, AVATAR_MAX_PX / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode failed"))), "image/webp", 0.9),
  );
}

export function ProfileDialog({ name, email, image }: Props) {
  const router = useRouter();
  const nameId = useId();
  const fileRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [draftName, setDraftName] = useState(name);
  const [newImage, setNewImage] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Free the preview URL when it changes or the dialog unmounts.
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  function reset() {
    setDraftName(name);
    setNewImage(null);
    setPreview(null);
    setRemoveImage(false);
    setError(null);
  }

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    setError(null);
    if (!(AVATAR_TYPES as readonly string[]).includes(file.type)) {
      return setError("Use a PNG, JPEG or WebP image.");
    }
    if (file.size > AVATAR_MAX_SOURCE_BYTES) return setError("Image is too big (15 MB max).");
    try {
      const blob = await shrinkImage(file);
      if (blob.size > AVATAR_MAX_BYTES) return setError("Image is too big (2 MB max).");
      setNewImage(blob);
      setPreview(URL.createObjectURL(blob));
      setRemoveImage(false);
    } catch {
      setError("Could not read this image.");
    }
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = profileNameSchema.safeParse(draftName);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Invalid name.");

    const form = new FormData();
    form.set("name", parsed.data);
    if (newImage) form.set("image", new File([newImage], "avatar", { type: newImage.type }));
    else if (removeImage) form.set("removeImage", "1");

    setPending(true);
    const res = await updateProfile(form).catch(() => ({ ok: false as const, error: "Could not save. Try again." }));
    setPending(false);
    if (!res.ok) return setError(res.error);
    setOpen(false);
    router.refresh();
  }

  const display = name || email;
  const shownImage = preview ?? (removeImage ? null : image);
  const hasImage = Boolean(shownImage);

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) reset();
      }}
    >
      <SidebarMenuItem>
        <DialogTrigger asChild>
          <SidebarMenuButton size="lg" tooltip="Edit profile">
            <Avatar className="size-8 rounded-md">
              {image && <AvatarImage src={image} alt={display} className="object-cover" />}
              <AvatarFallback className="rounded-md">{initials(display)}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{display}</span>
              <span className="truncate text-xs text-muted-foreground">{email}</span>
            </div>
          </SidebarMenuButton>
        </DialogTrigger>
      </SidebarMenuItem>

      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSave} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Change your name and picture.</DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-4">
            <Avatar className="size-20 rounded-xl">
              {shownImage && <AvatarImage src={shownImage} alt="Profile picture" className="object-cover" />}
              <AvatarFallback className="rounded-xl text-xl">{initials(draftName.trim() || email)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                  <ImageUp />
                  {hasImage ? "Change" : "Upload"}
                </Button>
                {hasImage && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setNewImage(null);
                      setPreview(null);
                      setRemoveImage(true);
                    }}
                  >
                    <Trash2 />
                    Remove
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">PNG, JPEG or WebP. Max 2 MB.</p>
              <input
                ref={fileRef}
                type="file"
                accept={AVATAR_TYPES.join(",")}
                className="hidden"
                onChange={onPickFile}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor={nameId}>Name</Label>
            <Input
              id={nameId}
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              autoComplete="name"
              maxLength={100}
              required
            />
            <p className="text-xs text-muted-foreground">{email}</p>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
