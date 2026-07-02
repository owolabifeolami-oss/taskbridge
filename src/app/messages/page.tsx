"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useCallback } from "react";
import { Send, Lock, MessageCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials, timeAgo } from "@/lib/format";
import { toast } from "sonner";
import { SiteShell } from "@/components/siteShell";
import { supabase } from "@/lib/supabase";
import { useAuth } from "../context/Auth-context";

type TaskLite = {
  id: string;
  title: string;
  status: string;
  owner_id: string;
  assigned_provider_id: string | null;
};

export default function Messages() {
  const { user } = useAuth();
  const userId = user?.id;
  const searchParams = useSearchParams();
  const router = useRouter();

  const [conversations, setConversations] = useState<TaskLite[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);

  const activeTaskId = searchParams?.get("task") ?? conversations[0]?.id;
  const activeTask = conversations.find((c) => c.id === activeTaskId);

  // Fetch conversations cleanly without React Query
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
      setConversations((data ?? []) as TaskLite[]);
    } catch (err: any) {
      toast.error(err.message || "Failed to load conversations.");
    } finally {
      setLoadingConversations(false);
    }
  }, [userId]);

  useEffect(() => {
    setTimeout(() => {
      fetchConversations();
    }, 100);
  }, [fetchConversations]);

  // Handle setting default conversation query parameter
  useEffect(() => {
    if (!searchParams?.get("task") && conversations.length > 0) {
      router.replace(`/messages?task=${conversations[0].id}`);
    }
  }, [searchParams, conversations, router]);

  const selectConversation = (id: string) => {
    router.replace(`/messages?task=${id}`);
  };

  if (loadingConversations) {
    return (
      <SiteShell>
        <div className="flex h-[calc(100vh-8rem)] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="mb-6 text-3xl font-bold tracking-tight">Messages</h1>
        <div className="grid h-[calc(100vh-14rem)] min-h-125 grid-cols-1 gap-4 md:grid-cols-[300px_1fr]">
          <aside className="overflow-y-auto rounded-2xl border border-border bg-card p-2 shadow-soft">
            {conversations.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                <Lock className="mx-auto mb-2 h-5 w-5" />
                No conversations yet. Messaging unlocks after escrow is funded
                on a task.
              </div>
            ) : (
              <ul className="space-y-1">
                {conversations.map((c) => {
                  const otherId =
                    c.owner_id === userId ? c.assigned_provider_id : c.owner_id;
                  return (
                    <li key={c.id}>
                      <button
                        onClick={() => selectConversation(c.id)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                          activeTaskId === c.id
                            ? "bg-primary/10"
                            : "hover:bg-muted"
                        }`}
                      >
                        <Avatar className="h-9 w-9">
                          <AvatarFallback className="gradient-brand text-xs font-semibold text-white">
                            {initials(otherId ?? "?")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">
                            {c.title}
                          </div>
                          <div className="text-xs text-muted-foreground capitalize">
                            {c.status.replace("_", " ")}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>

          <section className="flex min-h-0 flex-col rounded-2xl border border-border bg-card shadow-soft">
            {activeTask && userId ? (
              <Conversation task={activeTask} userId={userId} />
            ) : (
              <div className="grid flex-1 place-items-center px-6 text-center text-muted-foreground">
                <div>
                  <MessageCircle className="mx-auto mb-2 h-8 w-8" />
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

function Conversation({ task, userId }: { task: TaskLite; userId: string }) {
  const otherId =
    task.owner_id === userId ? task.assigned_provider_id : task.owner_id;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [sending, setSending] = useState(false);
  const [body, setBody] = useState("");
  const [messages, setMessages] = useState<any[]>([]);

  // Local fetch wrapper replacing React Query
  const fetchMessages = useCallback(async () => {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("task_id", task.id)
      .order("created_at", { ascending: true });
    setMessages(data ?? []);
  }, [task.id]);

  // Interval manager mirroring your previous config
  useEffect(() => {
    setTimeout(() => {
      fetchMessages();
    }, 100);
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() || !otherId) return;
    setSending(true);

    const { error } = await supabase.from("messages").insert({
      task_id: task.id,
      sender_id: userId,
      recipient_id: otherId,
      body: body.trim(),
    });

    setSending(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setBody("");
    fetchMessages(); // Manual cache refresh instantly on send
  }

  return (
    <>
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <div className="min-w-0">
          <Link
            href={`/tasks/${task.id}`}
            className="line-clamp-1 font-semibold hover:underline"
          >
            {task.title}
          </Link>
          <p className="text-xs capitalize text-muted-foreground">
            {task.status.replace("_", " ")}
          </p>
        </div>
      </div>
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-5">
        {messages.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Say hello — escrow is funded, you&apos;re good to go.
          </p>
        ) : (
          messages.map((m) => {
            const mine = m.sender_id === userId;
            return (
              <div
                key={m.id}
                className={`flex ${mine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm shadow-soft ${
                    mine
                      ? "gradient-brand text-white"
                      : "bg-muted text-foreground"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.body}</p>
                  <p
                    className={`mt-1 text-[10px] ${mine ? "text-white/70" : "text-muted-foreground"}`}
                  >
                    {timeAgo(m.created_at)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
      <form
        onSubmit={send}
        className="flex items-center gap-2 border-t border-border p-3"
      >
        <Input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write a message…"
        />
        <Button
          type="submit"
          disabled={sending || !body.trim()}
          className="gradient-brand text-white"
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
