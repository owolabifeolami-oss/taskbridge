"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProviderCard, ProviderCardData } from "@/components/ProviderCard";
import { supabase } from "@/lib/supabase";
import { SiteShell } from "@/components/siteShell";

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
      <section className="border-b border-border/60 bg-muted/30">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Find a professional
              </h1>
              <p className="mt-1 text-muted-foreground">
                Browse our verified network of top-rated pros.
              </p>
            </div>
            <div className="flex w-full max-w-md items-center gap-2 rounded-2xl border border-border bg-card p-3 shadow-soft">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search providers..."
                className="border-0 bg-transparent px-0 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:ring-0"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => setQ("")}
                className="h-9 px-3"
              >
                Clear
              </Button>
            </div>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-6 py-10">
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-44 rounded-2xl" />
            ))}
          </div>
        ) : data && data.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.map((p) => (
              <ProviderCard key={p.id} pro={p} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
            No providers yet — be the first to sign up and complete your
            profile.
          </div>
        )}
      </div>
    </SiteShell>
  );
}
