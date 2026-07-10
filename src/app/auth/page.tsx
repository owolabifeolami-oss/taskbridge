"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  Loader2,
  Mail,
  Lock,
  User,
  ShieldCheck,
  MoveLeft,
} from "lucide-react";

import { useAuth } from "@/app/context/Auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FaGoogle } from "react-icons/fa";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

// ─── Avatar stack data ────────────────────────────────────────────────────────
const AVATARS = [
  { initials: "AK", bg: "bg-neutral-800", text: "text-neutral-100" },
  { initials: "MR", bg: "bg-neutral-700", text: "text-neutral-100" },
  { initials: "SL", bg: "bg-neutral-900", text: "text-neutral-100" },
  { initials: "JP", bg: "bg-neutral-600", text: "text-neutral-100" },
];

// ─── Stats ────────────────────────────────────────────────────────────────────
const STATS = [
  { n: "12k+", l: "Professionals" },
  { n: "98%", l: "Satisfaction" },
  { n: "48h", l: "Avg. match time" },
];

// ─── IconInput ────────────────────────────────────────────────────────────────
function IconInput({
  icon: Icon,
  label,
  id,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  icon: React.ElementType;
  label?: string;
  id?: string;
}) {
  return (
    <div className="space-y-1">
      {label && id && (
        <Label htmlFor={id} className="text-xs font-medium text-neutral-800">
          {label}
        </Label>
      )}
      <div className="relative group">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 group-focus-within:text-neutral-900 transition-colors" />
        <Input
          id={id}
          {...props}
          className="
            h-10 w-full pl-9 rounded-xl border border-neutral-200 bg-neutral-50
            text-neutral-900
            placeholder:text-neutral-400
            focus-visible:border-neutral-900
            focus-visible:ring-2 focus-visible:ring-neutral-200
            focus-visible:bg-white
            transition-all
          "
        />
      </div>
    </div>
  );
}

// ─── AuthContent ──────────────────────────────────────────────────────────────
function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, signIn, signUp, signInWithGoogle } = useAuth();

  const redirect = searchParams.get("redirect") || "/dashboard";
  const [isLogin, setIsLogin] = useState(searchParams.get("mode") !== "signup");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "client" as "client" | "provider",
  });

  useEffect(() => {
    if (user) router.push(redirect);
  }, [user, router, redirect]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await signIn(formData.email, formData.password);
        if (error) throw new Error(error);
        toast.success("Welcome back!");
        router.push(redirect);
      } else {
        const { error } = await signUp(
          formData.email,
          formData.password,
          formData.fullName,
        );
        if (error) throw new Error(error);
        toast.success("Account created successfully.");
        router.push(redirect);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-white">
      {/* LEFT PANEL – full height, dark (desktop only) */}
      <div className="relative hidden h-screen w-[42%] flex-col border-r border-neutral-200 bg-black px-7 py-6 text-neutral-50 lg:flex">
        {/* Background texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(circle at 0 0, rgba(255,255,255,0.06) 0, transparent 50%), radial-gradient(circle at 100% 100%, rgba(255,255,255,0.08) 0, transparent 55%)",
          }}
        />

        {/* Content column */}
        <div className="relative z-10 flex h-full flex-col gap-6">
          {/* Top: logo */}
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-2xl border border-neutral-800 bg-neutral-900">
                <Briefcase className="h-4 w-4 text-neutral-50" />
              </div>
              <span className="text-sm font-semibold tracking-tight text-neutral-50">
                TaskBridge
              </span>
            </Link>
          </div>

          {/* Middle: hero + features */}
          <div className="flex flex-1 flex-col justify-center gap-5">
            <div className="space-y-2.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-500">
                Freelance marketplace
              </p>
              <h1 className="text-[24px] font-semibold leading-snug">
                Where <span className="text-neutral-400">teams</span> and talent
                work better together.
              </h1>
              <p className="max-w-sm text-xs text-neutral-400">
                TaskBridge connects companies and independent professionals
                worldwide with fast matching, clear communication, and built‑in
                workflows.
              </p>
            </div>

            {/* Feature bullets */}
            <div className="space-y-3">
              {[
                {
                  title: "Match in hours",
                  desc: "Smart recommendations connect you with the right people fast.",
                },
                {
                  title: "Verified professionals",
                  desc: "Profiles, reviews, and portfolios you can actually trust.",
                },
                {
                  title: "Secure payments",
                  desc: "Milestones and protected payouts keep both sides covered.",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-900">
                    <span className="h-1.5 w-1.5 rounded-full bg-neutral-200" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[12px] font-medium text-neutral-50">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-neutral-500">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom: stats + avatars + testimonial */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="grid flex-1 grid-cols-3 gap-2 rounded-2xl border border-neutral-800 bg-neutral-950 p-2.5 text-left text-[11px]">
                {STATS.map((s) => (
                  <div key={s.l} className="space-y-0.5">
                    <div className="text-sm font-semibold text-neutral-50">
                      {s.n}
                    </div>
                    <div className="text-[10px] text-neutral-500">{s.l}</div>
                  </div>
                ))}
              </div>

              <div className="hidden flex-col items-end gap-1.5 sm:flex">
                <div className="flex">
                  {AVATARS.map((av, i) => (
                    <div
                      key={av.initials}
                      className={`
                        flex h-6 w-6 items-center justify-center rounded-full border-2 border-black
                        text-[9px] font-semibold
                        ${av.bg} ${av.text}
                        ${i > 0 ? "-ml-2" : ""}
                      `}
                    >
                      {av.initials}
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-neutral-500">
                  Trusted by <span className="font-semibold">12,000+</span>{" "}
                  professionals.
                </p>
              </div>
            </div>

            {/* Testimonial */}
            <div className="rounded-2xl border border-neutral-800 bg-neutral-950 px-3 py-2.5">
              <p className="text-[11px] text-neutral-200">
                “TaskBridge helps us spin up project teams across timezones
                without the usual chaos. Everything lives in one place.”
              </p>
              <p className="mt-1 text-[10px] font-medium text-neutral-500">
                Sofia – Operations Lead
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE – white background + mobile brand strip + card */}
      <div className="flex min-h-screen flex-1 flex-col bg-white">
        {/* Mobile brand strip (shows what the left panel shows on desktop) */}
        <div className="border-b border-neutral-100 bg-black px-4 py-4 text-neutral-50 lg:hidden">
          {/* Top: logo + back */}
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-2xl border border-neutral-800 bg-neutral-900">
                <Briefcase className="h-4 w-4 text-neutral-50" />
              </div>
              <span className="text-sm font-semibold tracking-tight text-neutral-50">
                TaskBridge
              </span>
            </Link>

            <Link
              href="/"
              className="group inline-flex items-center gap-2 text-[11px] font-medium text-neutral-400 transition-all duration-300 hover:text-neutral-200"
            >
              <MoveLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
              <span className="transition-all duration-300 group-hover:underline underline-offset-4">
                Back to home
              </span>
            </Link>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-500">
              Freelance marketplace
            </p>
            <p className="text-[14px] font-semibold leading-snug">
              Work with vetted professionals, anywhere.
            </p>
            <p className="text-[11px] text-neutral-400">
              Match with the right people fast, keep conversations and payments
              in one place.
            </p>
          </div>

          <div className="mt-3 flex gap-3 text-[10px] text-neutral-400">
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>Projects starting every hour</span>
            </div>
            <div className="hidden items-center gap-1.5 xs:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-neutral-500" />
              <span>Verified talent only</span>
            </div>
          </div>
        </div>

        {/* Card wrapper */}
        <div className="flex flex-1 items-center justify-center px-4 py-6 sm:px-5 md:px-8">
          <Card className="relative w-full max-w-sm border-neutral-200 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
            {/* CardHeader without mobile logo */}
            <CardHeader className="space-y-2 pt-6 pb-3 sm:pt-7 sm:pb-3">
              <div className="inline-flex items-center gap-2 rounded-full w-fit border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] font-medium text-neutral-700">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-black text-white">
                  <ShieldCheck className="h-3 w-3" />
                </span>
                Verified & secure
              </div>

              <div>
                <CardTitle className="text-[19px] font-semibold tracking-tight text-neutral-900">
                  {isLogin ? "Welcome back" : "Create your account"}
                </CardTitle>
                <CardDescription className="mt-0.5 text-[13px] text-neutral-500">
                  {isLogin
                    ? "Sign in to your TaskBridge account."
                    : "Join thousands of freelancers and clients."}
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 pb-4 pt-0">
              {/* Google */}
              <Button
                variant="outline"
                type="button"
                onClick={signInWithGoogle}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border-neutral-200 bg-white text-[13px] font-medium text-neutral-800 hover:border-neutral-300 hover:bg-neutral-50"
              >
                <FaGoogle />
                Continue with Google
              </Button>

              <div className="flex items-center gap-3">
                <Separator className="flex-1 bg-neutral-100" />
                <span className="text-[11px] text-neutral-400">
                  or with email
                </span>
                <Separator className="flex-1 bg-neutral-100" />
              </div>

              {/* Tabs (sign in / create) */}
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-neutral-100 p-1 text-[11px] font-medium">
                <button
                  type="button"
                  onClick={() => setIsLogin(true)}
                  className={`rounded-lg py-1.5 transition-all ${
                    isLogin
                      ? "bg-white text-neutral-900 shadow-sm"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => setIsLogin(false)}
                  className={`rounded-lg py-1.5 transition-all ${
                    !isLogin
                      ? "bg-white text-neutral-900 shadow-sm"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  Create account
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-3">
                {!isLogin && (
                  <IconInput
                    icon={User}
                    id="fullName"
                    label="Full name"
                    type="text"
                    placeholder="Jane Doe"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    autoComplete="name"
                  />
                )}

                <IconInput
                  icon={Mail}
                  id="email"
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                  autoComplete="email"
                />

                <IconInput
                  icon={Lock}
                  id="password"
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  required
                  autoComplete={isLogin ? "current-password" : "new-password"}
                />

                <Button
                  type="submit"
                  disabled={loading}
                  className="mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-black text-[13px] font-semibold text-white hover:bg-neutral-900"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      {isLogin ? "Sign in" : "Create account"}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="flex flex-col gap-3 pb-4 pt-0">
              <p className="text-center text-[10px] leading-relaxed text-neutral-400">
                By continuing you agree to our{" "}
                <Link
                  href="/terms"
                  className="font-medium text-neutral-800 underline-offset-4 hover:underline"
                >
                  Terms
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-neutral-800 underline-offset-4 hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>

              <div className="flex items-center gap-2 border-t border-neutral-100 pt-3">
                <div className="flex">
                  {AVATARS.map((av, i) => (
                    <div
                      key={av.initials}
                      className={`
                        flex h-6 w-6 items-center justify-center rounded-full border-2 border-white
                        text-[9px] font-semibold
                        ${av.bg} ${av.text}
                        ${i > 0 ? "-ml-2" : ""}
                      `}
                    >
                      {av.initials}
                    </div>
                  ))}
                </div>
                <p className="text-[10px] leading-tight text-neutral-500">
                  Join{" "}
                  <span className="font-semibold text-neutral-900">
                    12,000+
                  </span>{" "}
                  professionals already on TaskBridge.
                </p>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <AuthContent />
    </Suspense>
  );
}
