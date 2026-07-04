"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  CheckCircle2,
  CreditCard,
  FileText,
  MessageSquare,
  Search,
  Star,
  TriangleAlert,
  Inbox,
  type LucideIcon,
} from "lucide-react";
import SiteShell from "@/components/siteShell";

type NotificationType =
  | "message"
  | "application"
  | "payment"
  | "review"
  | "warning"
  | "system";

type NotificationSection = "Today" | "Yesterday" | "Earlier";

type Notification = {
  id: number;
  title: string;
  description: string;
  type: NotificationType;
  time: string;
  section: NotificationSection;
  unread: boolean;
};

const notifications: Notification[] = [
  {
    id: 1,
    title: "New application",
    description: "John Doe applied for your plumbing task.",
    type: "application",
    time: "2 min ago",
    section: "Today",
    unread: true,
  },
  {
    id: 2,
    title: "Escrow funded",
    description: "₦120,000 has been funded into escrow.",
    type: "payment",
    time: "18 min ago",
    section: "Today",
    unread: true,
  },
  {
    id: 3,
    title: "New message",
    description: "Michael sent you a message.",
    type: "message",
    time: "1 hour ago",
    section: "Today",
    unread: false,
  },
  {
    id: 4,
    title: "5-star review",
    description: "Sarah rated your work 5 stars.",
    type: "review",
    time: "Yesterday",
    section: "Yesterday",
    unread: false,
  },
  {
    id: 5,
    title: "Dispute opened",
    description: "A dispute has been opened for Task #294.",
    type: "warning",
    time: "2 days ago",
    section: "Earlier",
    unread: true,
  },
  {
    id: 6,
    title: "Maintenance notice",
    description: "TaskBridge will undergo maintenance tonight.",
    type: "system",
    time: "3 days ago",
    section: "Earlier",
    unread: false,
  },
];

const iconMap: Record<NotificationType, LucideIcon> = {
  message: MessageSquare,
  application: FileText,
  payment: CreditCard,
  review: Star,
  warning: TriangleAlert,
  system: Bell,
};

// All accent colors are violet — matches the single-accent system.
// Icon backgrounds get a faint tonal treatment per type so items stay
// scannable without breaking the palette.
const colorMap: Record<NotificationType, string> = {
  message: "bg-violet-50 text-violet-600",
  application: "bg-violet-50 text-violet-600",
  payment: "bg-emerald-50 text-emerald-600",
  review: "bg-amber-50 text-amber-600",
  warning: "bg-red-50 text-red-600",
  system: "bg-slate-100 text-slate-500",
};

type TabValue = "all" | "unread" | NotificationType;

const tabs: { value: TabValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "message", label: "Messages" },
  { value: "application", label: "Applications" },
  { value: "payment", label: "Payments" },
  { value: "review", label: "Reviews" },
  { value: "system", label: "System" },
];

export default function NotificationsPage() {
  const [tab, setTab] = useState<TabValue>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notifications.filter((n) => {
      const matchesSearch =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q);
      const matchesTab =
        tab === "all" ? true : tab === "unread" ? n.unread : n.type === tab;
      return matchesSearch && matchesTab;
    });
  }, [tab, search]);

  const sectionOrder: NotificationSection[] = ["Today", "Yesterday", "Earlier"];
  const grouped = sectionOrder
    .map((section) => ({
      section,
      items: filtered.filter((n) => n.section === section),
    }))
    .filter((g) => g.items.length > 0);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const todayCount = notifications.filter((n) => n.section === "Today").length;

  return (
    <SiteShell>
      <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        {/* Header */}
        <div
          className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fadeUp"
          style={{ animationDelay: "0ms" }}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Notifications
              </h1>
              <p className="text-sm text-slate-500">
                Applications, payments, reviews and messages, in one place.
              </p>
            </div>
          </div>

          <button className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 sm:self-auto">
            <CheckCircle2 className="h-4 w-4" />
            Mark all as read
          </button>
        </div>

        {/* Stats */}
        <div
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 animate-fadeUp"
          style={{ animationDelay: "60ms" }}
        >
          <StatCard label="Unread" value={unreadCount} />
          <StatCard label="Today" value={todayCount} />
          <StatCard
            label="Total"
            value={notifications.length}
            className="col-span-2 sm:col-span-1"
          />
        </div>

        {/* Search + Tabs */}
        <div
          className="space-y-4 animate-fadeUp"
          style={{ animationDelay: "120ms" }}
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              placeholder="Search notifications..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <div className="flex w-max gap-1.5 rounded-xl bg-slate-100 p-1.5 sm:w-full sm:flex-wrap">
              {tabs.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTab(t.value)}
                  className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    tab === t.value
                      ? "bg-white text-violet-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Notification groups */}
        <div className="space-y-8">
          {grouped.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 py-16 text-center animate-fadeUp">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                <Inbox className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700">
                  No notifications found
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  Try a different search term or filter.
                </p>
              </div>
            </div>
          ) : (
            grouped.map((group, gi) => (
              <div
                key={group.section}
                className="animate-fadeUp"
                style={{ animationDelay: `${160 + gi * 60}ms` }}
              >
                <h2 className="mb-3 text-sm font-medium text-slate-400">
                  {group.section}
                </h2>

                <div className="space-y-2.5">
                  {group.items.map((item) => {
                    const Icon = iconMap[item.type];
                    return (
                      <div
                        key={item.id}
                        className={`group flex items-start gap-4 rounded-xl border p-4 transition-all hover:shadow-sm sm:items-center ${
                          item.unread
                            ? "border-slate-200 border-l-4 border-l-violet-600 bg-violet-50/40"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${colorMap[item.type]}`}
                        >
                          <Icon className="h-4.5 w-4.5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-slate-900">
                              {item.title}
                            </h3>
                            {item.unread && (
                              <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[11px] font-medium text-white">
                                New
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-sm text-slate-500">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center sm:gap-4">
                          <span className="text-xs text-slate-400">
                            {item.time}
                          </span>
                          <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 opacity-0 transition-opacity hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 group-hover:opacity-100 sm:opacity-100">
                            View
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeUp {
          animation: fadeUp 0.5s ease-out both;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-fadeUp { animation: none; }
        }
      `}</style>
    </SiteShell>
  );
}

function StatCard({
  label,
  value,
  className = "",
}: {
  label: string;
  value: number;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-4 sm:p-5 ${className}`}
    >
      <p className="text-xs font-medium text-slate-400 sm:text-sm">{label}</p>
      <p className="mt-1.5 text-2xl font-semibold text-slate-900 sm:text-3xl">
        {value}
      </p>
    </div>
  );
}
