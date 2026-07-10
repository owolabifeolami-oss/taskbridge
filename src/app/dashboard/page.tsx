"use client";

import Link from "next/link";
import { useEffect, useState, useCallback, memo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Loader2,
  Briefcase,
  FileText,
  MessageSquare,
  Wallet,
  Bell,
  Plus,
  Trophy,
  Star,
  Inbox,
  TrendingUp,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { formatBudget, formatCurrency, initials, timeAgo } from "@/lib/format";
import { toast } from "sonner";
import SiteShell from "@/components/siteShell";
import { supabase } from "@/lib/supabase";
import { useAuth } from "../context/Auth-context";

// Shared glass card style: white, blur, subtle border & shadow
const baseCard =
  "overflow-hidden rounded-2xl border border-white/30 bg-white/85 " +
  "backdrop-blur-lg shadow-[0_18px_45px_rgba(15,15,20,0.08)] " +
  "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_60px_rgba(15,15,20,0.14)]";

// Simple entry animation (add keyframes in global CSS, see below)
const animated = "animate-dash-in";

// Skeleton for loading state
const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="h-6 w-40 rounded-md bg-muted" />
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-24 rounded-2xl bg-muted" />
      ))}
    </div>
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="h-60 rounded-2xl bg-muted lg:col-span-2" />
      <div className="h-60 rounded-2xl bg-muted" />
    </div>
  </div>
);

// Empty state
interface EmptyStateProps {
  title: string;
  subtitle?: string;
  cta?: React.ReactNode;
  icon?: React.ElementType;
}

function EmptyState({ title, subtitle, cta, icon: Icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background px-8 py-10 text-center">
      {Icon && (
        <div className="mb-3 rounded-full bg-muted/70 p-3">
          <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
      )}
      <p className="text-sm font-medium text-foreground">{title}</p>
      {subtitle && (
        <p className="mt-2 max-w-xs text-[11px] text-muted-foreground">
          {subtitle}
        </p>
      )}
      {cta && <div className="mt-4">{cta}</div>}
    </div>
  );
}

// Stat cards
interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  trend?: { value: number; direction: "up" | "down" };
}

const StatCard = memo(({ icon: Icon, label, value, trend }: StatCardProps) => (
  <Card
    className={
      baseCard +
      " flex h-full flex-col justify-center border border-white/40 bg-white/90"
    }
  >
    <CardContent className="flex items-center gap-3 p-4">
      <div className="relative grid h-11 w-11 place-items-center rounded-xl bg-black/5 text-foreground ring-1 ring-black/5 transition-transform">
        <Icon className="h-5 w-5" />
        {trend && (
          <span
            className={`absolute -right-1 -top-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
              trend.direction === "up"
                ? "bg-emerald-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            {trend.direction === "up" ? "↑" : "↓"}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-1 text-xl font-semibold text-foreground tabular-nums">
          {value}
        </p>
      </div>
    </CardContent>
  </Card>
));

StatCard.displayName = "StatCard";

export default function Dashboard() {
  const { user } = useAuth();
  const userId = user?.id;

  const [myTasks, setMyTasks] = useState<any[]>([]);
  const [myApps, setMyApps] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [escrows, setEscrows] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [recommendedTasks, setRecommendedTasks] = useState<any[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([]);
  const [notificationFilter, setNotificationFilter] = useState<
    "all" | "unread"
  >("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedProviders, setSavedProviders] = useState<string[]>([]);
  const [savedTasks, setSavedTasks] = useState<string[]>([]);

  // Local storage
  useEffect(() => {
    if (typeof window === "undefined") return;

    const timer = window.setTimeout(() => {
      try {
        setSavedProviders(
          JSON.parse(localStorage.getItem("savedProviders") || "[]"),
        );
        setSavedTasks(JSON.parse(localStorage.getItem("savedTasks") || "[]"));

        const viewedTasks =
          (JSON.parse(
            localStorage.getItem("recentlyViewedTasks") || "[]",
          ) as any[]) ?? [];
        const viewedProviders =
          (JSON.parse(
            localStorage.getItem("recentlyViewedProviders") || "[]",
          ) as any[]) ?? [];

        setRecentlyViewed([...viewedTasks, ...viewedProviders].slice(0, 6));
      } catch (e) {
        console.warn("Failed to load local storage:", e);
        setSavedProviders([]);
        setSavedTasks([]);
        setRecentlyViewed([]);
      }
    }, 200);

    return () => window.clearTimeout(timer);
  }, []);

  const fetchDashboardData = useCallback(async () => {
    if (!userId) return;

    setIsLoading(true);
    setError(null);

    try {
      const [
        tasksRes,
        recommendedRes,
        appsRes,
        profileRes,
        escrowsRes,
        notifsRes,
      ] = await Promise.all([
        supabase
          .from("tasks")
          .select(
            "id,title,status,budget_min,budget_max,budget_type,application_count,created_at",
          )
          .eq("owner_id", userId)
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("tasks")
          .select(
            "id,title,status,budget_min,budget_max,budget_type,created_at,description,location",
          )
          .neq("owner_id", userId)
          .eq("status", "open")
          .order("created_at", { ascending: false })
          .limit(8),
        supabase
          .from("applications")
          .select("id,status,bid_amount,created_at,task_id")
          .eq("provider_id", userId)
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("tbridge_users")
          .select("*")
          .eq("id", userId)
          .maybeSingle(),
        supabase
          .from("escrow_transactions")
          .select("*")
          .or(`client_id.eq.${userId},provider_id.eq.${userId}`)
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("notifications")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(8),
      ]);

      const errors = [
        tasksRes.error,
        recommendedRes.error,
        appsRes.error,
        profileRes.error,
        escrowsRes.error,
        notifsRes.error,
      ].filter(Boolean);

      if (errors.length) {
        console.error("Dashboard errors:", errors[0]);
        throw errors[0];
      }

      setMyTasks(tasksRes.data ?? []);
      setProfile(profileRes.data);
      setEscrows(escrowsRes.data ?? []);
      setNotifications(notifsRes.data ?? []);

      const profileSkills = ((profileRes.data?.skills as string[] | null) ?? [])
        .map((skill) => skill.toLowerCase())
        .filter(Boolean);

      const filteredRecommended = (recommendedRes.data ?? []).filter(
        (task: any) => {
          if (!profileSkills.length) return true;
          const haystack =
            `${task.title ?? ""} ${task.description ?? ""}`.toLowerCase();
          return profileSkills.some((skill) => haystack.includes(skill));
        },
      );

      setRecommendedTasks(filteredRecommended.slice(0, 5));

      const rawApps = appsRes.data ?? [];
      const taskIds = rawApps.map((a) => a.task_id);
      let linkedTasks: any[] = [];

      if (taskIds.length) {
        const { data, error: tasksError } = await supabase
          .from("tasks")
          .select("id,title,status")
          .in("id", taskIds);

        if (!tasksError) {
          linkedTasks = data ?? [];
        }
      }

      const taskMap = new Map(linkedTasks.map((t) => [t.id, t]));
      setMyApps(
        rawApps.map((a) => ({ ...a, task: taskMap.get(a.task_id) ?? null })),
      );
    } catch (err: any) {
      console.error("Dashboard fetch error:", err);
      setError(err.message || "Error building workspace dashboard items.");
      toast.error(err.message || "Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;

    const timer = window.setTimeout(() => {
      void fetchDashboardData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [userId, fetchDashboardData]);

  async function markNotificationsAsRead() {
    if (!userId || notifications.length === 0) return;

    try {
      const unreadCount = notifications.filter((item) => !item.read_at).length;
      if (unreadCount === 0) return;

      const { error } = await supabase
        .from("notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("user_id", userId);

      if (error) throw error;

      setNotifications((current) =>
        current.map((item) => ({ ...item, read_at: new Date().toISOString() })),
      );
      toast.success(`Marked ${unreadCount} notification(s) as read`);
    } catch (err: any) {
      toast.error(err.message || "Could not update notifications");
    }
  }

  const handleQuickAction = async (action: "refresh" | "clear") => {
    if (action === "refresh") {
      await fetchDashboardData();
      return;
    }

    localStorage.removeItem("savedProviders");
    localStorage.removeItem("savedTasks");
    localStorage.removeItem("recentlyViewedTasks");
    localStorage.removeItem("recentlyViewedProviders");
    setSavedProviders([]);
    setSavedTasks([]);
    setRecentlyViewed([]);
    toast.success("Local cache cleared");
  };

  const stats: StatCardProps[] = [
    { icon: Briefcase, label: "My tasks", value: myTasks?.length ?? 0 },
    { icon: FileText, label: "My applications", value: myApps?.length ?? 0 },
    {
      icon: Trophy,
      label: "Completed jobs",
      value: profile?.completed_jobs ?? 0,
    },
    {
      icon: Star,
      label: "Rating",
      value: profile ? Number(profile.rating_avg).toFixed(1) : "—",
    },
  ];

  const unreadCount = notifications.filter((item) => !item.read_at).length;
  const visibleNotifications =
    notificationFilter === "unread"
      ? notifications.filter((item) => !item.read_at)
      : notifications;

  if (error && !isLoading) {
    return (
      <SiteShell>
        <div className="bg-background">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div
              className={
                "rounded-2xl border border-destructive/30 bg-destructive/5 p-5 " +
                animated
              }
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 text-destructive" />
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-destructive">
                    Failed to load dashboard
                  </h3>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {error}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => fetchDashboardData()}
                  >
                    Try again
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SiteShell>
    );
  }

  if (isLoading) {
    return (
      <SiteShell>
        <div className="bg-background">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <DashboardSkeleton />
          </div>
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <div className="bg-background">
        <main className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 lg:px-8">
          {/* HEADER */}
          <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Welcome back
                {profile?.full_name && (
                  <>
                    ,{" "}
                    <span className="bg-linear-to-r from-black to-neutral-600 bg-clip-text text-transparent">
                      {profile.full_name.split(" ")[0]}
                    </span>
                  </>
                )}
              </h1>
              <p className="text-[13px] text-muted-foreground">
                Overview of everything happening in your workspace.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleQuickAction("refresh")}
                disabled={isLoading}
                className="h-8 w-8"
              >
                <Loader2
                  className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                />
              </Button>
              <Button
                asChild
                size="sm"
                className="h-8 rounded-full px-4 text-xs font-medium text-white bg-black hover:bg-black/90"
              >
                <Link href="/post-task">
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  Post task
                </Link>
              </Button>
            </div>
          </header>

          {/* STATS */}
          <section
            aria-label="Workspace statistics"
            className="mb-5 grid gap-3 xs:grid-cols-2 lg:grid-cols-4"
          >
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                className={animated}
                style={{ animationDelay: `${40 * i}ms` }}
              >
                <StatCard {...stat} />
              </div>
            ))}
          </section>

          {/* MAIN GRID */}
          <section
            className="grid gap-4 lg:grid-cols-3"
            aria-label="Dashboard sections"
          >
            {/* TASKS */}
            <Card
              className={`${baseCard} ${animated} lg:col-span-2 border border-white/30`}
              style={{ animationDelay: "40ms" }}
            >
              <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-black" />
                  <h2 className="text-sm font-semibold text-foreground">
                    My posted tasks
                  </h2>
                </div>
                <Link
                  href="/post-task"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-black/80 hover:underline"
                >
                  New
                  <Plus className="h-3 w-3" />
                </Link>
              </CardHeader>
              <CardContent className="px-4 py-3">
                {myTasks.length === 0 ? (
                  <EmptyState
                    title="No tasks yet"
                    subtitle="Create your first task to start hiring providers."
                    icon={Inbox}
                    cta={
                      <Button
                        asChild
                        size="sm"
                        className="h-8 rounded-full bg-black px-4 text-xs text-white hover:bg-black/90"
                      >
                        <Link href="/post-task">Post your first task</Link>
                      </Button>
                    }
                  />
                ) : (
                  <ul role="list" className="divide-y divide-border/60">
                    {myTasks.map((t) => (
                      <li key={t.id}>
                        <Link
                          href={`/tasks/${t.id}`}
                          className="group flex items-center justify-between gap-3 py-2.5"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-foreground group-hover:text-black">
                              {t.title}
                            </p>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                              <span>{t.application_count} bids</span>
                              <span>•</span>
                              <time dateTime={t.created_at}>
                                {timeAgo(t.created_at)}
                              </time>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge
                              variant="secondary"
                              className="shrink-0 rounded-full border border-black/10 bg-black/5 px-2 py-0.5 text-[10px] text-foreground"
                            >
                              {t.status.replace(/_/g, " ").toUpperCase()}
                            </Badge>
                            <span className="shrink-0 text-sm font-semibold text-foreground">
                              {formatBudget(
                                t.budget_min,
                                t.budget_max,
                                t.budget_type,
                              )}
                            </span>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            {/* NOTIFICATIONS */}
            <Card
              className={`${baseCard} ${animated} border border-white/30`}
              style={{ animationDelay: "80ms" }}
            >
              <CardHeader className="border-b border-border/60 px-4 py-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-black" />
                    <h2 className="text-sm font-semibold text-foreground">
                      Notifications
                    </h2>
                  </div>
                  {unreadCount > 0 && (
                    <Badge
                      variant="secondary"
                      className="rounded-full border border-black/10 bg-black/5 px-2 py-0.5 text-[10px] font-semibold text-foreground"
                    >
                      {unreadCount}
                    </Badge>
                  )}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={
                      notificationFilter === "all" ? "default" : "outline"
                    }
                    onClick={() => setNotificationFilter("all")}
                    className="h-7 px-3 text-[11px]"
                  >
                    All
                  </Button>
                  <Button
                    size="sm"
                    variant={
                      notificationFilter === "unread" ? "default" : "outline"
                    }
                    onClick={() => setNotificationFilter("unread")}
                    className="h-7 px-3 text-[11px]"
                  >
                    Unread
                  </Button>
                  {unreadCount > 0 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={markNotificationsAsRead}
                      className="ml-auto h-7 px-2 text-[11px]"
                    >
                      Mark all
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="px-4 py-3">
                <div className="mb-3 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    <span>
                      Saved providers:{" "}
                      <span className="font-semibold">
                        {savedProviders.length}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <FileText className="h-3 w-3" />
                    <span>
                      Saved tasks:{" "}
                      <span className="font-semibold">{savedTasks.length}</span>
                    </span>
                  </div>
                </div>

                {recentlyViewed.length > 0 && (
                  <div className="mb-3">
                    <h3 className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      Recently viewed
                    </h3>
                    <ul className="space-y-1.5">
                      {recentlyViewed.map((item) => (
                        <li key={`${item.type}-${item.id}`}>
                          <Link
                            href={item.url}
                            className="flex items-center justify-between rounded-lg border border-black/5 bg-black/5 px-3 py-2 text-xs transition-colors hover:bg-black/7"
                          >
                            <div className="min-w-0 flex-1 pr-2">
                              <p className="truncate font-medium text-foreground">
                                {item.title}
                              </p>
                              {item.subtitle && (
                                <p className="truncate text-[11px] text-muted-foreground">
                                  {item.subtitle}
                                </p>
                              )}
                            </div>
                            <Badge
                              variant="secondary"
                              className="shrink-0 rounded-full border border-black/10 bg-white px-2 py-0.5 text-[10px] capitalize text-foreground"
                            >
                              {item.type}
                            </Badge>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {visibleNotifications.length === 0 ? (
                  <div className="py-4 text-center">
                    <Inbox className="mx-auto mb-1.5 h-5 w-5 text-muted-foreground" />
                    <p className="text-[11px] text-muted-foreground">
                      {unreadCount === 0
                        ? "You're all caught up."
                        : "No unread notifications."}
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-1.5" role="list">
                    {visibleNotifications.map((n) => (
                      <li
                        key={n.id}
                        className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                          n.read_at
                            ? "border-black/5 bg-black/5"
                            : "border-black/15 bg-black/3"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-foreground">
                              {n.title}
                            </p>
                            {n.body && (
                              <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                                {n.body}
                              </p>
                            )}
                            <time className="mt-0.5 block text-[11px] text-muted-foreground">
                              {timeAgo(n.created_at)}
                            </time>
                          </div>
                          {!n.read_at && (
                            <span
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-black"
                              aria-label="Unread"
                            />
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            {/* RECOMMENDED */}
            <Card
              className={`${baseCard} ${animated} lg:col-span-2 border border-white/30`}
              style={{ animationDelay: "120ms" }}
            >
              <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 px-4 py-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-black" />
                  <h2 className="text-sm font-semibold text-foreground">
                    Recommended opportunities
                  </h2>
                </div>
                <Badge className="rounded-full border border-black/10 bg-black/5 px-2 py-0.5 text-[10px] text-foreground">
                  Based on your skills
                </Badge>
              </CardHeader>
              <CardContent className="px-4 py-3">
                {recommendedTasks.length === 0 ? (
                  <EmptyState
                    title="No matching opportunities"
                    subtitle="Keep your profile updated with skills to improve recommendations."
                    icon={Inbox}
                    cta={
                      <Button asChild size="sm" variant="outline">
                        <Link href="/settings/profile">Update profile</Link>
                      </Button>
                    }
                  />
                ) : (
                  <div className="grid gap-2.5 md:grid-cols-2">
                    {recommendedTasks.map((task) => (
                      <Link
                        key={task.id}
                        href={`/tasks/${task.id}`}
                        className="group relative overflow-hidden rounded-xl border border-black/5 bg-black/5 p-3 text-xs transition-all hover:-translate-y-0.5 hover:bg-black/7 hover:shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-sm font-medium text-foreground group-hover:text-black">
                              {task.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <ExternalLink className="h-3 w-3" />
                                {task.location ?? "Remote"}
                              </span>
                              <span>•</span>
                              <span className="font-medium text-foreground">
                                {formatBudget(
                                  task.budget_min,
                                  task.budget_max,
                                  task.budget_type,
                                )}
                              </span>
                            </div>
                          </div>
                          <Badge className="shrink-0 rounded-full border border-black/10 bg-white px-2 py-0.5 text-[10px] capitalize text-foreground">
                            {task.status}
                          </Badge>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* APPLICATIONS */}
            <Card
              className={`${baseCard} ${animated} border border-white/30`}
              style={{ animationDelay: "160ms" }}
            >
              <CardHeader className="border-b border-border/60 px-4 py-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-black" />
                  <h2 className="text-sm font-semibold text-foreground">
                    My applications
                  </h2>
                </div>
              </CardHeader>
              <CardContent className="px-4 py-3">
                {myApps.length === 0 ? (
                  <EmptyState
                    title="No applications"
                    subtitle="Browse open tasks and start applying."
                    icon={Inbox}
                    cta={
                      <Button asChild size="sm" variant="outline">
                        <Link href="/browse">Browse tasks</Link>
                      </Button>
                    }
                  />
                ) : (
                  <ul className="space-y-1.5" role="list">
                    {myApps.map((a) => (
                      <li key={a.id}>
                        <Link
                          href={`/tasks/${a.task_id}`}
                          className="group flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-xs transition-colors hover:bg-black/5"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-foreground group-hover:text-black">
                              {a.task?.title ?? "Unknown task"}
                            </p>
                            <time className="text-[11px] text-muted-foreground">
                              Applied {timeAgo(a.created_at)}
                            </time>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <Badge
                              className={
                                "rounded-full px-2 py-0.5 text-[10px] " +
                                (a.status === "accepted"
                                  ? "bg-black text-white"
                                  : "border border-black/10 bg-white text-foreground")
                              }
                            >
                              {a.status}
                            </Badge>
                            <span className="text-sm font-semibold text-foreground">
                              {formatCurrency(Number(a.bid_amount))}
                            </span>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <div className="grid gap-4 lg:col-span-3 md:grid-cols-2">
              {/* ESCROW */}
              <Card
                className={`${baseCard} ${animated} border border-white/30`}
                style={{ animationDelay: "160ms" }}
              >
                <CardHeader className="border-b border-border/60 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-black" />
                    <h2 className="text-sm font-semibold text-foreground">
                      Escrow activity
                    </h2>
                  </div>
                </CardHeader>
                <CardContent className="px-4 py-3">
                  {escrows.length === 0 ? (
                    <EmptyState
                      title="No escrow transactions"
                      subtitle="When you fund or receive payments, they will appear here."
                      icon={Wallet}
                    />
                  ) : (
                    <ul className="space-y-1.5" role="list">
                      {escrows.map((e) => (
                        <li
                          key={e.id}
                          className="rounded-lg border border-black/5 bg-black/5 px-3 py-2 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-foreground">
                              {formatCurrency(Number(e.amount))}
                            </span>
                            <Badge
                              className={
                                "rounded-full px-2 py-0.5 text-[10px]" +
                                (e.status === "completed"
                                  ? " bg-black text-white"
                                  : " border border-black/10 bg-white text-foreground")
                              }
                            >
                              {e.status}
                            </Badge>
                          </div>
                          <div className="mt-0.5 text-[11px] text-muted-foreground">
                            {e.client_id === userId ? "Funded" : "Received"} ·{" "}
                            {timeAgo(e.created_at)}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>

              {/* MESSAGES */}
              <Card
                className={`${baseCard} ${animated} border border-white/30`}
                style={{ animationDelay: "200ms" }}
              >
                <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-black" />
                    <h2 className="text-sm font-semibold text-foreground">
                      Recent messages
                    </h2>
                  </div>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-7 px-3 text-[11px]"
                  >
                    <Link href="/messages">
                      Open inbox
                      <ExternalLink className="ml-1.5 h-3 w-3" />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className="px-4 py-3">
                  {userId && <MessagesPreview userId={userId} />}
                </CardContent>
              </Card>
            </div>
          </section>
        </main>
      </div>
    </SiteShell>
  );
}

// Messages preview
interface MessagesPreviewProps {
  userId: string;
}

const MessagesPreview = memo(({ userId }: MessagesPreviewProps) => {
  const [previewMessages, setPreviewMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getPreviews() {
      try {
        const { data, error } = await supabase
          .from("messages")
          .select("*, sender_user!inner(full_name)")
          .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
          .order("created_at", { ascending: false })
          .limit(5);

        if (!error) {
          setPreviewMessages(data ?? []);
        }
      } catch (err) {
        console.error("Error fetching message previews:", err);
      } finally {
        setLoading(false);
      }
    }

    getPreviews();
  }, [userId]);

  if (loading) {
    return (
      <div className="space-y-1.5">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="flex items-start gap-3 rounded-2xl border border-black/5 bg-black/5 p-3 animate-pulse"
          >
            <div className="h-8 w-8 rounded-full bg-muted" />
            <div className="flex-1 space-y-1.5">
              <div className="h-4 w-3/4 rounded bg-muted" />
              <div className="h-3 w-1/4 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (previewMessages.length === 0) {
    return (
      <EmptyState
        title="No messages yet"
        subtitle="Messaging becomes available after funding escrow on a task."
        icon={Inbox}
      />
    );
  }

  return (
    <ul className="space-y-1.5" role="list">
      {previewMessages.map((m) => (
        <li
          key={m.id}
          className="flex items-start gap-3 rounded-2xl border border-black/5 bg-black/5 p-3 text-xs transition-colors hover:bg-black/7"
        >
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="bg-black/5 text-[11px] font-medium text-foreground">
              {initials(m.sender_id === userId ? "You" : "Them")}
            </AvatarFallback>
            <AvatarImage src={m.avatar_url || undefined} alt="User avatar" />
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {m.body}
            </p>
            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
              <time dateTime={m.created_at}>{timeAgo(m.created_at)}</time>
              {m.is_read === false && (
                <span className="h-1.5 w-1.5 rounded-full bg-black" />
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
});

MessagesPreview.displayName = "MessagesPreview";
