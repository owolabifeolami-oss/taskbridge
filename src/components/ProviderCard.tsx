"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Star, Trophy, ShieldCheck, Heart, Clock3 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { getAvailabilityStatus, getVerificationBadges } from "@/lib/profile";

export type ProviderCardData = {
  id: string;
  full_name: string | null;
  headline: string | null;
  avatar_url: string | null;
  location: string | null;
  rating_avg: number;
  rating_count: number;
  completed_jobs: number;
  skills: string[] | null;
  badges?: string[] | null;
};

export function ProviderCard({ pro }: { pro: ProviderCardData }) {
  const [saved, setSaved] = useState(false);
  const verificationBadges = getVerificationBadges({
    badges: pro.badges,
    portfolio_urls: [] as string[],
    skills: pro.skills,
    completed_jobs: pro.completed_jobs,
    rating_avg: pro.rating_avg,
    is_provider: true,
  });
  const availability = getAvailabilityStatus({
    availability_status: "available",
    response_time: "Usually replies within 1 day",
    is_provider: true,
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem("savedProviders") || "[]";
      const arr: string[] = JSON.parse(raw);
      setSaved(arr.includes(pro.id));
    } catch {
      setSaved(false);
    }
  }, [pro.id]);

  function toggleSave(e: React.MouseEvent) {
    e.preventDefault();
    try {
      const raw = localStorage.getItem("savedProviders") || "[]";
      const arr: string[] = JSON.parse(raw);
      if (arr.includes(pro.id)) {
        const next = arr.filter((id) => id !== pro.id);
        localStorage.setItem("savedProviders", JSON.stringify(next));
        setSaved(false);
      } else {
        arr.push(pro.id);
        localStorage.setItem("savedProviders", JSON.stringify(arr));
        setSaved(true);
      }
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <Link
      href={`/providers/${pro.id}`}
      className="group block rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-glow relative"
    >
      <button
        onClick={toggleSave}
        title={saved ? "Unsave provider" : "Save provider"}
        className="absolute right-3 top-3 z-10 rounded-lg p-2 text-muted-foreground hover:bg-muted/20"
      >
        <Heart
          className={`h-4 w-4 ${saved ? "text-pink-500 fill-pink-500" : ""}`}
        />
      </button>

      <div className="flex items-start gap-4">
        <Avatar className="h-14 w-14 ring-2 ring-background">
          {pro.avatar_url && (
            <AvatarImage src={pro.avatar_url} alt={pro.full_name ?? ""} />
          )}
          <AvatarFallback className="gradient-brand text-sm font-bold text-white">
            {initials(pro.full_name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h4 className="truncate font-semibold group-hover:text-primary">
              {pro.full_name ?? "Professional"}
            </h4>
            {pro.badges && pro.badges.length > 0 ? (
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
            ) : (
              <ShieldCheck className="h-4 w-4 shrink-0 text-muted-foreground/40" />
            )}
          </div>
          <p className="truncate text-sm text-muted-foreground">
            {pro.headline ?? "Verified provider"}
          </p>
          <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-foreground">
                {pro.rating_avg.toFixed(1)}
              </span>
              <span>({pro.rating_count})</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Trophy className="h-3.5 w-3.5" />
              {pro.completed_jobs} jobs
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-primary">
              <ShieldCheck className="h-3 w-3" />
              {availability.statusLabel}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5">
              <Clock3 className="h-3 w-3" />
              {availability.responseTime}
            </span>
          </div>
          {verificationBadges.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {verificationBadges.map((badge) => (
                <span
                  key={badge.label}
                  className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary"
                >
                  {badge.label}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      {pro.skills && pro.skills.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {pro.skills.slice(0, 4).map((s) => (
            <span
              key={s}
              className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground"
            >
              {s}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}
