import { Suspense } from "react";
import { getSession } from "@/server/auth/session";

export const metadata = { title: "Home · My Stories" };

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col gap-2 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        <Suspense fallback="Welcome">
          <Greeting />
        </Suspense>
      </h1>
      <p className="text-muted-foreground">This is your home page.</p>
    </div>
  );
}

async function Greeting() {
  const session = await getSession();
  const name = session?.user.name;
  return <>{name ? `Welcome, ${name}` : "Welcome"}</>;
}
