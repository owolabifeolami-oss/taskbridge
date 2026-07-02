"use client";

import { Suspense } from "react";
import { SiteShell } from "@/components/siteShell";
import BrowseClient from "./BrowseClient";

export default function BrowsePage() {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-10 text-center text-muted-foreground">
            Loading search filters...
          </div>
        }
      >
        <BrowseClient />
      </Suspense>
    </SiteShell>
  );
}
