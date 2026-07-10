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
    setTimeout(() => {
      try {
        const raw = localStorage.getItem("savedProviders") || "[]";
        const arr: string[] = JSON.parse(raw);
        setSaved(arr.includes(pro.id));
      } catch {
        setSaved(false);
      }
    }, 300);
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
      className="group block h-full w-full overflow-hidden rounded-2xl border border-neutral-100 bg-white p-3.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-200 hover:shadow-[0_14px_40px_rgba(15,15,20,0.06)] sm:p-4"
    >
      <div className="flex items-start gap-3 sm:gap-3.5">
        <Avatar className="h-10 w-10 flex-shrink-0 ring-2 ring-white shadow-sm sm:h-12 sm:w-12">
          {pro.avatar_url && (
            <AvatarImage src={pro.avatar_url} alt={pro.full_name ?? ""} />
          )}
          <AvatarFallback className="bg-neutral-900 text-[11px] font-semibold text-white sm:text-xs">
            {initials(pro.full_name)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h4 className="truncate text-[14px] font-semibold leading-5 text-neutral-900 group-hover:text-neutral-950 sm:text-sm">
                  {pro.full_name ?? "Professional"}
                </h4>
                {pro.badges && pro.badges.length > 0 ? (
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-neutral-900 sm:h-4 sm:w-4" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-neutral-300 sm:h-4 sm:w-4" />
                )}
              </div>

              <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-neutral-500 sm:truncate sm:text-xs">
                {pro.headline ?? "Verified provider"}
              </p>
            </div>

            <button
              onClick={toggleSave}
              title={saved ? "Unsave provider" : "Save provider"}
              className="ml-1 inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-neutral-50 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 sm:h-8 sm:w-8"
            >
              <Heart
                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
                  saved ? "fill-neutral-900 text-neutral-900" : ""
                }`}
              />
            </button>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-neutral-500">
            <span className="inline-flex items-center gap-1">
              <Star className="h-3 w-3 fill-neutral-900 text-neutral-900" />
              <span className="font-semibold text-neutral-900">
                {pro.rating_avg.toFixed(1)}
              </span>
              <span>({pro.rating_count})</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Trophy className="h-3 w-3 text-neutral-700" />
              {pro.completed_jobs} jobs
            </span>
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] text-neutral-500 sm:text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-2 py-0.5 font-medium text-white">
              <ShieldCheck className="h-3 w-3" />
              {availability.statusLabel}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5">
              <Clock3 className="h-3 w-3" />
              {availability.responseTime}
            </span>
          </div>

          {verificationBadges.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {verificationBadges.slice(0, 2).map((badge) => (
                <span
                  key={badge.label}
                  className="rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-medium text-neutral-700 sm:text-[11px]"
                >
                  {badge.label}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {pro.skills && pro.skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {pro.skills.slice(0, 3).map((s) => (
            <span
              key={s}
              className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-700 sm:px-2.5 sm:text-[11px]"
            >
              {s}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}
