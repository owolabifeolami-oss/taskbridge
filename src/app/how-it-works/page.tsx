import { Metadata } from "next";
import Link from "next/link";
import {
  Lock,
  ShieldCheck,
  Star,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import SiteShell from "@/components/siteShell";

// Native Next.js Metadata handling replaces TanStack's head method
export const metadata: Metadata = {
  title: "How TaskBridge works · Secure escrow marketplace",
  description:
    "Post a task, choose a vetted provider, fund escrow, and release payment when satisfied. See exactly how TaskBridge keeps every project safe.",
  openGraph: {
    title: "How TaskBridge works",
    description: "Five simple steps. One trust-protected experience.",
  },
};

export default function HowItWorksPage() {
  const steps = [
    {
      n: 1,
      title: "Post your task",
      desc: "Tell us what you need done, your budget, and any location or media.",
    },
    {
      n: 2,
      title: "Review applications",
      desc: "Vetted professionals apply with their bid and approach.",
    },
    {
      n: 3,
      title: "Choose your pro & fund escrow",
      desc: "Pay into escrow — funds are held safely until the job is approved.",
      highlight: true,
    },
    {
      n: 4,
      title: "Work begins, messaging unlocks",
      desc: "Once escrow is funded, you and your pro can chat freely.",
    },
    {
      n: 5,
      title: "Approve & release payment",
      desc: "Happy with the work? Release the funds — instantly.",
    },
  ];

  const promises = [
    {
      icon: Lock,
      title: "Escrow on every job",
      desc: "Money is never released until you say so.",
    },
    {
      icon: ShieldCheck,
      title: "Verified pros",
      desc: "We background-check and review every professional.",
    },
    {
      icon: MessageCircle,
      title: "Protected messaging",
      desc: "Chat unlocks only after escrow is funded — no spam, no leaks.",
    },
    {
      icon: Star,
      title: "Two-way reviews",
      desc: "Both parties review each other after the job.",
    },
  ];

  return (
    <SiteShell>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
          <div className="absolute -top-10 right-1/4 h-72 w-72 rounded-full bg-violet-400/20 blur-3xl" />
        </div>
        <div className="mx-auto max-w-4xl px-6 py-20 text-center">
          <h1 className="text-balance text-4xl font-extrabold tracking-tight sm:text-5xl">
            Five steps.{" "}
            <span className="text-gradient-brand">Zero anxiety.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-muted-foreground">
            TaskBridge is a complete escrow-protected workflow — from posting
            your task to releasing payment on great work.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-16">
        <ol className="space-y-4">
          {steps.map((s) => (
            <li
              key={s.n}
              className={`flex gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm ${
                s.highlight
                  ? "ring-2 ring-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-950/20"
                  : ""
              }`}
            >
              <div
                className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-lg font-bold ${
                  s.highlight
                    ? "bg-indigo-600 text-white shadow-md"
                    : "bg-muted text-foreground"
                }`}
              >
                {s.highlight ? <Lock className="h-5 w-5" /> : s.n}
              </div>
              <div>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-1 text-muted-foreground">{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <h2 className="mb-8 text-center text-2xl font-bold tracking-tight">
          Our trust promises
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((p) => (
            <div
              key={p.title}
              className="rounded-2xl border border-border bg-card p-5 shadow-soft"
            >
              <p.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-3 font-semibold">{p.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 pb-20">
        <div className="rounded-3xl gradient-brand p-10 bg-black text-center text-white shadow-glow">
          <CheckCircle2 className="mx-auto h-8 w-8" />
          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
            Ready to give it a try?
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-white/85">
            No fee until you fund escrow.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {/* Swapped inner Link component pattern to native Next.js Link as wrapper */}
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="bg-white text-foreground hover:bg-white/90"
            >
              <Link href="/post-task">Post a task</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/40 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/browse">Browse tasks</Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
