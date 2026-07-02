import { SiteShell } from "@/components/siteShell";
import Link from "next/link";

export default function NotFound() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <h1 className="text-2xl font-bold">Task not found</h1>
        <Link
          href="/browse"
          className="mt-4 inline-block text-primary hover:underline"
        >
          ← Back to browse
        </Link>
      </div>
    </SiteShell>
  );
}
