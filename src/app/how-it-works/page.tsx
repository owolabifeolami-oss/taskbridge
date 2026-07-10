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
      <section className="relative overflow-hidden border-b border-neutral-100 bg-white">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-neutral-900/5 blur-3xl" />
          <div className="absolute -top-10 right-1/4 h-72 w-72 rounded-full bg-neutral-900/5 blur-3xl" />
        </div>
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">
          <h1 className="text-balance text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl">
            Five steps. <span className="text-neutral-900">Zero anxiety.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-neutral-500">
            TaskBridge is a complete escrow-protected workflow — from posting
            your task to releasing payment on great work.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <ol className="space-y-4">
          {steps.map((s) => (
            <li
              key={s.n}
              className={`flex gap-4 rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(15,15,20,0.06)] sm:gap-5 sm:p-6 ${
                s.highlight ? "border-neutral-900/10 bg-neutral-50" : ""
              }`}
            >
              <div
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-sm font-semibold sm:h-14 sm:w-14 sm:text-base ${
                  s.highlight
                    ? "bg-neutral-900 text-white shadow-sm"
                    : "bg-neutral-100 text-neutral-900"
                }`}
              >
                {s.highlight ? <Lock className="h-4 w-4 sm:h-5 sm:w-5" /> : s.n}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold tracking-tight text-neutral-900 sm:text-lg">
                  {s.title}
                </h3>
                <p className="mt-1 text-sm leading-6 text-neutral-500 sm:text-base">
                  {s.desc}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-center text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
          Our trust promises
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((p) => (
            <div
              key={p.title}
              className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(15,15,20,0.06)]"
            >
              <p.icon className="h-6 w-6 text-neutral-900" />
              <h3 className="mt-3 font-semibold text-neutral-900">{p.title}</h3>
              <p className="mt-1 text-sm leading-6 text-neutral-500">
                {p.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-neutral-900 bg-neutral-900 p-8 text-center text-white shadow-[0_20px_60px_rgba(15,15,20,0.15)] sm:p-10">
          <CheckCircle2 className="mx-auto h-8 w-8 text-white" />
          <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Ready to give it a try?
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-white/80">
            No fee until you fund escrow.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="bg-white text-neutral-900 hover:bg-neutral-100"
            >
              <Link href="/post-task">Post a task</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/browse">Browse tasks</Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
