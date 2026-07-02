"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
} from "lucide-react";
import { formatBudget, formatCurrency, initials, timeAgo } from "@/lib/format";
import { toast } from "sonner";
import { SiteShell } from "@/components/siteShell";
import { supabase } from "@/lib/supabase";
import { useAuth } from "../context/Auth-context";
import { getVerificationBadges } from "@/lib/profile";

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
  const [savedProviders, setSavedProviders] = useState<string[]>([]);
  const [savedTasks, setSavedTasks] = useState<string[]>([]);
  const verificationBadges = getVerificationBadges({
    badges: profile?.badges ?? [],
    portfolio_urls: profile?.portfolio_urls ?? [],
    skills: profile?.skills ?? [],
    completed_jobs: profile?.completed_jobs ?? 0,
    rating_avg: profile?.rating_avg ?? 0,
    is_provider: profile?.is_provider ?? false,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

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
    } catch {
      setSavedProviders([]);
      setSavedTasks([]);
      setRecentlyViewed([]);
    }
  }, []);

  const fetchDashboardData = useCallback(async () => {
    if (!userId) return;
    try {
      // Execute fetches in parallel replacing multiple useQuery configurations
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
            "id,title,status,budget_min,budget_max,budget_type,created_at,category,description,location",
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

      // Handle individual data assignments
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
            `${task.title ?? ""} ${task.description ?? ""} ${task.category ?? ""}`.toLowerCase();
          return profileSkills.some((skill) => haystack.includes(skill));
        },
      );
      setRecommendedTasks(filteredRecommended.slice(0, 5));

      // Resolve relational task maps manually for applications
      const rawApps = appsRes.data ?? [];
      const taskIds = rawApps.map((a) => a.task_id);
      let linkedTasks: any[] = [];

      if (taskIds.length) {
        const { data } = await supabase
          .from("tasks")
          .select("id,title,status")
          .in("id", taskIds);
        linkedTasks = data ?? [];
      }
      const taskMap = new Map(linkedTasks.map((t) => [t.id, t]));
      setMyApps(
        rawApps.map((a) => ({ ...a, task: taskMap.get(a.task_id) ?? null })),
      );
    } catch (err: any) {
      toast.error(err.message || "Error building workspace dashboard items.");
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
      const { error } = await supabase
        .from("notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("user_id", userId);

      if (error) throw error;

      setNotifications((current) =>
        current.map((item) => ({ ...item, read_at: new Date().toISOString() })),
      );
      toast.success("Notifications marked as read");
    } catch (err: any) {
      toast.error(err.message || "Could not update notifications");
    }
  }

  if (isLoading) {
    return (
      <SiteShell>
        <div className="flex h-[calc(100vh-8rem)] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </SiteShell>
    );
  }

  const unreadCount = notifications.filter((item) => !item.read_at).length;
  const visibleNotifications =
    notificationFilter === "unread"
      ? notifications.filter((item) => !item.read_at)
      : notifications;

  const stats = [
    { icon: Briefcase, label: "My tasks", value: myTasks?.length ?? 0 },
    { icon: FileText, label: "My applications", value: myApps?.length ?? 0 },
    { icon: Trophy, label: "Completed", value: profile?.completed_jobs ?? 0 },
    {
      icon: Star,
      label: "Rating",
      value: profile ? Number(profile.rating_avg).toFixed(1) : "—",
    },
  ];

  return (
    <SiteShell>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back
              {profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}
            </h1>
            <p className="mt-1 text-muted-foreground">
              Here&apos;s everything happening in your workspace.
            </p>
          </div>
          <Button asChild className="gradient-brand text-white shadow-glow">
            <Link href="/post-task">
              <Plus className="mr-1.5 h-4 w-4" />
              Post a task
            </Link>
          </Button>
        </div>

        <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-border bg-card p-5 shadow-soft"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">
                    {s.label}
                  </div>
                  <div className="text-2xl font-bold">{s.value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                My posted tasks
              </h2>
              <Link
                href="/post-task"
                className="text-xs font-semibold text-primary hover:underline"
              >
                + New
              </Link>
            </div>
            {myTasks.length === 0 ? (
              <Empty
                title="You haven't posted any tasks yet."
                cta={
                  <Button asChild className="gradient-brand text-white">
                    <Link href="/post-task">Post your first task</Link>
                  </Button>
                }
              />
            ) : (
              <div className="divide-y divide-border">
                {myTasks.map((t) => (
                  <Link
                    key={t.id}
                    href={`/tasks/${t.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-muted/40 -mx-2 px-2 rounded-lg"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{t.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {t.application_count} bids · {timeAgo(t.created_at)}
                      </div>
                    </div>
                    <Badge variant="secondary">
                      {t.status.replace("_", " ")}
                    </Badge>
                    <span className="text-sm font-semibold">
                      {formatBudget(t.budget_min, t.budget_max, t.budget_type)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="mb-4 flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Bell className="h-4 w-4" />
                Notifications
              </h2>
              {unreadCount > 0 && (
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  {unreadCount} unread
                </span>
              )}
            </div>
            <div className="mb-4 flex gap-2">
              <Button
                size="sm"
                variant={notificationFilter === "all" ? "default" : "outline"}
                onClick={() => setNotificationFilter("all")}
              >
                All
              </Button>
              <Button
                size="sm"
                variant={
                  notificationFilter === "unread" ? "default" : "outline"
                }
                onClick={() => setNotificationFilter("unread")}
              >
                Unread
              </Button>
              {unreadCount > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={markNotificationsAsRead}
                >
                  Mark all read
                </Button>
              )}
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div>Saved providers: {savedProviders.length}</div>
              <div>Saved tasks: {savedTasks.length}</div>
            </div>
            {recentlyViewed.length > 0 && (
              <div className="mt-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Recently viewed
                </div>
                <div className="space-y-2">
                  {recentlyViewed.map((item) => (
                    <Link
                      key={`${item.type}-${item.id}`}
                      href={item.url}
                      className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm hover:bg-muted/50"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium">{item.title}</div>
                        {item.subtitle ? (
                          <div className="truncate text-xs text-muted-foreground">
                            {item.subtitle}
                          </div>
                        ) : null}
                      </div>
                      <Badge variant="secondary" className="capitalize">
                        {item.type}
                      </Badge>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {visibleNotifications.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                You&apos;re all caught up.
              </p>
            ) : (
              <ul className="space-y-3">
                {visibleNotifications.map((n) => (
                  <li
                    key={n.id}
                    className={`rounded-xl border p-3 ${n.read_at ? "border-border bg-muted/20" : "border-primary/20 bg-primary/5"}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium">{n.title}</p>
                        {n.body && (
                          <p className="text-xs text-muted-foreground">
                            {n.body}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-muted-foreground">
                          {timeAgo(n.created_at)}
                        </p>
                      </div>
                      {!n.read_at && (
                        <span className="mt-1 h-2.5 w-2.5 rounded-full bg-primary" />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Recommended jobs
              </h2>
              <span className="text-xs text-muted-foreground">
                Based on your skills
              </span>
            </div>
            {recommendedTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No matching opportunities right now. Keep your profile updated
                to unlock better recommendations.
              </p>
            ) : (
              <div className="space-y-3">
                {recommendedTasks.map((task) => (
                  <Link
                    key={task.id}
                    href={`/tasks/${task.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-3 hover:bg-muted/50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{task.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {task.location ?? "Remote"} ·{" "}
                        {formatBudget(
                          task.budget_min,
                          task.budget_max,
                          task.budget_type,
                        )}
                      </div>
                    </div>
                    <Badge variant="secondary">{task.status}</Badge>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
            <h2 className="mb-4 text-lg font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4" />
              My applications
            </h2>
            {myApps.length === 0 ? (
              <Empty
                title="You haven't applied to any tasks yet."
                cta={
                  <Button asChild variant="outline">
                    <Link href="/browse">Browse tasks</Link>
                  </Button>
                }
              />
            ) : (
              <div className="divide-y divide-border">
                {myApps.map((a) => (
                  <Link
                    key={a.id}
                    href={`/tasks/${a.task_id}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-muted/40 -mx-2 px-2 rounded-lg"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">
                        {a.task?.title ?? "Task"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {timeAgo(a.created_at)}
                      </div>
                    </div>
                    <Badge
                      variant={
                        a.status === "accepted" ? "default" : "secondary"
                      }
                      className={
                        a.status === "accepted"
                          ? "gradient-brand text-white"
                          : ""
                      }
                    >
                      {a.status}
                    </Badge>
                    <span className="text-sm font-semibold">
                      {formatCurrency(Number(a.bid_amount))}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="mb-4 text-lg font-semibold flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              Escrow & payments
            </h2>
            {escrows.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No escrow activity yet.
              </p>
            ) : (
              <ul className="space-y-3">
                {escrows.map((e) => (
                  <li
                    key={e.id}
                    className="rounded-xl border border-border bg-muted/30 p-3 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">
                        {formatCurrency(Number(e.amount))}
                      </span>
                      <Badge variant="secondary">{e.status}</Badge>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {e.client_id === userId ? "You funded" : "You'll receive"}{" "}
                      · {timeAgo(e.created_at)}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Messages
              </h2>
              <Button asChild variant="outline" size="sm">
                <Link href="/messages">Open inbox</Link>
              </Button>
            </div>
            {userId && <MessagesPreview userId={userId} />}
          </section>
        </div>
      </div>
    </SiteShell>
  );
}

function MessagesPreview({ userId }: { userId: string }) {
  const [previewMessages, setPreviewMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getPreviews() {
      try {
        const { data } = await supabase
          .from("messages")
          .select("*")
          .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
          .order("created_at", { ascending: false })
          .limit(5);
        setPreviewMessages(data ?? []);
      } catch {
        // silent error fallback for inline previews
      } finally {
        setLoading(false);
      }
    }
    getPreviews();
  }, [userId]);

  if (loading) {
    return (
      <div className="text-sm text-muted-foreground py-2 animate-pulse">
        Loading preview...
      </div>
    );
  }

  if (previewMessages.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No messages yet. Messaging unlocks after escrow is funded on a task.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {previewMessages.map((m) => (
        <li
          key={m.id}
          className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-3"
        >
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">
              {initials(m.sender_id === userId ? "You" : "Them")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm">{m.body}</p>
            <p className="text-xs text-muted-foreground">
              {timeAgo(m.created_at)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Empty({ title, cta }: { title: string; cta?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-8 text-center">
      <p className="text-sm text-muted-foreground">{title}</p>
      {cta && <div className="mt-3">{cta}</div>}
    </div>
  );
}
