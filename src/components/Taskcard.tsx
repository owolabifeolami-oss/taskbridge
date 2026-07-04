"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  MapPin,
  Wifi,
  Users,
  Clock,
  ArrowUpRight,
  Bookmark,
  ShieldCheck,
} from "lucide-react";
import { formatBudget, timeAgo } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export type TaskCardData = {
  id: string;
  title: string;
  description: string;
  budget_min: number | null;
  budget_max: number | null;
  budget_type: string;
  location: string | null;
  is_remote: boolean;
  status: string;
  application_count: number;
  created_at: string;
  categories?: { name: string; color: string | null } | null;
};

export function TaskCard({ task }: { task: TaskCardData }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      try {
        const raw = localStorage.getItem("savedTasks") || "[]";
        const arr: string[] = JSON.parse(raw);

        setSaved(arr.includes(task.id));
      } catch {
        setSaved(false);
      }
    }, 300);
  }, [task.id]);

  function toggleSave(e: React.MouseEvent) {
    e.preventDefault();
    try {
      const raw = localStorage.getItem("savedTasks") || "[]";
      const arr: string[] = JSON.parse(raw);
      if (arr.includes(task.id)) {
        const next = arr.filter((id) => id !== task.id);
        localStorage.setItem("savedTasks", JSON.stringify(next));
        setSaved(false);
      } else {
        arr.push(task.id);
        localStorage.setItem("savedTasks", JSON.stringify(arr));
        setSaved(true);
      }
    } catch (err) {
      console.error(err);
    }
  }
  return (
    <Link
      href={`/tasks/${task.id}`}
      className="group relative block rounded-2xl border border-white/6 bg-linear-to-b from-white/2 to-transparent p-5 shadow-soft backdrop-blur-md transition-all duration-300 hover:scale-[1.01] hover:border-indigo-500/30 hover:shadow-[0_12px_40px_-12px_rgba(168,85,247,0.25)]"
    >
      <button
        onClick={toggleSave}
        title={saved ? "Unsave task" : "Save task"}
        className="absolute right-3 top-3 z-10 rounded-lg p-2 text-muted-foreground hover:bg-white/2"
      >
        <Bookmark className={`${saved ? "text-amber-500" : ""} h-4 w-4`} />
      </button>
      {/* Top Header Layer */}
      <div className="mb-3 flex items-start justify-between gap-4">
        <h3 className="line-clamp-2 text-base font-semibold leading-snug tracking-tight text-foreground group-hover:text-indigo-400 transition-colors duration-200">
          {task.title}
        </h3>
        <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
          <ShieldCheck className="h-3 w-3" />
          Verified flow
        </span>
        <Badge
          variant="secondary"
          className="shrink-0 whitespace-nowrap bg-white/6 border border-white/4 px-2.5 py-1 text-xs font-bold tracking-tight text-foreground shadow-sm group-hover:bg-linear-to-r group-hover:from-indigo-500/10 group-hover:to-pink-500/10 group-hover:text-purple-400 group-hover:border-purple-500/20 transition-all duration-300"
        >
          {formatBudget(task.budget_min, task.budget_max, task.budget_type)}
        </Badge>
      </div>

      {/* Description Excerpt */}
      <p className="mb-5 line-clamp-2 text-sm text-muted-foreground/80 leading-relaxed">
        {task.description}
      </p>

      {/* Metadata Pipeline Footer */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 text-xs font-medium text-muted-foreground/70 border-t border-white/3 pt-4">
        <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-500">
          {saved ? "Saved" : "Saveable"}
        </span>
        {task.categories && (
          <span className="rounded-md bg-white/4 border border-white/4 px-2.5 py-0.5 text-[11px] font-semibold text-foreground/90 uppercase tracking-wider">
            {task.categories.name}
          </span>
        )}

        <span className="inline-flex items-center gap-1.5">
          {task.is_remote ? (
            <Wifi className="h-3.5 w-3.5 text-sky-400" />
          ) : (
            <MapPin className="h-3.5 w-3.5 text-rose-400" />
          )}
          {task.is_remote ? "Distributed" : (task.location ?? "Local")}
        </span>

        <span className="inline-flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-amber-400" />
          {task.application_count}{" "}
          {task.application_count === 1 ? "bid proposal" : "bid proposals"}
        </span>

        <span className="inline-flex items-center gap-1.5 ml-auto text-[11px] font-medium text-muted-foreground/50">
          <Clock className="h-3.5 w-3.5 stroke-[1.5]" />
          {timeAgo(task.created_at)}
        </span>
      </div>

      {/* Micro Arrow Indicator Trigger */}
      <div className="absolute bottom-4 right-4 opacity-0 transition-all duration-300 transform translate-x-2 translate-y-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 hidden sm:block">
        <ArrowUpRight className="h-4 w-4 text-purple-400/60" />
      </div>
    </Link>
  );
}
