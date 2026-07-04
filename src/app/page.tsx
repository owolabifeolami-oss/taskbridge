"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Search,
  MapPin,
  ShieldCheck,
  Lock,
  Sparkles,
  ArrowRight,
  Star,
  Trophy,
  CheckCircle2,
  Quote,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProviderCardData, ProviderCard } from "@/components/ProviderCard";
import SiteShell from "@/components/siteShell";
import { TaskCardData, TaskCard } from "@/components/Taskcard";
import { categoryIcon, categoryTint } from "@/lib/category";
import { supabase } from "@/lib/supabase";

// Metadata is handled via Next.js page files, but for standard client/server components layout:
// If this file is placed as 'page.tsx', move metadata to a separate layout configuration or use a separate Server Component.

export default function LandingPage() {
  return (
    <SiteShell>
      <div className="bg-white">
        <Hero />
        <Categories />
        <EscrowFlow />
        <FeaturedTasks />
        <FeaturedProviders />
        <Testimonials />
        <FinalCTA />
      </div>
    </SiteShell>
  );
}

/** Small uppercase kicker used to open every section — gives each block
 *  the same entry point so the eye learns where to look first. */
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-violet-600">
      {children}
    </span>
  );
}

function Hero() {
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  const router = useRouter();

  function go(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (loc) params.set("loc", loc);

    router.push(`/browse?${params.toString()}`);
  }

  return (
    <section className="relative overflow-hidden bg-white">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 left-1/4 h-105 w-105 rounded-full bg-violet-200/40 blur-3xl animate-float-soft" />
        <div
          className="absolute -top-20 right-1/4 h-90 w-90 rounded-full bg-violet-100/50 blur-3xl animate-float-soft"
          style={{ animationDelay: "-3s" }}
        />
      </div>
      <div className="mx-auto max-w-5xl px-6 pb-20 pt-20 text-center sm:pt-28">
        <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
          <Sparkles className="h-3.5 w-3.5" /> Trusted by 50,000+ verified
          professionals
        </span>
        <h1
          className="mt-6 animate-fade-up text-balance text-4xl font-extrabold leading-[1.05] tracking-tight text-neutral-900 sm:text-6xl md:text-7xl"
          style={{ animationDelay: "60ms" }}
        >
          Expert help for{" "}
          <span className="text-gradient-brand">every ambition.</span>
        </h1>
        <p
          className="mx-auto mt-5 max-w-2xl animate-fade-up text-pretty text-base text-neutral-500 sm:text-lg"
          style={{ animationDelay: "120ms" }}
        >
          The premium marketplace connecting world-class pros with high-impact
          tasks. Secure, verified, and protected by built-in escrow.
        </p>

        <form
          onSubmit={go}
          className="mx-auto mt-10 flex max-w-3xl animate-fade-up flex-col gap-2 rounded-3xl border border-neutral-200 bg-white p-2 shadow-lg shadow-neutral-200/50 md:flex-row"
          style={{ animationDelay: "180ms" }}
        >
          <div className="flex flex-1 items-center gap-2 px-3">
            <Search className="h-4 w-4 text-neutral-400" />
            <Input
              placeholder="What do you need help with?"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="border-0 bg-transparent shadow-none focus-visible:ring-0"
            />
          </div>
          <div className="hidden h-8 w-px self-center bg-neutral-200 md:block" />
          <div className="flex flex-1 items-center gap-2 px-3">
            <MapPin className="h-4 w-4 text-neutral-400" />
            <Input
              placeholder="Location or remote"
              value={loc}
              onChange={(e) => setLoc(e.target.value)}
              className="border-0 bg-transparent shadow-none focus-visible:ring-0"
            />
          </div>
          <Button
            type="submit"
            size="lg"
            className="gradient-brand text-white shadow-md hover:opacity-95"
          >
            Search
          </Button>
        </form>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-neutral-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> Identity
            verified
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-4 w-4 text-emerald-600" /> Escrow protected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Two-way
            reviews
          </span>
        </div>
      </div>
    </section>
  );
}

function Categories() {
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    async function fetchCategories() {
      const { data, error } = await supabase
        .from("categories")
        .select("id,slug,name,icon,color,sort_order")
        .order("sort_order");
      if (!error && data) setCategories(data);
    }
    fetchCategories();
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="mb-10 flex items-end justify-between gap-4">
        <div>
          <Eyebrow>Explore</Eyebrow>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900">
            Popular categories
          </h2>
          <p className="mt-1 text-neutral-500">
            Pick from a curated network of specialists.
          </p>
        </div>
        <Link
          href="/browse"
          className="hidden text-sm font-semibold text-violet-600 hover:text-violet-700 sm:inline"
        >
          Browse all →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {categories.map((c) => {
          const Icon = categoryIcon(c.icon);
          return (
            <Link
              key={c.id}
              href={`/browse?category=${c.slug}`}
              className="group rounded-2xl border border-neutral-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-lg "
            >
              <div
                className={`mb-3 grid h-11 w-11 place-items-center rounded-xl bg-linear-to-br ${categoryTint(c.color)} transition-transform duration-200 group-hover:scale-110`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="text-sm font-semibold text-neutral-900">
                {c.name}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function EscrowFlow() {
  const steps = [
    {
      n: 1,
      title: "Post your task",
      desc: "Describe the work and your budget.",
    },
    { n: 2, title: "Choose a pro", desc: "Review verified applications." },
    {
      n: 3,
      title: "Fund escrow",
      desc: "Payment is held safely in trust.",
      highlight: true,
    },
    { n: 4, title: "Work begins", desc: "Collaborate until you're satisfied." },
    {
      n: 5,
      title: "Release payment",
      desc: "Funds released on your approval.",
    },
  ];
  return (
    <section className="mx-6 mb-24 overflow-hidden rounded-[2.5rem] bg-linear-to-r from-indigo-50 via-white to-purple-50 py-20 shadow-indigo-100">
      <div className="mx-auto max-w-7xl px-6 text-center">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
          Trust architecture
        </span>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl text-gray-900">
          Every transaction, visibly protected.
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-gray-600">
          Our built-in escrow holds funds until you approve the work. Messaging
          unlocks the moment escrow is funded.
        </p>

        <div className="relative mt-14 grid gap-8 md:grid-cols-5 md:gap-6">
          <div className="absolute left-0 top-12 hidden h-px w-full bg-gray-200 md:block" />
          {steps.map((s) => (
            <div key={s.n} className="relative z-10 text-center">
              <div
                className={`mx-auto grid h-24 w-24 place-items-center rounded-full border border-gray-200 bg-white shadow-sm transition-transform ${
                  s.highlight ? "ring-8 ring-indigo-100 bg-indigo-50" : ""
                }`}
              >
                {s.highlight ? (
                  <Lock className="h-7 w-7 text-indigo-600" />
                ) : (
                  <span className="text-2xl font-bold text-gray-800">
                    {s.n}
                  </span>
                )}
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">{s.title}</h3>
              <p className="mt-1 text-xs text-gray-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedTasks() {
  const [tasks, setTasks] = useState<TaskCardData[]>([]);

  useEffect(() => {
    async function fetchTasks() {
      const { data, error } = await supabase
        .from("tasks")
        .select(
          "id,title,description,budget_min,budget_max,budget_type,location,is_remote,status,application_count,created_at,categories(name,color)",
        )
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(6);
      if (!error && data) setTasks(data as unknown as TaskCardData[]);
    }
    fetchTasks();
  }, []);

  if (tasks.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="mb-10 flex items-end justify-between gap-4">
        <div>
          <Eyebrow>Open now</Eyebrow>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900">
            Latest open tasks
          </h2>
          <p className="mt-1 text-neutral-500">
            Fresh opportunities posted by clients.
          </p>
        </div>
        <Link
          href="/browse"
          className="text-sm font-semibold text-violet-600 hover:text-violet-700"
        >
          See all <ArrowRight className="inline h-4 w-4" />
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tasks.map((t) => (
          <TaskCard key={t.id} task={t} />
        ))}
      </div>
    </section>
  );
}

function FeaturedProviders() {
  const [providers, setProviders] = useState<ProviderCardData[]>([]);

  useEffect(() => {
    async function fetchProviders() {
      const { data, error } = await supabase
        .from("tbridge_users")
        .select(
          "id,full_name,headline,avatar_url,location,rating_avg,rating_count,completed_jobs,skills",
        )
        .order("rating_avg", { ascending: false })
        .order("completed_jobs", { ascending: false })
        .limit(6);
      if (!error && data) setProviders(data as ProviderCardData[]);
    }
    fetchProviders();
  }, []);

  if (providers.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="mb-10 flex items-end justify-between gap-4">
        <div>
          <Eyebrow>Top rated</Eyebrow>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900">
            Top-rated professionals
          </h2>
          <p className="mt-1 text-neutral-500">
            Verified pros with a proven track record.
          </p>
        </div>
        <Link
          href="/providers"
          className="text-sm font-semibold text-violet-600 hover:text-violet-700"
        >
          See all <ArrowRight className="inline h-4 w-4" />
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {providers.map((p) => (
          <ProviderCard key={p.id} pro={p} />
        ))}
      </div>
    </section>
  );
}

function Testimonials() {
  const items = [
    {
      quote:
        "Funded escrow in two clicks and had a finished kitchen install three days later. The peace of mind is unmatched.",
      name: "Priya M.",
      role: "Homeowner",
    },
    {
      quote:
        "As a designer, I love that I get paid the moment work is approved. No chasing, no awkward emails.",
      name: "Alex T.",
      role: "Product designer",
    },
    {
      quote:
        "The vetting and reviews mean I only meet serious clients. TaskBridge has paid for itself ten times over.",
      name: "Marcus C.",
      role: "Electrician",
    },
  ];
  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="mb-10 flex items-end justify-between gap-4">
        <div>
          <Eyebrow>Testimonials</Eyebrow>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900">
            Loved by both sides of the marketplace
          </h2>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          <span className="font-semibold text-neutral-900">4.9</span>
          <span className="text-sm text-neutral-500">average rating</span>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {items.map((t, i) => (
          <div
            key={i}
            className="relative rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
          >
            <Quote className="absolute right-4 top-4 h-7 w-7 text-violet-100" />
            <p className="text-sm leading-relaxed text-neutral-700">
              &quot;{t.quote}&quot;
            </p>
            <div className="mt-5 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full gradient-brand text-xs font-bold text-white">
                {t.name
                  .split(" ")
                  .map((s) => s[0])
                  .join("")}
              </div>
              <div>
                <div className="text-sm font-semibold text-neutral-900">
                  {t.name}
                </div>
                <div className="text-xs text-neutral-500">{t.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="relative overflow-hidden rounded-[2rem] border border-neutral-200 bg-white p-10 shadow-sm sm:p-16">
        <div className="pointer-events-none absolute -right-32 -top-32 h-72 w-72 rounded-full bg-violet-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-32 h-72 w-72 rounded-full bg-violet-50 blur-3xl" />
        <div className="relative grid items-center gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
              Ready to get your project moving?
            </h2>
            <p className="mt-3 text-neutral-500">
              Post your first task in 60 seconds. No fee until you fund escrow.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            <Button
              asChild
              size="lg"
              className="gradient-brand text-white shadow-md hover:opacity-95"
            >
              <Link href="/post-task">Post a task</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/providers">
                <Trophy className="mr-2 h-4 w-4" /> Browse pros
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
