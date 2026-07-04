"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import { ArrowLeft, Send, Lock, MessageCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { initials, timeAgo } from "@/lib/format";
import { toast } from "sonner";
import SiteShell from "@/components/siteShell";
import { supabase } from "@/lib/supabase";
import { useAuth } from "../context/Auth-context";

type TaskLite = {
  id: string;
  title: string;
  status: string;
  owner_id: string;
  assigned_provider_id: string | null;
};

type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
};

type Message = {
  id: string;
  task_id: string;
  sender_id: string;
  recipient_id: string;
  body: string;
  created_at: string;
  _optimistic?: boolean;
};

const STATUS_LABEL: Record<string, string> = {
  funded: "Funded",
  in_progress: "In progress",
  in_review: "In review",
  completed: "Completed",
};

export default function MessagesPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Messages />
    </Suspense>
  );
}

function Messages() {
  const { user } = useAuth();
  const userId = user?.id;
  const searchParams = useSearchParams();
  const router = useRouter();

  const [conversations, setConversations] = useState<TaskLite[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [loadingConversations, setLoadingConversations] = useState(true);
  // Controls which pane shows on mobile — list or the open thread.
  const [mobileView, setMobileView] = useState<"list" | "thread">("list");

  const activeTaskId = searchParams?.get("task") ?? conversations[0]?.id;
  const activeTask = conversations.find((c) => c.id === activeTaskId);

  const fetchConversations = useCallback(async () => {
    if (!userId) return;
    try {
      const { data, error } = await supabase
        .from("tasks")
        .select("id,title,status,owner_id,assigned_provider_id")
        .or(`owner_id.eq.${userId},assigned_provider_id.eq.${userId}`)
        .in("status", ["funded", "in_progress", "in_review", "completed"])
        .order("updated_at", { ascending: false });

      if (error) throw error;
      const rows = (data ?? []) as TaskLite[];
      setConversations(rows);

      // Pull display names/avatars for the other party in each thread.
      // Adjust the table/column names below if your profiles schema differs.
      const otherIds = Array.from(
        new Set(
          rows
            .map((c) =>
              c.owner_id === userId ? c.assigned_provider_id : c.owner_id,
            )
            .filter((id): id is string => !!id),
        ),
      );
      if (otherIds.length > 0) {
        const { data: profileRows } = await supabase
          .from("tbridge_users")
          .select("id, full_name, avatar_url")
          .in("id", otherIds);
        if (profileRows) {
          const map: Record<string, Profile> = {};
          for (const p of profileRows as Profile[]) map[p.id] = p;
          setProfiles(map);
        }
      }
    } catch (err: any) {
      toast.error(err.message || "Couldn't load your conversations.");
    } finally {
      setLoadingConversations(false);
    }
  }, [userId]);

  useEffect(() => {
    setTimeout(() => {
      fetchConversations();
    }, 300);
  }, [fetchConversations]);

  useEffect(() => {
    if (!searchParams?.get("task") && conversations.length > 0) {
      router.replace(`/messages?task=${conversations[0].id}`);
    }
  }, [searchParams, conversations, router]);

  const selectConversation = (id: string) => {
    router.replace(`/messages?task=${id}`);
    setMobileView("thread");
  };

  if (loadingConversations) {
    return (
      <SiteShell>
        <div className="flex h-[calc(100vh-8rem)] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="mb-6 text-3xl font-bold tracking-tight">Messages</h1>
        <div className="grid h-[calc(100vh-14rem)] min-h-128 grid-cols-1 gap-4 md:grid-cols-[300px_1fr]">
          <aside
            className={cn(
              "overflow-y-auto rounded-2xl border border-gray-200 bg-white p-2",
              mobileView === "thread" && "hidden md:block",
            )}
          >
            {conversations.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                <Lock className="mx-auto mb-2 h-5 w-5 text-gray-400" />
                No conversations yet. Messaging unlocks once escrow is funded on
                a task.
              </div>
            ) : (
              <ul className="space-y-1">
                {conversations.map((c) => {
                  const otherId =
                    c.owner_id === userId ? c.assigned_provider_id : c.owner_id;
                  const profile = otherId ? profiles[otherId] : undefined;
                  const displayName = profile?.full_name ?? "Unknown user";
                  const isActive = activeTaskId === c.id;
                  return (
                    <li key={c.id}>
                      <button
                        onClick={() => selectConversation(c.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border-l-2 px-3 py-2.5 text-left transition",
                          isActive
                            ? "border-violet-600 bg-violet-50"
                            : "border-transparent hover:bg-gray-50",
                        )}
                      >
                        <Avatar className="h-9 w-9">
                          {profile?.avatar_url ? (
                            <img
                              src={profile.avatar_url}
                              alt=""
                              className="h-full w-full rounded-full object-cover"
                            />
                          ) : (
                            <AvatarFallback className="bg-violet-600 text-xs font-semibold text-white">
                              {initials(displayName)}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium text-gray-900">
                            {displayName}
                          </div>
                          <div className="truncate text-xs text-muted-foreground">
                            {c.title}
                          </div>
                        </div>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                            isActive
                              ? "bg-violet-600 text-white"
                              : "bg-gray-100 text-gray-600",
                          )}
                        >
                          {STATUS_LABEL[c.status] ?? c.status}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>

          <section
            className={cn(
              "flex min-h-0 flex-col rounded-2xl border border-gray-200 bg-white",
              mobileView === "list" && "hidden md:flex",
            )}
          >
            {activeTask && userId ? (
              <Conversation
                task={activeTask}
                userId={userId}
                otherProfile={
                  profiles[
                    activeTask.owner_id === userId
                      ? (activeTask.assigned_provider_id ?? "")
                      : activeTask.owner_id
                  ]
                }
                onBack={() => setMobileView("list")}
              />
            ) : (
              <div className="grid flex-1 place-items-center px-6 text-center text-muted-foreground">
                <div>
                  <MessageCircle className="mx-auto mb-2 h-8 w-8 text-gray-300" />
                  Select a conversation to start chatting.
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </SiteShell>
  );
}

function Conversation({
  task,
  userId,
  otherProfile,
  onBack,
}: {
  task: TaskLite;
  userId: string;
  otherProfile?: Profile;
  onBack: () => void;
}) {
  const otherId =
    task.owner_id === userId ? task.assigned_provider_id : task.owner_id;
  const displayName = otherProfile?.full_name ?? "Unknown user";

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);
  const [body, setBody] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const seenIds = useRef<Set<string>>(new Set());

  const fetchMessages = useCallback(async () => {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("task_id", task.id)
      .order("created_at", { ascending: true });
    if (!error) {
      const rows = (data ?? []) as Message[];
      seenIds.current = new Set(rows.map((m) => m.id));
      setMessages(rows);
    }
    setLoadingMessages(false);
  }, [task.id]);

  useEffect(() => {
    setTimeout(() => {
      setLoadingMessages(true);
      fetchMessages();
    }, 300);
  }, [fetchMessages]);

  // Live updates instead of polling — new messages (from either side) land
  // instantly. Realtime must be enabled for the `messages` table.
  useEffect(() => {
    const channel = supabase
      .channel(`messages:${task.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `task_id=eq.${task.id}`,
        },
        (payload) => {
          const incoming = payload.new as Message;
          if (seenIds.current.has(incoming.id)) return;
          seenIds.current.add(incoming.id);
          setMessages((prev) => [
            ...prev.filter(
              (m) =>
                !m._optimistic ||
                m.sender_id !== incoming.sender_id ||
                m.body !== incoming.body,
            ),
            incoming,
          ]);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [task.id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [task.id]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed || !otherId || sending) return;

    setSending(true);
    setBody("");

    const optimistic: Message = {
      id: `optimistic-${Date.now()}`,
      task_id: task.id,
      sender_id: userId,
      recipient_id: otherId,
      body: trimmed,
      created_at: new Date().toISOString(),
      _optimistic: true,
    };
    setMessages((prev) => [...prev, optimistic]);

    const { error } = await supabase.from("messages").insert({
      task_id: task.id,
      sender_id: userId,
      recipient_id: otherId,
      body: trimmed,
    });

    setSending(false);
    if (error) {
      toast.error(error.message || "Message didn't send. Try again.");
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      setBody(trimmed);
      return;
    }
    inputRef.current?.focus();
  }

  // Group consecutive messages from the same sender so the thread reads
  // like a normal chat instead of a bubble-per-line wall.
  const grouped = useMemo(() => {
    return messages.map((m, i) => {
      const prev = messages[i - 1];
      const next = messages[i + 1];
      return {
        ...m,
        isFirstInGroup: !prev || prev.sender_id !== m.sender_id,
        isLastInGroup: !next || next.sender_id !== m.sender_id,
      };
    });
  }, [messages]);

  return (
    <>
      <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-3 sm:px-5">
        <button
          onClick={onBack}
          className="-ml-1 rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 md:hidden"
          aria-label="Back to conversations"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <Avatar className="h-8 w-8">
          {otherProfile?.avatar_url ? (
            <img
              src={otherProfile.avatar_url}
              alt=""
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <AvatarFallback className="bg-violet-600 text-xs font-semibold text-white">
              {initials(displayName)}
            </AvatarFallback>
          )}
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900">
            {displayName}
          </p>
          <Link
            href={`/tasks/${task.id}`}
            className="line-clamp-1 text-xs text-muted-foreground hover:text-violet-600 hover:underline"
          >
            {task.title}
          </Link>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 space-y-1 overflow-y-auto p-4 sm:p-5"
      >
        {loadingMessages ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-violet-600" />
          </div>
        ) : grouped.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Say hello — escrow is funded, you&apos;re good to go.
          </p>
        ) : (
          grouped.map((m) => {
            const mine = m.sender_id === userId;
            return (
              <div
                key={m.id}
                className={cn(
                  "flex",
                  mine ? "justify-end" : "justify-start",
                  m.isFirstInGroup ? "mt-3" : "mt-0.5",
                )}
              >
                <div
                  className={cn(
                    "max-w-[75%] px-4 py-2 text-sm",
                    mine
                      ? "bg-violet-600 text-white"
                      : "bg-gray-100 text-gray-900",
                    // Rounded corners collapse between grouped bubbles from
                    // the same sender, like a real chat app.
                    mine
                      ? cn(
                          "rounded-l-2xl",
                          m.isFirstInGroup ? "rounded-tr-2xl" : "rounded-tr-md",
                          m.isLastInGroup ? "rounded-br-2xl" : "rounded-br-md",
                        )
                      : cn(
                          "rounded-r-2xl",
                          m.isFirstInGroup ? "rounded-tl-2xl" : "rounded-tl-md",
                          m.isLastInGroup ? "rounded-bl-2xl" : "rounded-bl-md",
                        ),
                    m._optimistic && "opacity-60",
                  )}
                >
                  <p className="whitespace-pre-wrap wrap-break-words">
                    {m.body}
                  </p>
                  {m.isLastInGroup && (
                    <p
                      className={cn(
                        "mt-1 text-[10px]",
                        mine ? "text-white/70" : "text-muted-foreground",
                      )}
                    >
                      {timeAgo(m.created_at)}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={send}
        className="flex items-center gap-2 border-t border-gray-200 p-3"
      >
        <Input
          ref={inputRef}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write a message…"
          autoComplete="off"
        />
        <Button
          type="submit"
          disabled={sending || !body.trim()}
          className="bg-violet-600 text-white hover:bg-violet-700"
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </form>
    </>
  );
}
