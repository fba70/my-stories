"use client";

import { useState, useTransition } from "react";
import { Ban, MoreHorizontal, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ROLE_LABELS, ROLES, type Role } from "@/lib/roles";
import type { AdminUserRow } from "@/server/admin/users";
import {
  banUser,
  deleteUser,
  setUserRole,
  unbanUser,
  type AdminActionResult,
} from "@/server/admin/actions";
import { initials } from "@/components/profile/profile-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const dateFmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

type Props = { users: AdminUserRow[]; currentUserId: string };

export function UsersTable({ users, currentUserId }: Props) {
  if (users.length === 0) {
    return (
      <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
        No users found.
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead className="w-36">Role</TableHead>
            <TableHead className="w-28">Status</TableHead>
            <TableHead className="w-32">Joined</TableHead>
            <TableHead className="w-12">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <UserRow key={u.id} user={u} isSelf={u.id === currentUserId} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function UserRow({ user, isSelf }: { user: AdminUserRow; isSelf: boolean }) {
  const [pending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const role: Role = (ROLES as readonly string[]).includes(user.role) ? (user.role as Role) : "user";
  const display = user.name || user.email;

  function act(fn: () => Promise<AdminActionResult>, success: string) {
    startTransition(async () => {
      const res = await fn();
      if (res.ok) toast.success(success);
      else toast.error(res.error);
    });
  }

  return (
    <TableRow data-pending={pending || undefined} className="data-pending:opacity-60">
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar className="size-8 rounded-md">
            {user.image && <AvatarImage src={user.image} alt={display} className="object-cover" />}
            <AvatarFallback className="rounded-md text-xs">{initials(display)}</AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 leading-tight">
            <span className="truncate font-medium">
              {display}
              {isSelf && <span className="ml-1.5 text-xs font-normal text-muted-foreground">(you)</span>}
            </span>
            <span className="truncate text-xs text-muted-foreground">{user.email}</span>
          </div>
        </div>
      </TableCell>

      <TableCell>
        <Select
          value={role}
          disabled={isSelf || pending}
          onValueChange={(v) => act(() => setUserRole(user.id, v), `${display} is now ${ROLE_LABELS[v as Role]}.`)}
        >
          <SelectTrigger size="sm" className="w-28" aria-label={`Role of ${display}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {ROLE_LABELS[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>

      <TableCell>
        {user.banned ? <Badge variant="destructive">Banned</Badge> : <Badge variant="secondary">Active</Badge>}
      </TableCell>

      <TableCell className="text-sm text-muted-foreground">{dateFmt.format(new Date(user.createdAt))}</TableCell>

      <TableCell>
        {!isSelf && (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" disabled={pending} aria-label={`Actions for ${display}`}>
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {user.banned ? (
                  <DropdownMenuItem onSelect={() => act(() => unbanUser(user.id), `${display} is unbanned.`)}>
                    <ShieldCheck />
                    Unban
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onSelect={() => act(() => banUser(user.id), `${display} is banned.`)}>
                    <Ban />
                    Ban
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => setConfirmDelete(true)}>
                  <Trash2 />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete {display}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This deletes the account, its sessions and its files. You cannot undo this.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    onClick={() => act(() => deleteUser(user.id), `${display} is deleted.`)}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </TableCell>
    </TableRow>
  );
}
