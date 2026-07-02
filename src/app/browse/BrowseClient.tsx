"use client";

import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import useSWR from "swr";
import { useState, useEffect } from "react";
import { Search, MapPin, X, ArrowUpRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TaskCardData, TaskCard } from "@/components/Taskcard";
import { categoryIcon, categoryTint } from "@/lib/category";
import { supabase } from "@/lib/supabase";

export default function BrowseClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeCategorySlug = searchParams.get("category") || undefined;
  const activeRemoteFilter = searchParams.get("remote") === "true";
  const activeQuery = searchParams.get("q") || undefined;
  const activeLocation = searchParams.get("loc") || undefined;

  const [q, setQ] = useState(activeQuery || "");
  const [loc, setLoc] = useState(activeLocation || "");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setQ(activeQuery || "");
      setLoc(activeLocation || "");
    }, 100);
    return () => clearTimeout(timeout);
  }, [activeQuery, activeLocation]);

  const { data: cats } = useSWR(["browse", "categories"], async () => {
    const { data } = await supabase
      .from("categories")
      .select("id,slug,name,icon,color")
      .order("sort_order");
    return data ?? [];
  });

  const activeCat = cats?.find((c) => c.slug === activeCategorySlug);

  const { data: tasks, isLoading } = useSWR(
    [
      "browse",
      "tasks",
      activeCategorySlug,
      activeRemoteFilter,
      activeQuery,
      activeLocation,
      activeCat?.id,
    ],
    async () => {
      let query = supabase
        .from("tasks")
        .select(
          "id,title,description,budget_min,budget_max,budget_type,location,is_remote,status,application_count,created_at,category_id,categories(name,color)",
        )
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(60);

      if (activeCat) query = query.eq("category_id", activeCat.id);
      if (activeQuery)
        query = query.or(
          `title.ilike.%${activeQuery}%,description.ilike.%${activeQuery}%`,
        );
      if (activeLocation)
        query = query.ilike("location", `%${activeLocation}%`);
      if (activeRemoteFilter) query = query.eq("is_remote", true);

      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as TaskCardData[];
    },
  );

  function updateFilters(
    updates: Record<string, string | undefined | boolean>,
  ) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === false || value === "") {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });
    router.push(`${pathname}?${params.toString()}`);
  }

  function applyFilters(e: React.FormEvent) {
    e.preventDefault();
    updateFilters({ q, loc });
  }

  const hasActiveFilters = !!(
    activeCategorySlug ||
    activeRemoteFilter ||
    activeQuery ||
    activeLocation
  );

  return (
    <>
      <section className="border-b border-white/4 bg-linear-to-b from-white/2 to-transparent backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Browse open tasks
          </h1>
          <p className="mt-2 text-sm text-muted-foreground/80">
            Find premium matching parameters scaling directly to your structural expertise.
          </p>

          <form
            onSubmit={applyFilters}
            className="mt-8 flex flex-col gap-3 sm:flex-row max-w-4xl"
          >
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/6 bg-white/2 px-3.5 shadow-soft transition-all duration-300 focus-within:border-indigo-500/40 focus-within:bg-white/4">
              <Search className="h-4 w-4 text-muted-foreground/70" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search premium projects..."
                className="border-0 bg-transparent h-11 text-sm shadow-none focus-visible:ring-0 placeholder:text-muted-foreground/50"
              />
            </div>
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/6 bg-white/2 px-3.5 shadow-soft transition-all duration-300 focus-within:border-indigo-500/40 focus-within:bg-white/4">
              <MapPin className="h-4 w-4 text-muted-foreground/70" />
              <Input
                value={loc}
                onChange={(e) => setLoc(e.target.value)}
                placeholder="Global or specific location"
                className="border-0 bg-transparent h-11 text-sm shadow-none focus-visible:ring-0 placeholder:text-muted-foreground/50"
              />
            </div>
            <Button
              type="submit"
              className="h-11 px-6 bg-white text-black hover:bg-neutral-200 transition-all duration-200 font-semibold text-sm rounded-xl shadow-md"
            >
              Search parameters
            </Button>
          </form>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-2 lg:sticky lg:top-24 h-fit">
          <div className="flex items-center justify-between mb-4 px-1">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
              Categories
            </h3>
            {hasActiveFilters && (
              <Link
                href={pathname}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Reset options
              </Link>
            )}
          </div>

          <button
            onClick={() => updateFilters({ category: undefined })}
            className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 text-left border ${
              !activeCategorySlug
                ? "bg-linear-to-r from-indigo-500/10 to-pink-500/10 text-purple-400 border-purple-500/20 shadow-inner font-semibold"
                : "border-transparent text-muted-foreground hover:bg-white/3 hover:text-foreground"
            }`}
          >
            All categories
          </button>

          {(cats ?? []).map((c) => {
            const Icon = categoryIcon(c.icon);
            const active = activeCategorySlug === c.slug;
            return (
              <button
                key={c.id}
                onClick={() => updateFilters({ category: c.slug })}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 text-left border ${
                  active
                    ? "bg-linear-to-r from-indigo-500/10 to-pink-500/10 text-purple-400 border-purple-500/20 shadow-inner font-semibold"
                    : "border-transparent text-muted-foreground hover:bg-white/3 hover:text-foreground"
                }`}
              >
                <span
                  className={`grid h-7 w-7 place-items-center rounded-lg bg-linear-to-br ${categoryTint(c.color)} shadow-sm`}
                >
                  <Icon className="h-3.5 w-3.5 stroke-2" />
                </span>
                <span className="truncate">{c.name}</span>
              </button>
            );
          })}

          <button
            onClick={() =>
              updateFilters({ remote: activeRemoteFilter ? undefined : true })
            }
            className={`mt-4 flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 border ${
              activeRemoteFilter
                ? "bg-linear-to-r from-indigo-500/10 to-pink-500/10 text-purple-400 border-purple-500/20 shadow-inner font-semibold"
                : "border-transparent text-muted-foreground hover:bg-white/3 hover:text-foreground"
            }`}
          >
            <span className="flex items-center gap-2">
              Distributed / Remote
            </span>
            {activeRemoteFilter && (
              <X className="h-4 w-4 text-purple-400 stroke-[2.5]" />
            )}
          </button>
        </aside>

        <div>
          <div className="mb-5 flex items-center justify-between px-1">
            <p className="text-xs font-semibold tracking-wider uppercase text-muted-foreground/60">
              {isLoading
                ? "Synchronizing database..."
                : `${tasks?.length ?? 0} active operations found`}
            </p>
          </div>

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="h-48 rounded-2xl border border-white/6 bg-white/2"
                />
              ))}
            </div>
          ) : tasks && tasks.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {tasks.map((t) => (
                <div
                  key={t.id}
                  className="transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_8px_30px_rgb(0,0,0,0.4)]"
                >
                  <TaskCard task={t} />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/8 bg-linear-to-b from-white/1 to-transparent p-12 text-center backdrop-blur-sm">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-white/3 border border-white/6 mb-4 text-muted-foreground/80">
                <Search className="h-5 w-5" />
              </div>
              <p className="font-semibold text-foreground tracking-tight text-lg">
                No active task matrix matches your filters.
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground/70 max-w-md mx-auto leading-relaxed">
                Try widening your geographic boundaries or choose alternative paths to initialize target metrics.
              </p>
              <Button
                asChild
                className="mt-5 bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-medium shadow-md transition-transform duration-300 hover:scale-105"
              >
                <Link href="/post-task" className="flex items-center gap-1.5">
                  Post a task initialization <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
