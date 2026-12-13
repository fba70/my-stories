import { Suspense } from "react";
import Form from "next/form";
import Link from "next/link";
import { Search } from "lucide-react";
import { UsersTable } from "@/components/admin/users-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/server/auth/session";
import { listUsersPage, usersQuerySchema } from "@/server/admin/users";

export default function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <UsersSection searchParams={searchParams} />
    </Suspense>
  );
}

async function UsersSection({ searchParams }: { searchParams: PageProps<"/admin/users">["searchParams"] }) {
  const raw = await searchParams;
  const query = usersQuerySchema.parse({
    q: typeof raw.q === "string" ? raw.q : undefined,
    field: typeof raw.field === "string" ? raw.field : undefined,
    page: typeof raw.page === "string" ? raw.page : undefined,
  });
  const [{ user: me }, data] = await Promise.all([requireAdmin(), listUsersPage(query)]);

  const pageHref = (page: number) => {
    const p = new URLSearchParams();
    if (query.q) p.set("q", query.q);
    if (query.field) p.set("field", query.field);
    if (page > 1) p.set("page", String(page));
    const s = p.toString();
    return s ? `/admin/users?${s}` : "/admin/users";
  };

  return (
    <div className="flex flex-col gap-4">
      <Form action="/admin/users" className="flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-sm">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={query.q ?? ""} placeholder="Search users" className="pl-8" />
        </div>
        <select
          name="field"
          defaultValue={query.field ?? "email"}
          aria-label="Search in"
          className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm"
        >
          <option value="email">Email</option>
          <option value="name">Name</option>
        </select>
        <Button type="submit" variant="secondary">
          Search
        </Button>
        {query.q && (
          <Button asChild variant="ghost">
            <Link href="/admin/users">Clear</Link>
          </Button>
        )}
        <span className="ml-auto text-sm text-muted-foreground">
          {data.total} {data.total === 1 ? "user" : "users"}
        </span>
      </Form>

      <UsersTable users={data.users} currentUserId={me.id} />

      {data.pageCount > 1 && (
        <div className="flex items-center justify-end gap-2 text-sm">
          <span className="text-muted-foreground">
            Page {data.page} of {data.pageCount}
          </span>
          <Button asChild variant="outline" size="sm" disabled={data.page <= 1}>
            <Link href={pageHref(Math.max(1, data.page - 1))} aria-disabled={data.page <= 1}>
              Previous
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" disabled={data.page >= data.pageCount}>
            <Link href={pageHref(Math.min(data.pageCount, data.page + 1))} aria-disabled={data.page >= data.pageCount}>
              Next
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
