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
      if (activeQuery) {
        query = query.or(
          `title.ilike.%${activeQuery}%,description.ilike.%${activeQuery}%`,
        );
      }
      if (activeLocation) {
        query = query.ilike("location", `%${activeLocation}%`);
      }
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
      {/* HERO / SEARCH */}
      <section className="border-b border-neutral-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
            Browse open tasks
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Find work that matches your skills, wherever you are.
          </p>

          <form
            onSubmit={applyFilters}
            className="mt-7 flex max-w-4xl flex-col gap-3 sm:flex-row"
          >
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3.5 shadow-sm transition-all duration-150 focus-within:border-neutral-900 focus-within:ring-2 focus-within:ring-neutral-900/10">
              <Search className="h-4 w-4 text-neutral-400" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search tasks..."
                className="h-11 flex-1 border-0 bg-transparent text-sm shadow-none focus-visible:ring-0 placeholder:text-neutral-400"
              />
            </div>

            <div className="flex flex-1 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3.5 shadow-sm transition-all duration-150 focus-within:border-neutral-900 focus-within:ring-2 focus-within:ring-neutral-900/10">
              <MapPin className="h-4 w-4 text-neutral-400" />
              <Input
                value={loc}
                onChange={(e) => setLoc(e.target.value)}
                placeholder="Anywhere, or a specific city"
                className="h-11 flex-1 border-0 bg-transparent text-sm shadow-none focus-visible:ring-0 placeholder:text-neutral-400"
              />
            </div>

            <Button
              type="submit"
              className="h-11 rounded-xl bg-neutral-900 px-6 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-neutral-800"
            >
              Search
            </Button>
          </form>
        </div>
      </section>

      {/* MAIN LAYOUT */}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:grid-cols-[260px_1fr]">
        {/* SIDEBAR */}
        <aside className="h-fit space-y-1.5 rounded-2xl border border-neutral-100 bg-white p-3.5 shadow-sm lg:sticky lg:top-24">
          <div className="mb-2 flex items-center justify-between px-1">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
              Categories
            </h3>
            {hasActiveFilters && (
              <Link
                href={pathname}
                className="text-[11px] font-semibold text-neutral-700 hover:text-neutral-900"
              >
                Reset
              </Link>
            )}
          </div>

          {/* All categories – subtle active state */}
          <button
            onClick={() => updateFilters({ category: undefined })}
            className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm font-medium text-left transition-all duration-150 ${
              !activeCategorySlug
                ? "border-neutral-900 bg-neutral-900 text-white shadow-sm"
                : "border-transparent bg-white text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900"
            }`}
          >
            <span>All categories</span>
          </button>

          {(cats ?? []).map((c) => {
            const Icon = categoryIcon(c.icon);
            const active = activeCategorySlug === c.slug;
            return (
              <button
                key={c.id}
                onClick={() => updateFilters({ category: c.slug })}
                className={`mt-1 flex w-full items-center gap-3 rounded-lg border px-3.5 py-2 text-sm font-medium text-left transition-all duration-150 ${
                  active
                    ? "border-neutral-900 bg-neutral-900 text-white shadow-sm"
                    : "border-neutral-100 bg-white text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900"
                }`}
              >
                <span
                  className={
                    active
                      ? "grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white text-neutral-900"
                      : "grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-neutral-900 text-white"
                  }
                >
                  <Icon className="h-3.5 w-3.5 stroke-[2]" />
                </span>
                <span className="truncate">{c.name}</span>
              </button>
            );
          })}

          {/* Remote only */}
          <button
            onClick={() =>
              updateFilters({ remote: activeRemoteFilter ? undefined : true })
            }
            className={`mt-4 flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
              activeRemoteFilter
                ? "border-neutral-900 bg-neutral-900 text-white shadow-sm"
                : "border-neutral-100 bg-white text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900"
            }`}
          >
            <span>Remote only</span>
            {activeRemoteFilter && <X className="h-4 w-4 stroke-[2.5]" />}
          </button>
        </aside>

        {/* RESULTS */}
        <div>
          <div className="mb-4 flex items-center justify-between px-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-400">
              {isLoading
                ? "Loading tasks..."
                : `${tasks?.length ?? 0} open tasks`}
            </p>
          </div>

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="h-48 rounded-2xl border border-neutral-100 bg-neutral-50"
                />
              ))}
            </div>
          ) : tasks && tasks.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {tasks.map((t, i) => (
                <div
                  key={t.id}
                  style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
                  className="animate-fadeUp rounded-2xl border border-neutral-100 bg-white/95 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(15,15,20,0.08)]"
                >
                  <TaskCard task={t} />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/80 p-10 text-center">
              <div className="mb-4 mx-auto grid h-12 w-12 place-items-center rounded-xl border border-neutral-200 bg-white text-neutral-400 shadow-sm">
                <Search className="h-5 w-5" />
              </div>
              <p className="text-lg font-semibold tracking-tight text-neutral-900">
                No tasks match your filters
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-neutral-500">
                Try a broader search, a different location, or clear a filter to
                see more.
              </p>
              <Button
                asChild
                className="mt-5 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors duration-150 hover:bg-neutral-800"
              >
                <Link href="/post-task" className="flex items-center gap-1.5">
                  Post a task
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
