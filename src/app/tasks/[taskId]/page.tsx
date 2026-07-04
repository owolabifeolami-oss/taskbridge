"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { z } from "zod";
import {
  MapPin,
  Wifi,
  Clock,
  Users,
  ArrowLeft,
  Star,
  ShieldCheck,
  Lock,
  CheckCircle2,
  Loader2,
  Sparkles,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatBudget, formatCurrency, initials, timeAgo } from "@/lib/format";
import { toast } from "sonner";
import { useAuth } from "@/app/context/Auth-context";
import SiteShell from "@/components/siteShell";
import { supabase } from "@/lib/supabase";
import { RecentlyViewedTracker } from "@/components/recently-viewed";

const applySchema = z.object({
  cover_letter: z
    .string()
    .trim()
    .min(20, "Tell them more — at least 20 characters.")
    .max(2000),
  bid_amount: z.coerce.number().positive("Enter a valid bid"),
});

type ProfileLite = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  headline: string | null;
  rating_avg: number;
  rating_count: number;
  completed_jobs: number;
};

export default function TaskDetail() {
  const params = useParams();
  const taskId = params?.taskId as string;
  const { user } = useAuth();
  const router = useRouter();

  // Core UI States
  const [task, setTask] = useState<any>(null);
  const [owner, setOwner] = useState<ProfileLite | null>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [is404, setIs404] = useState(false);

  // Modal / Pending States
  const [showApply, setShowApply] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDispute, setShowDispute] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [showMilestone, setShowMilestone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [withdrawPending, setWithdrawPending] = useState(false);
  const [editingApp, setEditingApp] = useState<any | null>(null);
  const [disputeReason, setDisputeReason] = useState("payment_issue");
  const [disputeDetails, setDisputeDetails] = useState("");
  const [cancelReason, setCancelReason] = useState("client_changed_mind");
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [milestoneAmount, setMilestoneAmount] = useState("");

  // Reusable Data Fetcher
  const fetchData = useCallback(async () => {
    try {
      // 1. Fetch Task Details
      const { data: taskData, error: taskError } = await supabase
        .from("tasks")
        .select("*,categories(name,color)")
        .eq("id", taskId)
        .maybeSingle();

      if (taskError) throw taskError;
      if (!taskData) {
        setIs404(true);
        setIsLoading(false);
        return;
      }
      setTask(taskData);

      // 2. Fetch Owner Profile
      if (taskData.owner_id) {
        const { data: ownerData } = await supabase
          .from("tbridge_users")
          .select(
            "id,full_name,avatar_url,headline,rating_avg,rating_count,completed_jobs",
          )
          .eq("id", taskData.owner_id)
          .maybeSingle();
        setOwner(ownerData as ProfileLite | null);
      }

      // 3. Fetch Applications and matching profiles
      const { data: apps } = await supabase
        .from("applications")
        .select("*")
        .eq("task_id", taskId)
        .order("created_at", { ascending: false });

      const appRecords = apps ?? [];
      const providerIds = Array.from(
        new Set(appRecords.map((a) => a.provider_id)),
      );

      let profiles: ProfileLite[] = [];
      if (providerIds.length) {
        const { data: ps } = await supabase
          .from("tbridge_users")
          .select(
            "id,full_name,avatar_url,headline,rating_avg,rating_count,completed_jobs",
          )
          .in("id", providerIds);
        profiles = (ps as ProfileLite[]) ?? [];
      }

      const profileMap = new Map(profiles.map((p) => [p.id, p]));
      setApplications(
        appRecords.map((a) => ({
          ...a,
          provider: profileMap.get(a.provider_id) ?? null,
        })),
      );
    } catch (err: any) {
      toast.error(err.message || "An error occurred fetching data.");
    } finally {
      setIsLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    setTimeout(() => {
      if (taskId) fetchData();
    }, 300);
  }, [taskId, fetchData]);

  // Handle 404 cleanly
  if (is404) {
    notFound();
  }

  const isOwner = !!user && !!task && user.id === task.owner_id;
  const myApp = applications?.find((a) => a.provider_id === user?.id);
  const canManageApplication =
    !!user &&
    !isOwner &&
    task?.status === "open" &&
    !!myApp &&
    myApp.status !== "withdrawn";

  // Mutation Alternative: Submit Application
  async function submitApplication(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) {
      router.push(`/auth?redirect=/tasks/${taskId}`);
      return;
    }
    const fd = new FormData(e.currentTarget);
    const parsed = applySchema.safeParse({
      cover_letter: fd.get("cover_letter"),
      bid_amount: fd.get("bid_amount"),
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from("applications").insert({
      task_id: taskId,
      provider_id: user.id,
      cover_letter: parsed.data.cover_letter,
      bid_amount: parsed.data.bid_amount,
    });
    setSubmitting(false);

    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Application sent!");
    setShowApply(false);
    fetchData(); // Manual cache refresh
  }

  async function updateApplication(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingApp || !user) return;

    const fd = new FormData(e.currentTarget);
    const parsed = applySchema.safeParse({
      cover_letter: fd.get("cover_letter"),
      bid_amount: fd.get("bid_amount"),
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase
      .from("applications")
      .update({
        cover_letter: parsed.data.cover_letter,
        bid_amount: parsed.data.bid_amount,
      })
      .eq("id", editingApp.id);
    setSubmitting(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Proposal updated");
    setShowEdit(false);
    setEditingApp(null);
    fetchData();
  }

  async function withdrawApplication() {
    if (!myApp) return;

    setWithdrawPending(true);
    const { error } = await supabase
      .from("applications")
      .update({ status: "withdrawn" })
      .eq("id", myApp.id);
    setWithdrawPending(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Application withdrawn");
    fetchData();
  }

  async function handleOpenDispute() {
    if (!task || !user) return;

    setPendingAction("dispute");
    try {
      const { error } = await supabase.from("disputes").insert({
        task_id: task.id,
        opened_by: user.id,
        reason: disputeReason,
        status: "open",
      });

      if (error) throw error;
      toast.success("Dispute opened");
      setShowDispute(false);
      setDisputeDetails("");
    } catch (e: any) {
      toast.error(e.message || "Could not open dispute");
    } finally {
      setPendingAction(null);
    }
  }

  async function handleCancelTask() {
    if (!task) return;

    setPendingAction("cancel");
    try {
      const { error } = await supabase
        .from("tasks")
        .update({ status: "cancelled", cancellation_reason: cancelReason })
        .eq("id", task.id);

      if (error) throw error;
      toast.success("Task cancelled");
      setShowCancel(false);
      fetchData();
    } catch (e: any) {
      toast.error(e.message || "Could not cancel task");
    } finally {
      setPendingAction(null);
    }
  }

  async function handleCreateMilestone() {
    if (!task || !milestoneTitle || !milestoneAmount) return;

    setPendingAction("milestone");
    try {
      const { error } = await supabase.from("milestones").insert({
        task_id: task.id,
        title: milestoneTitle,
        amount: Number(milestoneAmount),
        status: "pending",
      });

      if (error) throw error;
      toast.success("Milestone created");
      setShowMilestone(false);
      setMilestoneTitle("");
      setMilestoneAmount("");
    } catch (e: any) {
      toast.error(e.message || "Could not create milestone");
    } finally {
      setPendingAction(null);
    }
  }

  // Mutation Alternative: Choose Provider
  async function handleChooseProvider(
    applicationId: string,
    providerId: string,
  ) {
    if (!task) return;
    setPendingAction("choose");
    try {
      const { error: aErr } = await supabase
        .from("applications")
        .update({ status: "accepted" })
        .eq("id", applicationId);
      if (aErr) throw aErr;

      const { error: tErr } = await supabase
        .from("tasks")
        .update({ status: "assigned", assigned_provider_id: providerId })
        .eq("id", task.id);
      if (tErr) throw tErr;

      toast.success("Provider chosen — now fund escrow to start work.");
      fetchData();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setPendingAction(null);
    }
  }

  // Shortlist an application
  async function handleShortlistApplication(applicationId: string) {
    setPendingAction("shortlist");
    try {
      const { error } = await supabase
        .from("applications")
        .update({ status: "shortlisted" })
        .eq("id", applicationId);
      if (error) throw error;
      toast.success("Application shortlisted");
      fetchData();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setPendingAction(null);
    }
  }

  // Reject an application
  async function handleRejectApplication(applicationId: string) {
    setPendingAction("reject");
    try {
      const { error } = await supabase
        .from("applications")
        .update({ status: "rejected" })
        .eq("id", applicationId);
      if (error) throw error;
      toast.success("Application rejected");
      fetchData();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setPendingAction(null);
    }
  }

  // Mutation Alternative: Fund Escrow
  async function handleFundEscrow(amount: number) {
    if (!task || !task.assigned_provider_id) {
      toast.error("Pick a provider first");
      return;
    }
    setPendingAction("fund");
    try {
      const { error: eErr } = await supabase
        .from("escrow_transactions")
        .insert({
          task_id: task.id,
          client_id: task.owner_id,
          provider_id: task.assigned_provider_id,
          amount,
          status: "funded",
          funded_at: new Date().toISOString(),
        });
      if (eErr) throw eErr;

      const { error: tErr } = await supabase
        .from("tasks")
        .update({ status: "funded" })
        .eq("id", task.id);
      if (tErr) throw tErr;

      toast.success("Escrow funded! Messaging is now unlocked.");
      fetchData();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setPendingAction(null);
    }
  }

  // Mutation Alternative: Release Payment
  async function handleReleasePayment() {
    if (!task) return;
    setPendingAction("release");
    try {
      const { error: eErr } = await supabase
        .from("escrow_transactions")
        .update({ status: "released", released_at: new Date().toISOString() })
        .eq("task_id", task.id)
        .eq("status", "funded");
      if (eErr) throw eErr;

      const { error: tErr } = await supabase
        .from("tasks")
        .update({ status: "completed" })
        .eq("id", task.id);
      if (tErr) throw tErr;

      toast.success("Payment released. Don't forget to leave a review!");
      fetchData();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setPendingAction(null);
    }
  }

  if (isLoading || !task) {
    return (
      <SiteShell>
        <div className="mx-auto max-w-5xl px-6 py-10">
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </SiteShell>
    );
  }

  const cat = Array.isArray(task.categories)
    ? task.categories[0]
    : task.categories;
  const escrowAmount = Number(task.budget_max ?? task.budget_min ?? 0);
  const messagingUnlocked = [
    "funded",
    "in_progress",
    "in_review",
    "completed",
  ].includes(task.status);

  return (
    <SiteShell>
      {task ? (
        <RecentlyViewedTracker
          item={{
            id: task.id,
            title: task.title ?? "Task",
            type: "task",
            url: `/tasks/${task.id}`,
            subtitle: task.status,
          }}
        />
      ) : null}
      <div className="mx-auto max-w-5xl px-6 py-8">
        <Link
          href="/browse"
          className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to browse
        </Link>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-border bg-card p-7 shadow-soft">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <StatusBadge status={task.status} />
                {cat && <Badge variant="secondary">{cat.name}</Badge>}
                <span className="ml-auto text-xs text-muted-foreground">
                  Posted {timeAgo(task.created_at)}
                </span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {task.title}
              </h1>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  {task.is_remote ? (
                    <Wifi className="h-4 w-4" />
                  ) : (
                    <MapPin className="h-4 w-4" />
                  )}
                  {task.is_remote ? "Remote" : (task.location ?? "Local")}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {task.application_count}{" "}
                  {task.application_count === 1 ? "applicant" : "applicants"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {timeAgo(task.created_at)}
                </span>
              </div>
              <p className="mt-5 whitespace-pre-line leading-relaxed text-foreground/90">
                {task.description}
              </p>
              {task.media_urls && task.media_urls.length > 0 && (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {task.media_urls.map((url: string) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="block aspect-square overflow-hidden rounded-xl border border-border bg-muted"
                    >
                      <img
                        src={url}
                        alt="Task media"
                        className="h-full w-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-border bg-card p-7 shadow-soft">
              <h2 className="mb-4 text-lg font-semibold">
                Applications ({applications?.length ?? 0})
              </h2>
              {applications.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No applications yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {applications.map((a) => {
                    const pro = a.provider;
                    const accepted = a.status === "accepted";
                    const shortlisted = a.status === "shortlisted";
                    const rejected = a.status === "rejected";
                    const withdrawn = a.status === "withdrawn";
                    return (
                      <div
                        key={a.id}
                        className={`rounded-2xl border p-4 transition ${accepted ? "border-primary/40 bg-primary/5" : shortlisted ? "border-amber-400/30 bg-amber-500/10" : rejected || withdrawn ? "border-muted-foreground/20 bg-muted/10" : "border-border bg-muted/20"}`}
                      >
                        <div className="flex items-start gap-3">
                          {pro && (
                            <Link href={`/providers/${pro.id}`}>
                              <Avatar className="h-11 w-11">
                                {pro.avatar_url && (
                                  <AvatarImage src={pro.avatar_url} alt="" />
                                )}
                                <AvatarFallback className="gradient-brand text-xs font-semibold text-white">
                                  {initials(pro.full_name)}
                                </AvatarFallback>
                              </Avatar>
                            </Link>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {pro && (
                                <Link
                                  href={`/providers/${pro.id}`}
                                  className="font-semibold hover:underline"
                                >
                                  {pro.full_name ?? "Provider"}
                                </Link>
                              )}
                              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                              {accepted && (
                                <Badge className="gradient-brand text-white">
                                  Chosen
                                </Badge>
                              )}
                              {shortlisted && !accepted && (
                                <Badge
                                  variant="secondary"
                                  className="bg-amber-500/15 text-amber-700"
                                >
                                  Shortlisted
                                </Badge>
                              )}
                              {rejected && !accepted && (
                                <Badge variant="secondary">Rejected</Badge>
                              )}
                              {withdrawn && !accepted && (
                                <Badge
                                  variant="secondary"
                                  className="text-muted-foreground"
                                >
                                  Withdrawn
                                </Badge>
                              )}
                              <span className="ml-auto font-bold text-foreground">
                                {formatCurrency(Number(a.bid_amount))}
                              </span>
                            </div>
                            {pro && (
                              <div className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
                                <span>{pro.headline}</span>
                                <span className="inline-flex items-center gap-1">
                                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                  {Number(pro.rating_avg ?? 0).toFixed(1)} (
                                  {pro.rating_count ?? 0})
                                </span>
                              </div>
                            )}
                            <p className="mt-2 whitespace-pre-line text-sm text-foreground/90">
                              {a.cover_letter}
                            </p>
                            {isOwner && task.status === "open" && (
                              <div className="mt-3 flex items-center gap-2">
                                <Button
                                  size="sm"
                                  className="gradient-brand text-white"
                                  onClick={() =>
                                    handleChooseProvider(a.id, a.provider_id)
                                  }
                                  disabled={pendingAction === "choose"}
                                >
                                  {pendingAction === "choose" ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    "Choose"
                                  )}
                                </Button>

                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    handleShortlistApplication(a.id)
                                  }
                                  disabled={pendingAction === "shortlist"}
                                >
                                  {pendingAction === "shortlist" ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    "Shortlist"
                                  )}
                                </Button>

                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => handleRejectApplication(a.id)}
                                  disabled={pendingAction === "reject"}
                                >
                                  {pendingAction === "reject" ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    "Reject"
                                  )}
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Budget
              </div>
              <div className="mt-1 text-2xl font-extrabold text-gradient-brand">
                {formatBudget(
                  task.budget_min,
                  task.budget_max,
                  task.budget_type,
                )}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {task.budget_type === "hourly" ? "Hourly rate" : "Fixed price"}
              </div>

              {!isOwner &&
                task.status === "open" &&
                (!myApp || myApp.status === "withdrawn") && (
                  <Button
                    className="mt-4 w-full gradient-brand text-white shadow-glow hover:opacity-95"
                    onClick={() => {
                      if (!user) {
                        router.push(`/auth?redirect=/tasks/${taskId}`);
                        return;
                      }
                      setShowApply(true);
                    }}
                  >
                    {myApp ? "Apply again" : "Apply for this task"}
                  </Button>
                )}

              {canManageApplication && (
                <div className="mt-4 space-y-2 rounded-2xl border border-border bg-muted/30 p-4">
                  <div className="text-sm font-medium">
                    Your proposal is active
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatCurrency(Number(myApp.bid_amount))} · {myApp.status}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingApp(myApp);
                        setShowEdit(true);
                      }}
                    >
                      Edit proposal
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={withdrawApplication}
                      disabled={withdrawPending}
                    >
                      {withdrawPending ? "Withdrawing…" : "Withdraw"}
                    </Button>
                  </div>
                </div>
              )}

              {isOwner && task.status === "assigned" && (
                <Button
                  className="mt-4 w-full gradient-brand text-white shadow-glow"
                  onClick={() => handleFundEscrow(escrowAmount)}
                  disabled={pendingAction === "fund" || !escrowAmount}
                >
                  {pendingAction === "fund" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Lock className="mr-2 h-4 w-4" />
                      Fund escrow{" "}
                      {escrowAmount ? `(${formatCurrency(escrowAmount)})` : ""}
                    </>
                  )}
                </Button>
              )}

              {isOwner && task.status === "open" && (
                <Button
                  variant="outline"
                  className="mt-2 w-full"
                  onClick={() => setShowCancel(true)}
                  disabled={pendingAction === "cancel"}
                >
                  Cancel task
                </Button>
              )}

              {isOwner &&
                ["funded", "in_progress", "in_review"].includes(
                  task.status,
                ) && (
                  <Button
                    variant="outline"
                    className="mt-2 w-full"
                    onClick={() => setShowMilestone(true)}
                  >
                    Add milestone
                  </Button>
                )}

              {isOwner &&
                ["funded", "in_progress", "in_review", "completed"].includes(
                  task.status,
                ) && (
                  <Button
                    variant="outline"
                    className="mt-2 w-full"
                    onClick={() => setShowDispute(true)}
                  >
                    Open dispute
                  </Button>
                )}

              {isOwner &&
                ["funded", "in_progress", "in_review"].includes(
                  task.status,
                ) && (
                  <Button
                    className="mt-4 w-full gradient-brand text-white shadow-glow"
                    onClick={handleReleasePayment}
                    disabled={pendingAction === "release"}
                  >
                    {pendingAction === "release" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Release payment
                      </>
                    )}
                  </Button>
                )}

              {messagingUnlocked &&
                (isOwner || user?.id === task.assigned_provider_id) && (
                  <Button asChild variant="outline" className="mt-2 w-full">
                    <Link href={`/messages?task=${task.id}`}>
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Open messages
                    </Link>
                  </Button>
                )}

              <div className="mt-5 space-y-2 border-t border-border pt-4 text-xs">
                <div className="flex items-start gap-2 text-muted-foreground">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  Funds held in escrow until you approve the work.
                </div>
                <div className="flex items-start gap-2 text-muted-foreground">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  Messaging unlocks once escrow is funded.
                </div>
              </div>
            </div>

            {owner && (
              <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
                <div className="mb-3 text-xs uppercase tracking-wider text-muted-foreground">
                  Posted by
                </div>
                <div className="flex items-center gap-3">
                  <Avatar className="h-11 w-11">
                    {owner.avatar_url && (
                      <AvatarImage src={owner.avatar_url} alt="" />
                    )}
                    <AvatarFallback className="gradient-brand text-xs font-semibold text-white">
                      {initials(owner.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold">
                      {owner.full_name ?? "Client"}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {Number(owner.rating_avg ?? 0).toFixed(1)} (
                      {owner.rating_count ?? 0})
                    </div>
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      <Dialog open={showApply} onOpenChange={setShowApply}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply for this task</DialogTitle>
            <DialogDescription>
              Make your pitch and propose a bid.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitApplication} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="bid">Your bid (USD)</Label>
              <Input
                id="bid"
                name="bid_amount"
                type="number"
                min="1"
                step="1"
                required
                defaultValue={task.budget_max ?? task.budget_min ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cover">Cover letter</Label>
              <Textarea
                id="cover"
                name="cover_letter"
                rows={6}
                placeholder="Why are you the right pro for this job?"
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowApply(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="gradient-brand text-white"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Submit application"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={showEdit}
        onOpenChange={(open) => {
          setShowEdit(open);
          if (!open) {
            setEditingApp(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit your proposal</DialogTitle>
            <DialogDescription>
              Update your pitch and bid before the client reviews it.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={updateApplication} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-bid">Your bid (USD)</Label>
              <Input
                id="edit-bid"
                name="bid_amount"
                type="number"
                min="1"
                step="1"
                required
                defaultValue={
                  editingApp?.bid_amount ??
                  task.budget_max ??
                  task.budget_min ??
                  ""
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-cover">Cover letter</Label>
              <Textarea
                id="edit-cover"
                name="cover_letter"
                rows={6}
                placeholder="Why are you the right pro for this job?"
                required
                defaultValue={editingApp?.cover_letter ?? ""}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setShowEdit(false);
                  setEditingApp(null);
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="gradient-brand text-white"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Save changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showDispute} onOpenChange={setShowDispute}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Open a dispute</DialogTitle>
            <DialogDescription>
              Share the issue and we&apos;ll review it with the involved
              parties.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="dispute-reason">Reason</Label>
              <select
                title="settle"
                id="dispute-reason"
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="payment_issue">Payment issue</option>
                <option value="quality_issue">Quality issue</option>
                <option value="deadline_issue">Deadline issue</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dispute-details">Details</Label>
              <Textarea
                id="dispute-details"
                rows={5}
                value={disputeDetails}
                onChange={(e) => setDisputeDetails(e.target.value)}
                placeholder="Describe your concern in detail."
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowDispute(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleOpenDispute}
                disabled={pendingAction === "dispute"}
              >
                {pendingAction === "dispute" ? "Opening…" : "Submit dispute"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showCancel} onOpenChange={setShowCancel}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this task</DialogTitle>
            <DialogDescription>
              This will mark the task as cancelled and preserve the reason for
              the record.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cancel-reason">Reason</Label>
              <select
                title="settle"
                id="cancel-reason"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="client_changed_mind">Client changed mind</option>
                <option value="provider_unavailable">
                  Provider unavailable
                </option>
                <option value="budget_issue">Budget issue</option>
              </select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowCancel(false)}
              >
                Keep task open
              </Button>
              <Button
                onClick={handleCancelTask}
                disabled={pendingAction === "cancel"}
              >
                {pendingAction === "cancel" ? "Cancelling…" : "Cancel task"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showMilestone} onOpenChange={setShowMilestone}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a milestone</DialogTitle>
            <DialogDescription>
              Break the work into a milestone so payments can be tracked more
              clearly.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="milestone-title">Milestone title</Label>
              <Input
                id="milestone-title"
                value={milestoneTitle}
                onChange={(e) => setMilestoneTitle(e.target.value)}
                placeholder="First deliverable"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="milestone-amount">Amount</Label>
              <Input
                id="milestone-amount"
                type="number"
                min="1"
                value={milestoneAmount}
                onChange={(e) => setMilestoneAmount(e.target.value)}
                placeholder="100"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowMilestone(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateMilestone}
                disabled={pendingAction === "milestone"}
              >
                {pendingAction === "milestone"
                  ? "Creating…"
                  : "Create milestone"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </SiteShell>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    open: { label: "Open", className: "bg-success/15 text-success" },
    assigned: {
      label: "Awaiting escrow",
      className: "bg-warning/15 text-warning",
    },
    funded: { label: "Escrow funded", className: "bg-primary/15 text-primary" },
    in_progress: {
      label: "In progress",
      className: "bg-primary/15 text-primary",
    },
    in_review: { label: "In review", className: "bg-primary/15 text-primary" },
    completed: { label: "Completed", className: "bg-muted text-foreground/70" },
    cancelled: {
      label: "Cancelled",
      className: "bg-destructive/15 text-destructive",
    },
    disputed: {
      label: "Disputed",
      className: "bg-destructive/15 text-destructive",
    },
  };
  const m = map[status] ?? { label: status, className: "bg-muted" };
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${m.className}`}
    >
      {m.label}
    </span>
  );
}
