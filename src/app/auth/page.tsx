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
} from "lucide-react";

import { useAuth } from "@/app/context/Auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

// ─── Avatar stack data ────────────────────────────────────────────────────────
const AVATARS = [
  { initials: "AK", bg: "bg-violet-100", text: "text-violet-700" },
  { initials: "MR", bg: "bg-sky-100", text: "text-sky-700" },
  { initials: "SL", bg: "bg-pink-100", text: "text-pink-700" },
  { initials: "JP", bg: "bg-emerald-100", text: "text-emerald-700" },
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
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  icon: React.ElementType;
}) {
  return (
    <div className="relative group">
      <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300 group-focus-within:text-violet-500 transition-colors" />
      <Input
        {...props}
        className="
          pl-10 h-11 rounded-xl border-gray-200 bg-[#FAFAF9]
          placeholder:text-gray-300
          focus-visible:border-violet-500
          focus-visible:ring-[3px] focus-visible:ring-violet-500/10
          focus-visible:bg-white
          transition-all
        "
      />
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
    <div className="flex min-h-screen">
      {/* ── LEFT PANEL ── */}
      <div className="hidden lg:flex lg:w-[46%] xl:w-[42%] flex-col justify-between bg-[#0D0B14] px-14 py-12 relative overflow-hidden">
        {/* Ambient glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[480px] h-[480px] rounded-full bg-violet-600/10 blur-[120px]" />
          <div className="absolute bottom-0 left-0 w-[320px] h-[320px] rounded-full bg-indigo-600/10 blur-[100px]" />
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-semibold">TaskBridge</span>
          </Link>
        </div>

        {/* Body */}
        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <p className="text-violet-400/70 text-xs uppercase tracking-[0.2em]">
              Freelance Marketplace
            </p>
            <h1 className="text-white text-5xl font-semibold leading-tight">
              Where talent
              <br />
              meets
              <br />
              <span className="text-violet-400">opportunity.</span>
            </h1>
            <p className="text-white/40 max-w-xs text-sm leading-relaxed">
              Post projects or offer services — TaskBridge connects the right
              people every time.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 rounded-2xl overflow-hidden border border-white/5">
            {STATS.map((s) => (
              <div
                key={s.l}
                className="bg-white/[0.03] p-5 [&:not(:last-child)]:border-r border-white/5"
              >
                <div className="text-white text-lg font-semibold">{s.n}</div>
                <div className="text-white/30 text-xs">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-white/30 text-xs">
          Trusted by 12,000+ professionals.
        </p>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div
        className="flex-1 flex items-center justify-center px-6 py-12 relative"
        style={{ background: "#F7F6FB" }}
      >
        {/* Dot grid texture */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(124,58,237,0.06) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Mobile logo */}
        <div className="lg:hidden absolute top-6 left-6">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-900">TaskBridge</span>
          </Link>
        </div>

        {/* Card */}
        <div
          className="relative z-10 w-full max-w-[400px] bg-white rounded-3xl p-9 sm:p-10"
          style={{
            border: "1px solid rgba(124,58,237,0.1)",
            boxShadow:
              "0 4px 6px rgba(0,0,0,0.04), 0 20px 60px rgba(124,58,237,0.08)",
          }}
        >
          {/* Trust badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-violet-50 border border-violet-100 px-3 py-1 mb-7">
            <div className="w-5 h-5 rounded-full bg-violet-600 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-3 h-3 text-white" />
            </div>
            <span className="text-violet-700 text-xs font-medium">
              Verified &amp; secure platform
            </span>
          </div>

          {/* Heading */}
          <h2 className="text-[22px] font-bold tracking-tight text-gray-900 mb-1">
            {isLogin ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-gray-400 text-sm mb-7">
            {isLogin
              ? "Sign in to your TaskBridge account."
              : "Join thousands of freelancers and clients."}
          </p>

          {/* Google */}
          <Button
            variant="outline"
            className="w-full h-11 rounded-xl border-gray-200 hover:border-violet-300 hover:bg-gray-50 transition-all gap-3 font-medium text-gray-700"
            onClick={signInWithGoogle}
          >
            {/* Inline SVG Google logo — no external dependency */}
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
                fill="#4285F4"
              />
              <path
                d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"
                fill="#34A853"
              />
              <path
                d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
                fill="#FBBC05"
              />
              <path
                d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </Button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-xs text-gray-300">
              or continue with email
            </span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* Segmented tab switcher */}
          <div className="flex gap-0 bg-gray-100 rounded-xl p-1 mb-6">
            {[
              { label: "Sign in", value: true },
              { label: "Create account", value: false },
            ].map(({ label, value }) => (
              <button
                key={label}
                type="button"
                onClick={() => setIsLogin(value)}
                className={`
                  flex-1 py-2 rounded-lg text-sm font-medium transition-all
                  ${
                    isLogin === value
                      ? "bg-white text-violet-600 shadow-sm"
                      : "text-gray-400 hover:text-gray-600"
                  }
                `}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {!isLogin && (
              <IconInput
                icon={User}
                type="text"
                placeholder="Full name"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
              />
            )}

            <IconInput
              icon={Mail}
              type="email"
              placeholder="Email address"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />

            <IconInput
              icon={Lock}
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              required
            />

            <Button
              type="submit"
              disabled={loading}
              className="
                w-full h-11 rounded-xl mt-1
                bg-violet-600 hover:bg-violet-700
                text-white font-semibold text-sm
                transition-all
              "
              style={{ boxShadow: "0 4px 14px rgba(124,58,237,0.35)" }}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {isLogin ? "Sign in" : "Create account"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {/* Legal */}
          <p className="text-center text-xs text-gray-300 mt-5 leading-relaxed">
            By continuing you agree to our{" "}
            <Link
              href="/terms"
              className="text-violet-500 hover:underline font-medium"
            >
              Terms
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="text-violet-500 hover:underline font-medium"
            >
              Privacy Policy
            </Link>
            .
          </p>

          {/* Social proof */}
          <div className="flex items-center gap-3 mt-6 pt-5 border-t border-gray-100">
            <div className="flex">
              {AVATARS.map((av, i) => (
                <div
                  key={av.initials}
                  className={`
                    w-7 h-7 rounded-full border-2 border-white
                    flex items-center justify-center
                    text-[10px] font-semibold
                    ${av.bg} ${av.text}
                    ${i > 0 ? "-ml-2" : ""}
                  `}
                >
                  {av.initials}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 leading-tight">
              Join <span className="font-semibold text-gray-600">12,000+</span>{" "}
              professionals already on TaskBridge
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F6FB]" />}>
      <AuthContent />
    </Suspense>
  );
}
