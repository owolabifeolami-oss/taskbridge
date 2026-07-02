import React from "react";

export default function page() {
  return <div>page</div>;
}

// "use client";

// import Link from "next/link";
// import { useEffect, useRef, useState, useCallback } from "react";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import {
//   Briefcase,
//   FileText,
//   MessageSquare,
//   Wallet,
//   Bell,
//   Plus,
//   Trophy,
//   Star,
//   ArrowUpRight,
//   ArrowDownLeft,
// } from "lucide-react";
// import { formatBudget, formatCurrency, initials, timeAgo } from "@/lib/format";
// import { toast } from "sonner";
// import { SiteShell } from "@/components/siteShell";
// import { supabase } from "@/lib/supabase";
// import { useAuth } from "./context/Auth-context";

// /* ----------------------------------------------------------------------- */
// /* Motion utilities                                                        */
// /* These are local to this page. If TaskBridge already has a shared        */
// /* Fade/useInView pair (as used on the landing page), swap these for the   */
// /* shared version so the animation language stays identical site-wide.     */
// /* ----------------------------------------------------------------------- */

// function usePrefersReducedMotion() {
//   const [reduced, setReduced] = useState(false);

//   useEffect(() => {
//     const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
//     setReduced(mq.matches);
//     const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
//     mq.addEventListener("change", handler);
//     return () => mq.removeEventListener("change", handler);
//   }, []);

//   return reduced;
// }

// function useInView(options?: IntersectionObserverInit) {
//   const ref = useRef<HTMLDivElement | null>(null);
//   const [inView, setInView] = useState(false);
//   const reduced = usePrefersReducedMotion();

//   useEffect(() => {
//     if (reduced) {
//       setInView(true);
//       return;
//     }
//     const el = ref.current;
//     if (!el) return;
//     const observer = new IntersectionObserver(
//       ([entry]) => {
//         if (entry.isIntersecting) {
//           setInView(true);
//           observer.disconnect();
//         }
//       },
//       options ?? { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
//     );
//     observer.observe(el);
//     return () => observer.disconnect();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [reduced]);

//   return { ref, inView };
// }

// /** Fade-up wrapper for simple grid items (e.g. stat cards). */
// function Fade({
//   children,
//   delay = 0,
//   className = "",
// }: {
//   children: React.ReactNode;
//   delay?: number;
//   className?: string;
// }) {
//   const { ref, inView } = useInView();
//   return (
//     <div
//       ref={ref}
//       className={`transition-all duration-700 ease-out ${
//         inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
//       } ${className}`}
//       style={{ transitionDelay: inView ? `${delay}ms` : "0ms" }}
//     >
//       {children}
//     </div>
//   );
// }

// /** Same fade-up behavior, but renders a <section> directly so col-span
//  *  classes apply correctly when it sits inside the dashboard's CSS grid. */
// function FadeSection({
//   children,
//   delay = 0,
//   className = "",
// }: {
//   children: React.ReactNode;
//   delay?: number;
//   className?: string;
// }) {
//   const { ref, inView } = useInView();
//   return (
//     <section
//       ref={ref as any}
//       className={`transition-all duration-700 ease-out ${
//         inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
//       } ${className}`}
//       style={{ transitionDelay: inView ? `${delay}ms` : "0ms" }}
//     >
//       {children}
//     </section>
//   );
// }

// function useCountUp(
//   target: number,
//   opts: { trigger: boolean; decimals?: number; duration?: number },
// ) {
//   const { trigger, decimals = 0, duration = 900 } = opts;
//   const reduced = usePrefersReducedMotion();
//   const [value, setValue] = useState(reduced ? target : 0);

//   useEffect(() => {
//     if (!trigger) return;
//     if (reduced) {
//       setValue(target);
//       return;
//     }
//     let frame: number;
//     let start: number | null = null;
//     const step = (ts: number) => {
//       if (start === null) start = ts;
//       const progress = Math.min((ts - start) / duration, 1);
//       const eased = 1 - Math.pow(1 - progress, 3);
//       setValue(target * eased);
//       if (progress < 1) frame = requestAnimationFrame(step);
//     };
//     frame = requestAnimationFrame(step);
//     return () => cancelAnimationFrame(frame);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [target, trigger, reduced]);

//   return decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
// }

// /* ----------------------------------------------------------------------- */
// /* Visual config                                                           */
// /* ----------------------------------------------------------------------- */

// const STAT_ACCENTS = {
//   violet: {
//     bar: "from-violet-500 to-violet-400",
//     icon: "bg-violet-50 text-violet-600",
//   },
//   indigo: {
//     bar: "from-indigo-500 to-indigo-400",
//     icon: "bg-indigo-50 text-indigo-600",
//   },
//   emerald: {
//     bar: "from-emerald-500 to-emerald-400",
//     icon: "bg-emerald-50 text-emerald-600",
//   },
//   amber: {
//     bar: "from-amber-500 to-amber-400",
//     icon: "bg-amber-50 text-amber-600",
//   },
// } as const;

// function statusStyles(status: string) {
//   const map: Record<string, string> = {
//     open: "bg-violet-50 text-violet-700 border-violet-200",
//     in_progress: "bg-blue-50 text-blue-700 border-blue-200",
//     completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
//     cancelled: "bg-zinc-100 text-zinc-500 border-zinc-200",
//     accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
//     pending: "bg-amber-50 text-amber-700 border-amber-200",
//     rejected: "bg-rose-50 text-rose-600 border-rose-200",
//     funded: "bg-blue-50 text-blue-700 border-blue-200",
//     released: "bg-emerald-50 text-emerald-700 border-emerald-200",
//     disputed: "bg-rose-50 text-rose-600 border-rose-200",
//   };
//   return map[status] ?? "bg-zinc-100 text-zinc-600 border-zinc-200";
// }

// /* ----------------------------------------------------------------------- */
// /* Page                                                                    */
// /* ----------------------------------------------------------------------- */

// export default function Dashboard() {
//   const { user } = useAuth();
//   const userId = user?.id;
//   // console.log("user");
//   // console.log(user);

//   const reducedMotion = usePrefersReducedMotion();

//   // State storage for all data segments
//   const [myTasks, setMyTasks] = useState<any[]>([]);
//   const [myApps, setMyApps] = useState<any[]>([]);
//   const [profile, setProfile] = useState<any>(null);
//   const [escrows, setEscrows] = useState<any[]>([]);
//   const [notifications, setNotifications] = useState<any[]>([]);
//   const [isLoading, setIsLoading] = useState(true);

//   // useEffect(() => {
//   //   const fetchDashboardData = async () => {
//   //     if (!userId) return;
//   //     try {
//   //       // Execute fetches in parallel replacing multiple useQuery configurations
//   //       const [tasksRes, appsRes, profileRes, escrowsRes, notifsRes] =
//   //         await Promise.all([
//   //           supabase
//   //             .from("tasks")
//   //             .select(
//   //               "id,title,status,budget_min,budget_max,budget_type,application_count,created_at",
//   //             )
//   //             .eq("owner_id", userId)
//   //             .order("created_at", { ascending: false })
//   //             .limit(10),
//   //           supabase
//   //             .from("applications")
//   //             .select("id,status,bid_amount,created_at,task_id")
//   //             .eq("provider_id", userId)
//   //             .order("created_at", { ascending: false })
//   //             .limit(10),
//   //           supabase
//   //             .from("tbridge_users")
//   //             .select("*")
//   //             .eq("id", userId)
//   //             .maybeSingle(),
//   //           supabase
//   //             .from("escrow_transactions")
//   //             .select("*")
//   //             .or(`client_id.eq.${userId},provider_id.eq.${userId}`)
//   //             .order("created_at", { ascending: false })
//   //             .limit(10),
//   //           supabase
//   //             .from("notifications")
//   //             .select("*")
//   //             .eq("user_id", userId)
//   //             .order("created_at", { ascending: false })
//   //             .limit(8),
//   //         ]);

//   //       // Handle individual data assignments
//   //       setMyTasks(tasksRes.data ?? []);
//   //       setProfile(profileRes.data);
//   //       setEscrows(escrowsRes.data ?? []);
//   //       setNotifications(notifsRes.data ?? []);

//   //       // Resolve relational task maps manually for applications
//   //       const rawApps = appsRes.data ?? [];
//   //       const taskIds = rawApps.map((a) => a.task_id);
//   //       let linkedTasks: any[] = [];

//   //       if (taskIds.length) {
//   //         const { data } = await supabase
//   //           .from("tasks")
//   //           .select("id,title,status")
//   //           .in("id", taskIds);
//   //         linkedTasks = data ?? [];
//   //       }
//   //       const taskMap = new Map(linkedTasks.map((t) => [t.id, t]));
//   //       setMyApps(
//   //         rawApps.map((a) => ({ ...a, task: taskMap.get(a.task_id) ?? null })),
//   //       );
//   //     } catch (err: any) {
//   //       toast.error(err.message || "Error building workspace dashboard items.");
//   //     } finally {
//   //       setIsLoading(false);
//   //     }
//   //   };

//   //   if (userId) {
//   //     console.log("userId");
//   //     console.log(userId);
//   //     // fetchDashboardData();
//   //   }
//   // }, [userId]);

//   if (isLoading) {
//     return (
//       <SiteShell>
//         <div>hello</div>
//         {/* <DashboardSkeleton /> */}
//       </SiteShell>
//     );
//   }

//   const ratingIsNumber = !!profile && profile.rating_avg != null;

//   const stats: Array<{
//     icon: any;
//     label: string;
//     value: number | null;
//     display?: string;
//     isNumber: boolean;
//     decimals?: number;
//     accent: keyof typeof STAT_ACCENTS;
//   }> = [
//     {
//       icon: Briefcase,
//       label: "My tasks",
//       value: myTasks?.length ?? 0,
//       isNumber: true,
//       accent: "violet",
//     },
//     {
//       icon: FileText,
//       label: "My applications",
//       value: myApps?.length ?? 0,
//       isNumber: true,
//       accent: "indigo",
//     },
//     {
//       icon: Trophy,
//       label: "Completed",
//       value: profile?.completed_jobs ?? 0,
//       isNumber: true,
//       accent: "emerald",
//     },
//     {
//       icon: Star,
//       label: "Rating",
//       value: ratingIsNumber ? Number(profile.rating_avg) : null,
//       display: profile ? Number(profile.rating_avg ?? 0).toFixed(1) : "—",
//       isNumber: ratingIsNumber,
//       decimals: 1,
//       accent: "amber",
//     },
//   ];

//   return <div className="">24444helloooooo</div>;
//   // return (
//   //   <SiteShell>
//   //     <style>{`
//   //       @keyframes blobDrift {
//   //         0%, 100% { transform: translate(0, 0) scale(1); }
//   //         33% { transform: translate(24px, -18px) scale(1.06); }
//   //         66% { transform: translate(-18px, 14px) scale(0.96); }
//   //       }
//   //       @keyframes itemIn {
//   //         from { opacity: 0; transform: translateY(8px); }
//   //         to { opacity: 1; transform: translateY(0); }
//   //       }
//   //     `}</style>

//   //     <div className="mx-auto max-w-7xl px-6 py-10">
//   //       {/* Header with contained ambient accent — the page's one bold touch */}
//   //       <div className="relative mb-8 overflow-hidden">
//   //         <div
//   //           aria-hidden
//   //           className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-violet-300/25 blur-3xl motion-safe:animate-[blobDrift_16s_ease-in-out_infinite]"
//   //         />
//   //         <div
//   //           aria-hidden
//   //           className="pointer-events-none absolute -right-16 -top-28 h-64 w-64 rounded-full bg-fuchsia-300/20 blur-3xl motion-safe:animate-[blobDrift_18s_ease-in-out_infinite_-6s]"
//   //         />
//   //         <div className="relative flex flex-wrap items-end justify-between gap-3">
//   //           <div>
//   //             <h1 className="text-3xl font-bold tracking-tight">
//   //               Welcome back
//   //               {profile?.full_name && (
//   //                 <>
//   //                   ,{" "}
//   //                   <span className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
//   //                     {profile.full_name.split(" ")[0]}
//   //                   </span>
//   //                 </>
//   //               )}
//   //             </h1>
//   //             <p className="mt-1 text-muted-foreground">
//   //               Here's everything happening in your workspace.
//   //             </p>
//   //           </div>
//   //           <Button
//   //             asChild
//   //             className="gradient-brand text-white shadow-glow transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
//   //           >
//   //             <Link href="/post-task">
//   //               <Plus className="mr-1.5 h-4 w-4" />
//   //               Post a task
//   //             </Link>
//   //           </Button>
//   //         </div>
//   //       </div>

//   //       <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
//   //         {stats.map((s, i) => (
//   //           <StatCard
//   //             key={s.label}
//   //             icon={s.icon}
//   //             label={s.label}
//   //             value={s.value}
//   //             display={s.display}
//   //             isNumber={s.isNumber}
//   //             decimals={s.decimals}
//   //             accent={s.accent}
//   //             delay={i * 80}
//   //           />
//   //         ))}
//   //       </div>

//   //       <div className="grid gap-6 lg:grid-cols-3">
//   //         <FadeSection
//   //           delay={0}
//   //           className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2"
//   //         >
//   //           <div className="mb-4 flex items-center justify-between">
//   //             <h2 className="text-lg font-semibold flex items-center gap-2">
//   //               <Briefcase className="h-4 w-4" />
//   //               My posted tasks
//   //             </h2>
//   //             <Link
//   //               href="/post-task"
//   //               className="text-xs font-semibold text-primary transition-colors hover:underline"
//   //             >
//   //               + New
//   //             </Link>
//   //           </div>
//   //           {myTasks.length === 0 ? (
//   //             <Empty
//   //               icon={Briefcase}
//   //               title="You haven't posted any tasks yet."
//   //               cta={
//   //                 <Button asChild className="gradient-brand text-white">
//   //                   <Link href="/post-task">Post your first task</Link>
//   //                 </Button>
//   //               }
//   //             />
//   //           ) : (
//   //             <div className="divide-y divide-border">
//   //               {myTasks.map((t, i) => (
//   //                 <Link
//   //                   key={t.id}
//   //                   href={`/tasks/${t.id}`}
//   //                   style={
//   //                     !reducedMotion
//   //                       ? {
//   //                           animation: "itemIn 500ms ease-out both",
//   //                           animationDelay: `${i * 60}ms`,
//   //                         }
//   //                       : undefined
//   //                   }
//   //                   className="group flex flex-wrap items-center justify-between gap-3 -mx-2 rounded-lg border-l-2 border-transparent py-3 pl-3 pr-2 transition-all duration-200 hover:translate-x-0.5 hover:border-l-violet-400 hover:bg-violet-50/50"
//   //                 >
//   //                   <div className="min-w-0 flex-1">
//   //                     <div className="truncate font-medium transition-colors group-hover:text-violet-700">
//   //                       {t.title}
//   //                     </div>
//   //                     <div className="text-xs text-muted-foreground">
//   //                       {t.application_count} bids · {timeAgo(t.created_at)}
//   //                     </div>
//   //                   </div>
//   //                   <Badge
//   //                     variant="outline"
//   //                     className={`capitalize ${statusStyles(t.status)}`}
//   //                   >
//   //                     {t.status.replace("_", " ")}
//   //                   </Badge>
//   //                   <span className="text-sm font-semibold">
//   //                     {formatBudget(t.budget_min, t.budget_max, t.budget_type)}
//   //                   </span>
//   //                 </Link>
//   //               ))}
//   //             </div>
//   //           )}
//   //         </FadeSection>

//   //         <FadeSection
//   //           delay={100}
//   //           className="rounded-2xl border border-border bg-card p-6 shadow-soft"
//   //         >
//   //           <h2 className="mb-4 text-lg font-semibold flex items-center gap-2">
//   //             <Bell className="h-4 w-4" />
//   //             Notifications
//   //           </h2>
//   //           {notifications.length === 0 ? (
//   //             <p className="text-sm text-muted-foreground">
//   //               You're all caught up.
//   //             </p>
//   //           ) : (
//   //             <ul className="space-y-3">
//   //               {notifications.map((n, i) => {
//   //                 const isRecent =
//   //                   Date.now() - new Date(n.created_at).getTime() <
//   //                   24 * 60 * 60 * 1000;
//   //                 return (
//   //                   <li
//   //                     key={n.id}
//   //                     style={
//   //                       !reducedMotion
//   //                         ? {
//   //                             animation: "itemIn 500ms ease-out both",
//   //                             animationDelay: `${i * 60}ms`,
//   //                           }
//   //                         : undefined
//   //                     }
//   //                     className="rounded-xl border border-border bg-muted/30 p-3 transition-all duration-200 hover:border-violet-200 hover:bg-violet-50/40"
//   //                   >
//   //                     <div className="flex items-start justify-between gap-2">
//   //                       <p className="text-sm font-medium">{n.title}</p>
//   //                       {isRecent && (
//   //                         <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500 motion-safe:animate-pulse" />
//   //                       )}
//   //                     </div>
//   //                     {n.body && (
//   //                       <p className="text-xs text-muted-foreground">
//   //                         {n.body}
//   //                       </p>
//   //                     )}
//   //                     <p className="mt-1 text-xs text-muted-foreground">
//   //                       {timeAgo(n.created_at)}
//   //                     </p>
//   //                   </li>
//   //                 );
//   //               })}
//   //             </ul>
//   //           )}
//   //         </FadeSection>

//   //         <FadeSection
//   //           delay={150}
//   //           className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2"
//   //         >
//   //           <h2 className="mb-4 text-lg font-semibold flex items-center gap-2">
//   //             <FileText className="h-4 w-4" />
//   //             My applications
//   //           </h2>
//   //           {myApps.length === 0 ? (
//   //             <Empty
//   //               icon={FileText}
//   //               title="You haven't applied to any tasks yet."
//   //               cta={
//   //                 <Button asChild variant="outline">
//   //                   <Link href="/browse">Browse tasks</Link>
//   //                 </Button>
//   //               }
//   //             />
//   //           ) : (
//   //             <div className="divide-y divide-border">
//   //               {myApps.map((a, i) => (
//   //                 <Link
//   //                   key={a.id}
//   //                   href={`/tasks/${a.task_id}`}
//   //                   style={
//   //                     !reducedMotion
//   //                       ? {
//   //                           animation: "itemIn 500ms ease-out both",
//   //                           animationDelay: `${i * 60}ms`,
//   //                         }
//   //                       : undefined
//   //                   }
//   //                   className="group flex flex-wrap items-center justify-between gap-3 -mx-2 rounded-lg border-l-2 border-transparent py-3 pl-3 pr-2 transition-all duration-200 hover:translate-x-0.5 hover:border-l-violet-400 hover:bg-violet-50/50"
//   //                 >
//   //                   <div className="min-w-0 flex-1">
//   //                     <div className="truncate font-medium transition-colors group-hover:text-violet-700">
//   //                       {a.task?.title ?? "Task"}
//   //                     </div>
//   //                     <div className="text-xs text-muted-foreground">
//   //                       {timeAgo(a.created_at)}
//   //                     </div>
//   //                   </div>
//   //                   <Badge
//   //                     variant={a.status === "accepted" ? "default" : "outline"}
//   //                     className={
//   //                       a.status === "accepted"
//   //                         ? "gradient-brand border-transparent text-white"
//   //                         : `capitalize ${statusStyles(a.status)}`
//   //                     }
//   //                   >
//   //                     {a.status}
//   //                   </Badge>
//   //                   <span className="text-sm font-semibold">
//   //                     {formatCurrency(Number(a.bid_amount))}
//   //                   </span>
//   //                 </Link>
//   //               ))}
//   //             </div>
//   //           )}
//   //         </FadeSection>

//   //         <FadeSection
//   //           delay={200}
//   //           className="rounded-2xl border border-border bg-card p-6 shadow-soft"
//   //         >
//   //           <h2 className="mb-4 text-lg font-semibold flex items-center gap-2">
//   //             <Wallet className="h-4 w-4" />
//   //             Escrow & payments
//   //           </h2>
//   //           {escrows.length === 0 ? (
//   //             <p className="text-sm text-muted-foreground">
//   //               No escrow activity yet.
//   //             </p>
//   //           ) : (
//   //             <ul className="space-y-3">
//   //               {escrows.map((e, i) => {
//   //                 const isOutgoing = e.client_id === userId;
//   //                 return (
//   //                   <li
//   //                     key={e.id}
//   //                     style={
//   //                       !reducedMotion
//   //                         ? {
//   //                             animation: "itemIn 500ms ease-out both",
//   //                             animationDelay: `${i * 60}ms`,
//   //                           }
//   //                         : undefined
//   //                     }
//   //                     className="rounded-xl border border-border bg-muted/30 p-3 text-sm transition-all duration-200 hover:border-violet-200 hover:bg-violet-50/40"
//   //                   >
//   //                     <div className="flex items-center justify-between">
//   //                       <span className="font-semibold">
//   //                         {formatCurrency(Number(e.amount))}
//   //                       </span>
//   //                       <Badge
//   //                         variant="outline"
//   //                         className={`capitalize ${statusStyles(e.status)}`}
//   //                       >
//   //                         {e.status}
//   //                       </Badge>
//   //                     </div>
//   //                     <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
//   //                       {isOutgoing ? (
//   //                         <ArrowUpRight className="h-3 w-3 text-rose-500" />
//   //                       ) : (
//   //                         <ArrowDownLeft className="h-3 w-3 text-emerald-500" />
//   //                       )}
//   //                       {isOutgoing ? "You funded" : "You'll receive"} ·{" "}
//   //                       {timeAgo(e.created_at)}
//   //                     </div>
//   //                   </li>
//   //                 );
//   //               })}
//   //             </ul>
//   //           )}
//   //         </FadeSection>

//   //         <FadeSection
//   //           delay={250}
//   //           className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-3"
//   //         >
//   //           <div className="mb-4 flex items-center justify-between">
//   //             <h2 className="text-lg font-semibold flex items-center gap-2">
//   //               <MessageSquare className="h-4 w-4" />
//   //               Messages
//   //             </h2>
//   //             <Button
//   //               asChild
//   //               variant="outline"
//   //               size="sm"
//   //               className="transition-shadow hover:shadow-sm"
//   //             >
//   //               <Link href="/messages">Open inbox</Link>
//   //             </Button>
//   //           </div>
//   //           {userId && <MessagesPreview userId={userId} />}
//   //         </FadeSection>
//   //       </div>
//   //     </div>
//   //   </SiteShell>
//   // );
// }

// /* ----------------------------------------------------------------------- */
// /* Stat card                                                               */
// /* ----------------------------------------------------------------------- */

// function StatCard({
//   icon: Icon,
//   label,
//   value,
//   display,
//   isNumber,
//   decimals = 0,
//   accent,
//   delay = 0,
// }: {
//   icon: any;
//   label: string;
//   value: number | null;
//   display?: string;
//   isNumber: boolean;
//   decimals?: number;
//   accent: keyof typeof STAT_ACCENTS;
//   delay?: number;
// }) {
//   const animated = useCountUp(isNumber && value != null ? value : 0, {
//     trigger: isNumber && value != null,
//     decimals,
//   });
//   const accentCfg = STAT_ACCENTS[accent];
//   const shown = isNumber && value != null ? animated : (display ?? "—");

//   return (
//     <Fade delay={delay}>
//       <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
//         <div
//           className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accentCfg.bar}`}
//         />
//         <div className="flex items-center gap-3">
//           <div
//             className={`grid h-10 w-10 place-items-center rounded-xl ${accentCfg.icon} transition-transform duration-300 group-hover:scale-110`}
//           >
//             <Icon className="h-5 w-5" />
//           </div>
//           <div>
//             <div className="text-xs uppercase tracking-wider text-muted-foreground">
//               {label}
//             </div>
//             <div className="text-2xl font-bold tabular-nums">{shown}</div>
//           </div>
//         </div>
//       </div>
//     </Fade>
//   );
// }

// /* ----------------------------------------------------------------------- */
// /* Messages preview                                                        */
// /* ----------------------------------------------------------------------- */

// function MessagesPreview({ userId }: { userId: string }) {
//   const [previewMessages, setPreviewMessages] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     async function getPreviews() {
//       try {
//         const { data } = await supabase
//           .from("messages")
//           .select("*")
//           .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
//           .order("created_at", { ascending: false })
//           .limit(5);
//         setPreviewMessages(data ?? []);
//       } catch (err) {
//         // silent error fallback for inline previews
//       } finally {
//         setLoading(false);
//       }
//     }
//     getPreviews();
//   }, [userId]);

//   if (loading) {
//     return (
//       <div className="space-y-2">
//         {[0, 1, 2].map((i) => (
//           <div
//             key={i}
//             className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3"
//           >
//             <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
//             <div className="flex-1 space-y-1.5">
//               <div className="h-3 w-2/3 animate-pulse rounded bg-muted motion-reduce:animate-none" />
//               <div className="h-2.5 w-1/4 animate-pulse rounded bg-muted motion-reduce:animate-none" />
//             </div>
//           </div>
//         ))}
//       </div>
//     );
//   }

//   if (previewMessages.length === 0) {
//     return (
//       <p className="text-sm text-muted-foreground">
//         No messages yet. Messaging unlocks after escrow is funded on a task.
//       </p>
//     );
//   }

//   return (
//     <ul className="space-y-2">
//       {previewMessages.map((m) => (
//         <li
//           key={m.id}
//           className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-3 transition-colors duration-200 hover:bg-violet-50/40"
//         >
//           <Avatar className="h-8 w-8">
//             <AvatarFallback className="text-xs">
//               {initials(m.sender_id === userId ? "You" : "Them")}
//             </AvatarFallback>
//           </Avatar>
//           <div className="min-w-0 flex-1">
//             <p className="truncate text-sm">{m.body}</p>
//             <p className="text-xs text-muted-foreground">
//               {timeAgo(m.created_at)}
//             </p>
//           </div>
//         </li>
//       ))}
//     </ul>
//   );
// }

// /* ----------------------------------------------------------------------- */
// /* Empty state                                                             */
// /* ----------------------------------------------------------------------- */

// function Empty({
//   title,
//   cta,
//   icon: Icon,
// }: {
//   title: string;
//   cta?: React.ReactNode;
//   icon?: any;
// }) {
//   return (
//     <div className="rounded-xl border border-dashed border-border p-8 text-center">
//       {Icon && (
//         <div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-full bg-violet-50 text-violet-400">
//           <Icon className="h-5 w-5" />
//         </div>
//       )}
//       <p className="text-sm text-muted-foreground">{title}</p>
//       {cta && <div className="mt-3">{cta}</div>}
//     </div>
//   );
// }

// /* ----------------------------------------------------------------------- */
// /* Loading skeleton — mirrors the real layout so there's no jump on load   */
// /* ----------------------------------------------------------------------- */

// function DashboardSkeleton() {
//   return (
//     <div className="mx-auto max-w-7xl px-6 py-10">
//       <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
//         <div className="space-y-2">
//           <div className="h-8 w-64 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />
//           <div className="h-4 w-80 animate-pulse rounded bg-muted motion-reduce:animate-none" />
//         </div>
//         <div className="h-10 w-36 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />
//       </div>

//       <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
//         {[0, 1, 2, 3].map((i) => (
//           <div
//             key={i}
//             className="h-20 animate-pulse rounded-2xl border border-border bg-muted/40 motion-reduce:animate-none"
//           />
//         ))}
//       </div>

//       <div className="grid gap-6 lg:grid-cols-3">
//         <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted/40 motion-reduce:animate-none lg:col-span-2" />
//         <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted/40 motion-reduce:animate-none" />
//         <div className="h-64 animate-pulse rounded-2xl border border-border bg-muted/40 motion-reduce:animate-none lg:col-span-2" />
//         <div className="h-64 animate-pulse rounded-2xl border border-border bg-muted/40 motion-reduce:animate-none" />
//         <div className="h-48 animate-pulse rounded-2xl border border-border bg-muted/40 motion-reduce:animate-none lg:col-span-3" />
//       </div>
//     </div>
//   );
// }
