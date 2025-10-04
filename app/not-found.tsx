import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">Page not found</h1>
        <p className="text-muted-foreground">
          The page you are looking for might have been removed or is temporarily unavailable.
        </p>
      </div>
      <Button asChild>
        <Link href="/">Return home</Link>
      </Button>
    </main>
  );
}
