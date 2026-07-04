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
// import { getVerificationBadges } from "@/lib/profile";

// Skeleton component for loading states
const DashboardSkeleton = () => (
  <div className="animate-pulse space-y-6">
    <div className="h-8 w-48 bg-muted rounded"></div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-24 bg-muted rounded-2xl"></div>
      ))}
    </div>
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 h-64 bg-muted rounded-2xl"></div>
      <div className="h-64 bg-muted rounded-2xl"></div>
    </div>
  </div>
);

// Enhanced Empty State Component
function EmptyState({
  title,
  subtitle,
  cta,
  icon: Icon,
}: {
  title: string;
  subtitle?: string;
  cta?: React.ReactNode;
  icon?: React.ElementType;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-12 text-center transition-colors hover:border-primary/30">
      {Icon && (
        <div className="mb-4 rounded-full bg-muted/50 p-4">
          <Icon className="h-8 w-8 text-muted-foreground" />
        </div>
      )}
      <p className="text-sm font-medium text-foreground">{title}</p>
      {subtitle && (
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      )}
      {cta && <div className="mt-6">{cta}</div>}
    </div>
  );
}

// Stats Card Component
interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  trend?: { value: number; direction: "up" | "down" };
}

const StatCard = memo(({ icon: Icon, label, value, trend }: StatCardProps) => (
  <Card className="group overflow-hidden border-border/60 bg-card/90 backdrop-blur shadow-soft transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
    <CardContent className="p-5">
      <div className="flex items-center gap-4">
        <div className="relative grid h-12 w-12 place-items-center rounded-xl bg-linear-to-br from-primary/10 via-primary/5 to-transparent text-primary ring-1 ring-primary/20 group-hover:scale-110 transition-transform">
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
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-1 text-2xl font-bold text-foreground tabular-nums">
            {value}
          </p>
        </div>
      </div>
    </CardContent>
  </Card>
));

StatCard.displayName = "StatCard";

export default function Dashboard() {
  const { user } = useAuth();
  const userId = user?.id;

  // State storage for all data segments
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

  // Persist locally stored items
  // const verificationBadges = getVerificationBadges({
  //   badges: profile?.badges ?? [],
  //   portfolio_urls: profile?.portfolio_urls ?? [],
  //   skills: profile?.skills ?? [],
  //   completed_jobs: profile?.completed_jobs ?? 0,
  //   rating_avg: profile?.rating_avg ?? 0,
  //   is_provider: profile?.is_provider ?? false,
  // });

  // Initialize local storage values
  useEffect(() => {
    if (typeof window === "undefined") return;
    setTimeout(() => {
      try {
        setSavedProviders(
          JSON.parse(localStorage.getItem("savedProviders") || "[]"),
        );
        setSavedTasks(JSON.parse(localStorage.getItem("savedTasks") || "[]"));
        const viewedTasks = JSON.parse(
          localStorage.getItem("recentlyViewedTasks") || "[]",
        ) as any[];
        const viewedProviders = JSON.parse(
          localStorage.getItem("recentlyViewedProviders") || "[]",
        ) as any[];
        setRecentlyViewed([...viewedTasks, ...viewedProviders].slice(0, 6));
      } catch (e) {
        console.warn("Failed to load local storage:", e);
        setSavedProviders([]);
        setSavedTasks([]);
        setRecentlyViewed([]);
      }
    }, 300);
  }, []);

  const fetchDashboardData = useCallback(async () => {
    if (!userId) return;

    setIsLoading(true);
    setError(null);

    try {
      // Execute fetches in parallel for optimal performance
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

      // Check for errors in responses
      const errors = {
        tasks: tasksRes.error,
        recommended: recommendedRes.error,
        applications: appsRes.error,
        profile: profileRes.error,
        escrows: escrowsRes.error,
        notifications: notifsRes.error,
      };

      console.log(errors);

      const firstError = Object.entries(errors).find(([err]) => err !== null);

      if (firstError) {
        console.error(firstError[0], firstError[1]);
        throw firstError[1];
      }
      // Handle individual data assignments
      setMyTasks(tasksRes.data ?? []);
      setProfile(profileRes.data);
      setEscrows(escrowsRes.data ?? []);
      setNotifications(notifsRes.data ?? []);

      // Skill-based task recommendation filtering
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

      // Resolve relational task maps manually for applications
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

  // Fetch data when user loads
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

  // Quick actions
  const handleQuickAction = async (action: string) => {
    switch (action) {
      case "refresh":
        await fetchDashboardData();
        break;
      case "clear":
        localStorage.removeItem("savedProviders");
        localStorage.removeItem("savedTasks");
        localStorage.removeItem("recentlyViewedTasks");
        localStorage.removeItem("recentlyViewedProviders");
        setSavedProviders([]);
        setSavedTasks([]);
        setRecentlyViewed([]);
        toast.success("Local cache cleared");
        break;
    }
  };

  // Calculate stats with trends
  const stats: StatCardProps[] = [
    {
      icon: Briefcase,
      label: "My tasks",
      value: myTasks?.length ?? 0,
      trend: undefined, // Could be calculated from weekly comparison
    },
    {
      icon: FileText,
      label: "My applications",
      value: myApps?.length ?? 0,
    },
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

  // Show error state
  if (error && !isLoading) {
    return (
      <SiteShell>
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-destructive">
                  Failed to Load Dashboard
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => fetchDashboardData()}
                >
                  Try Again
                </Button>
              </div>
            </div>
          </div>
        </div>
      </SiteShell>
    );
  }

  // Show loading skeleton
  if (isLoading) {
    return (
      <SiteShell>
        <div className="mx-auto max-w-7xl px-6 py-10">
          <DashboardSkeleton />
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <main className="mx-auto max-w-7xl px-6 pb-10 pt-10">
        {/* Header Section */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Welcome back
              {profile?.full_name ? (
                <>
                  ,{" "}
                  <span className="bg-linear-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                    {profile.full_name.split(" ")[0]}
                  </span>
                </>
              ) : (
                ""
              )}
            </h1>
            <p className="mt-1 text-base text-muted-foreground">
              Here&apos;s everything happening in your workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleQuickAction("refresh")}
              disabled={isLoading}
              className="hidden sm:flex"
            >
              <Loader2
                className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>

            <Button
              asChild
              className="gradient-brand text-white shadow-lg shadow-primary/25 transition-transform hover:scale-105 active:scale-95"
            >
              <Link href="/post-task">
                <Plus className="mr-2 h-4 w-4" />
                Post a task
              </Link>
            </Button>
          </div>
        </header>

        {/* Stats Grid */}
        <section
          aria-label="Workspace statistics"
          className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </section>

        {/* Main Content Grid */}
        <section
          className="grid gap-6 lg:grid-cols-3"
          aria-label="Dashboard sections"
        >
          {/* My Posted Tasks - Spans 2 columns on large screens */}
          <Card className="lg:col-span-2 overflow-hidden border-border/60 bg-card/90">
            <CardHeader className="flex flex-row items-center justify-between py-4 pb-3">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  My posted tasks
                </h2>
              </div>
              <Link
                href="/post-task"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary transition-colors hover:text-primary/80 hover:underline"
              >
                New
                <Plus className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardContent className="p-4">
              {myTasks.length === 0 ? (
                <EmptyState
                  title="No tasks posted yet"
                  subtitle="Start by creating your first task to find freelancers"
                  icon={Inbox}
                  cta={
                    <Button asChild className="gradient-brand text-white">
                      <Link href="/post-task">Post your first task</Link>
                    </Button>
                  }
                />
              ) : (
                <ul role="list" className="divide-y divide-border">
                  {myTasks.map((t) => (
                    <li key={t.id}>
                      <Link
                        href={`/tasks/${t.id}`}
                        className="block -mx-4 px-4 py-3 transition-colors hover:bg-muted/40 group"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium text-foreground group-hover:text-primary transition-colors">
                              {t.title}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>{t.application_count} bids</span>
                              <span>•</span>
                              <time dateTime={t.created_at}>
                                {timeAgo(t.created_at)}
                              </time>
                            </div>
                          </div>
                          <Badge variant="secondary" className="shrink-0">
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

          {/* Notifications Panel */}
          <Card className="overflow-hidden border-border/60 bg-card/90">
            <CardHeader className="py-4 pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">
                    Notifications
                  </h2>
                </div>
                {unreadCount > 0 && (
                  <Badge
                    variant="default"
                    className="bg-primary/10 text-primary hover:bg-primary/20"
                  >
                    {unreadCount}
                  </Badge>
                )}
              </div>

              {/* Filter Tabs */}
              <div className="mt-3 flex items-center gap-2">
                <Button
                  size="sm"
                  variant={notificationFilter === "all" ? "default" : "outline"}
                  onClick={() => setNotificationFilter("all")}
                  className="h-8 text-xs"
                >
                  All
                </Button>
                <Button
                  size="sm"
                  variant={
                    notificationFilter === "unread" ? "default" : "outline"
                  }
                  onClick={() => setNotificationFilter("unread")}
                  className="h-8 text-xs"
                >
                  Unread
                </Button>
                {unreadCount > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={markNotificationsAsRead}
                    className="h-8 text-xs ml-auto"
                  >
                    Mark all read
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4">
              {/* Saved Items Summary */}
              <div className="mb-4 flex gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  <span>
                    Saved providers: <strong>{savedProviders.length}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  <span>
                    Saved tasks: <strong>{savedTasks.length}</strong>
                  </span>
                </div>
              </div>

              {/* Recently Viewed */}
              {recentlyViewed.length > 0 && (
                <div className="mb-4">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Recently viewed
                  </h3>
                  <ul className="space-y-2">
                    {recentlyViewed.map((item) => (
                      <li key={`${item.type}-${item.id}`}>
                        <Link
                          href={item.url}
                          className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-sm transition-colors hover:bg-muted/50"
                        >
                          <div className="min-w-0 flex-1 pr-2">
                            <p className="truncate font-medium text-foreground">
                              {item.title}
                            </p>
                            {item.subtitle && (
                              <p className="truncate text-xs text-muted-foreground">
                                {item.subtitle}
                              </p>
                            )}
                          </div>
                          <Badge
                            variant="secondary"
                            className="capitalize shrink-0"
                          >
                            {item.type}
                          </Badge>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Notification List */}
              {visibleNotifications.length === 0 ? (
                <div className="text-center py-6">
                  <Inbox className="mx-auto mb-2 h-6 w-6 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {unreadCount === 0
                      ? "You're all caught up!"
                      : "No unread notifications"}
                  </p>
                </div>
              ) : (
                <ul className="space-y-2" role="list">
                  {visibleNotifications.map((n) => (
                    <li
                      key={n.id}
                      className={`rounded-lg border p-3 transition-colors ${
                        n.read_at
                          ? "border-border/60 bg-muted/20"
                          : "border-primary/30 bg-primary/5"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground">
                            {n.title}
                          </p>
                          {n.body && (
                            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                              {n.body}
                            </p>
                          )}
                          <time className="mt-1 block text-xs text-muted-foreground">
                            {timeAgo(n.created_at)}
                          </time>
                        </div>
                        {!n.read_at && (
                          <span
                            className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary shadow-sm shadow-primary/50"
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

          {/* Recommended Jobs */}
          <Card className="lg:col-span-2 overflow-hidden border-border/60 bg-card/90">
            <CardHeader className="flex flex-row items-center justify-between py-4 pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  Recommended opportunities
                </h2>
              </div>
              <Badge variant="secondary" className="text-xs">
                Based on your skills
              </Badge>
            </CardHeader>
            <CardContent className="p-4">
              {recommendedTasks.length === 0 ? (
                <EmptyState
                  title="No matching opportunities"
                  subtitle="Keep your profile updated with skills to unlock better recommendations"
                  icon={Inbox}
                  cta={
                    <Button asChild variant="outline" size="sm">
                      <Link href="/settings/profile">Update Profile</Link>
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {recommendedTasks.map((task) => (
                    <Link
                      key={task.id}
                      href={`/tasks/${task.id}`}
                      className="group relative overflow-hidden rounded-xl border border-border/60 bg-muted/30 p-4 transition-all hover:bg-muted/50 hover:shadow-md"
                    >
                      <div className="relative z-10">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 font-medium text-foreground group-hover:text-primary transition-colors">
                              {task.title}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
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
                          <Badge variant="secondary" className="shrink-0">
                            {task.status}
                          </Badge>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Applications & Escrow */}
          <Card className="overflow-hidden border-border/60 bg-card/90">
            <CardHeader className="py-4 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  My applications
                </h2>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              {myApps.length === 0 ? (
                <EmptyState
                  title="No applications submitted"
                  subtitle="Browse available tasks and start applying"
                  icon={Inbox}
                  cta={
                    <Button asChild variant="outline" size="sm">
                      <Link href="/browse">Browse tasks</Link>
                    </Button>
                  }
                />
              ) : (
                <ul className="space-y-2" role="list">
                  {myApps.map((a) => (
                    <li key={a.id}>
                      <Link
                        href={`/tasks/${a.task_id}`}
                        className="block -mx-4 px-4 py-3 transition-colors hover:bg-muted/40 group"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium text-foreground group-hover:text-primary transition-colors">
                              {a.task?.title ?? "Unknown Task"}
                            </p>
                            <time className="text-xs text-muted-foreground">
                              Applied {timeAgo(a.created_at)}
                            </time>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <Badge
                              variant={
                                a.status === "accepted"
                                  ? "default"
                                  : "secondary"
                              }
                              className={
                                a.status === "accepted"
                                  ? "gradient-brand text-white"
                                  : ""
                              }
                            >
                              {a.status}
                            </Badge>
                            <span className="text-sm font-semibold text-foreground">
                              {formatCurrency(Number(a.bid_amount))}
                            </span>
                          </div>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Escrow & Payments */}
          <Card className="overflow-hidden border-border/60 bg-card/90">
            <CardHeader className="py-4 pb-3">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  Escrow Activity
                </h2>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              {escrows.length === 0 ? (
                <EmptyState
                  title="No escrow transactions"
                  subtitle="Transactions will appear here when you fund or receive payments"
                  icon={Wallet}
                />
              ) : (
                <ul className="space-y-2" role="list">
                  {escrows.map((e) => (
                    <li
                      key={e.id}
                      className="rounded-lg border border-border/60 bg-muted/30 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-foreground">
                          {formatCurrency(Number(e.amount))}
                        </span>
                        <Badge
                          variant={
                            e.status === "completed" ? "default" : "secondary"
                          }
                          className={
                            e.status === "completed"
                              ? "bg-emerald-500/10 text-emerald-600"
                              : ""
                          }
                        >
                          {e.status}
                        </Badge>
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {e.client_id === userId ? "Funded" : "Received"} ·{" "}
                        {timeAgo(e.created_at)}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Messages Preview */}
          <Card className="lg:col-span-3 overflow-hidden border-border/60 bg-card/90">
            <CardHeader className="flex flex-row items-center justify-between py-4 pb-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  Recent Messages
                </h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/messages">
                  Open inbox
                  <ExternalLink className="ml-2 h-3 w-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="p-4">
              {userId && <MessagesPreview userId={userId} />}
            </CardContent>
          </Card>
        </section>
      </main>
    </SiteShell>
  );
}

// Memoized Messages Preview Component
const MessagesPreview = memo(({ userId }: { userId: string }) => {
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
      <div className="space-y-2">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/30 p-3 animate-pulse"
          >
            <div className="h-8 w-8 rounded-full bg-muted"></div>
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 rounded bg-muted"></div>
              <div className="h-3 w-1/4 rounded bg-muted"></div>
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
        subtitle="Messaging becomes available after funding escrow on a task"
        icon={Inbox}
      />
    );
  }

  return (
    <ul className="space-y-2" role="list">
      {previewMessages.map((m) => (
        <li
          key={m.id}
          className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/30 p-3 transition-colors hover:bg-muted/50"
        >
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
              {initials(m.sender_id === userId ? "You" : "Them")}
            </AvatarFallback>
            <AvatarImage src={m.avatar_url || undefined} alt="User avatar" />
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <p className="truncate text-sm font-medium text-foreground">
                {m.body}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <time dateTime={m.created_at}>{timeAgo(m.created_at)}</time>
              {m.is_read === false && (
                <span className="h-1.5 w-1.5 rounded-full bg-primary"></span>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
});

MessagesPreview.displayName = "MessagesPreview";
