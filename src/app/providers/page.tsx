"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProviderCard, ProviderCardData } from "@/components/ProviderCard";
import { supabase } from "@/lib/supabase";
import SiteShell from "@/components/siteShell";

export default function ProvidersPage() {
  const [data, setData] = useState<ProviderCardData[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    async function fetchProviders() {
      try {
        setIsLoading(true);
        let query = supabase
          .from("tbridge_users")
          .select(
            "id,full_name,headline,avatar_url,location,rating_avg,rating_count,completed_jobs,skills",
          )
          .order("rating_avg", { ascending: false })
          .order("completed_jobs", { ascending: false })
          .limit(60);

        if (q.trim().length) {
          const qv = q.trim();
          query = query.or(
            `full_name.ilike.%${qv}%,headline.ilike.%${qv}%,location.ilike.%${qv}%`,
          );
        }

        const { data: profiles, error } = await query;
        if (error) throw error;

        const proList = (profiles as ProviderCardData[]) ?? [];
        const providerIds = proList.map((p) => p.id);

        if (providerIds.length) {
          const { data: ubData } = await supabase
            .from("user_badges")
            .select("user_id,badges(slug,name)")
            .in("user_id", providerIds as string[]);

          const badgeMap = new Map<string, string[]>();
          (ubData ?? []).forEach((ub: any) => {
            const uid = ub.user_id as string;
            const slug = Array.isArray(ub.badges)
              ? ub.badges[0]?.slug
              : ub.badges?.slug;
            if (!slug) return;
            const arr = badgeMap.get(uid) ?? [];
            arr.push(slug);
            badgeMap.set(uid, arr);
          });

          setData(
            proList.map((p) => ({ ...p, badges: badgeMap.get(p.id) ?? [] })),
          );
        } else {
          setData(proList);
        }
      } catch (error) {
        console.error("Error fetching providers:", error);
        setData([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchProviders();
  }, [q]);

  return (
    <SiteShell>
      {/* HERO + SEARCH: centered, responsive */}
      <section className="border-b border-neutral-100 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
                Find a professional
              </h1>
              <p className="mt-2 text-sm text-neutral-500">
                Browse our verified network of top-rated pros.
              </p>
            </div>

            {/* Search bar: full width on mobile, tighter on desktop */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="w-full max-w-md"
            >
              <div className="flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-3 py-2 shadow-sm transition-all duration-150 focus-within:border-neutral-900 focus-within:ring-2 focus-within:ring-neutral-900/10">
                <Search className="h-4 w-4 flex-shrink-0 text-neutral-400" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search providers by name, role, or location"
                  className="h-9 flex-1 border-0 bg-transparent px-0 text-sm text-neutral-900 shadow-none placeholder:text-neutral-400 focus-visible:ring-0"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQ("")}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* GRID SECTION */}
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header text above grid */}
        <div className="mb-4 flex items-center justify-between text-xs text-neutral-500">
          <p className="font-medium uppercase tracking-[0.16em]">
            {isLoading
              ? "Loading providers..."
              : `${data?.length ?? 0} professionals`}
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-44 rounded-2xl border border-neutral-100 bg-neutral-50"
              />
            ))}
          </div>
        ) : data && data.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((p, i) => (
              <div
                key={p.id}
                style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
                className="h-full animate-fadeUp"
              >
                <ProviderCard pro={p} />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/70 p-12 text-center">
            <div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-full bg-white text-neutral-400 shadow-sm">
              <Search className="h-4 w-4" />
            </div>
            <p className="text-base font-semibold text-neutral-900">
              No providers found
            </p>
            <p className="mt-1 text-sm text-neutral-500">
              Try a different search term or check back later.
            </p>
          </div>
        )}
      </div>
    </SiteShell>
  );
}
