"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { z } from "zod";
import { Loader2, Upload, X, ArrowLeft, ShieldCheck, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { SiteShell } from "@/components/siteShell";
import { supabase } from "@/lib/supabase";
import { Label } from "@/components/ui/label";
import { useAuth } from "../context/Auth-context";

const schema = z.object({
  title: z.string().trim().min(8, "Title is too short").max(120),
  description: z
    .string()
    .trim()
    .min(30, "Tell us a bit more (min 30 chars)")
    .max(5000),
  category_id: z.string().uuid("Pick a category"),
  budget_type: z.enum(["fixed", "hourly"]),
  budget_min: z.coerce.number().nonnegative().optional(),
  budget_max: z.coerce.number().positive("Set a budget"),
  is_remote: z.boolean(),
  location: z.string().trim().max(120).optional(),
});

interface Category {
  id: string;
  name: string;
}

export default function PostTaskPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [cats, setCats] = useState<Category[]>([]);
  const [isRemote, setIsRemote] = useState(false);
  const [budgetType, setBudgetType] = useState<"fixed" | "hourly" | string>(
    "fixed",
  );
  const [categoryId, setCategoryId] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Replaced useQuery with a native fetch on mount
  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase
        .from("categories")
        .select("id,name")
        .order("sort_order");
      if (data) setCats(data);
    }
    fetchCategories();
  }, [""]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files, ...Array.from(list)].slice(0, 5);
    setFiles(next);
  }

  function removeFile(i: number) {
    setFiles(files.filter((_, idx) => idx !== i));
  }

  async function handle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      title: fd.get("title"),
      description: fd.get("description"),
      category_id: categoryId,
      budget_type: budgetType,
      budget_min: fd.get("budget_min") || undefined,
      budget_max: fd.get("budget_max"),
      is_remote: isRemote,
      location: fd.get("location")?.toString().trim() || undefined,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your inputs");
      return;
    }

    setSubmitting(true);
    try {
      // 1. Insert task
      const { data: task, error } = await supabase
        .from("tasks")
        .insert({
          owner_id: user.id,
          title: parsed.data.title,
          description: parsed.data.description,
          category_id: parsed.data.category_id,
          budget_type: parsed.data.budget_type,
          budget_min: parsed.data.budget_min ?? null,
          budget_max: parsed.data.budget_max ?? null,
          is_remote: parsed.data.is_remote,
          location: parsed.data.is_remote
            ? null
            : (parsed.data.location ?? null),
          status: "open",
        })
        .select("id")
        .single();

      if (error) throw error;

      // 2. Upload media
      const urls: string[] = [];
      for (const f of files) {
        const path = `${user.id}/${task.id}/${Date.now()}-${f.name}`;
        const { error: uErr } = await supabase.storage
          .from("task-media")
          .upload(path, f, { upsert: false });
        if (uErr) {
          console.error(uErr);
          continue;
        }
        const { data: signed } = await supabase.storage
          .from("task-media")
          .createSignedUrl(path, 60 * 60 * 24 * 365);
        if (signed?.signedUrl) urls.push(signed.signedUrl);
      }

      if (urls.length) {
        await supabase
          .from("tasks")
          .update({ media_urls: urls })
          .eq("id", task.id);
      }

      toast.success("Task posted!");
      router.push(`/tasks/${task.id}`);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-6 py-10">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to dashboard
        </Link>
        <div className="rounded-3xl border border-border bg-card p-8 shadow-soft">
          <h1 className="text-2xl font-bold tracking-tight">Post a new task</h1>
          <p className="mt-1 text-muted-foreground">
            Describe the work, set your budget, and we'll match you with vetted
            pros.
          </p>

          <form onSubmit={handle} className="mt-8 space-y-6">
            <div className="space-y-1.5">
              <Label htmlFor="title">Task title</Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g. Build a landing page in Webflow"
                required
                maxLength={120}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category">Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {cats.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                rows={6}
                placeholder="What needs to be done? Include deadlines and required skills."
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Budget type</Label>
                <Select
                  value={budgetType}
                  onValueChange={(v) => setBudgetType(v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed">Fixed price</SelectItem>
                    <SelectItem value="hourly">Hourly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bmin">Min (optional)</Label>
                <Input
                  id="bmin"
                  name="budget_min"
                  type="number"
                  min="0"
                  placeholder="$"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bmax">Max budget</Label>
                <Input
                  id="bmax"
                  name="budget_max"
                  type="number"
                  min="1"
                  placeholder="$"
                  required
                />
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-muted/30 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="remote" className="text-base">
                    Remote task
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Can be done online from anywhere.
                  </p>
                </div>
                <Switch
                  id="remote"
                  checked={isRemote}
                  onCheckedChange={setIsRemote}
                />
              </div>
              {!isRemote && (
                <div className="mt-4 space-y-1.5">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    name="location"
                    placeholder="City, state, or address"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Photos / files (optional, up to 5)</Label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground transition hover:border-primary/40 hover:bg-muted/50">
                <Upload className="h-4 w-4" />
                <span>Click to add files</span>
                <input
                  type="file"
                  multiple
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => addFiles(e.target.files)}
                />
              </label>
              {files.length > 0 && (
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {files.map((f, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs"
                    >
                      <span className="truncate">{f.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-xs text-foreground/80">
              <div className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Posting is free. You'll only fund escrow once you've chosen a
                provider.
              </div>
              <div className="mt-2 flex items-start gap-2">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Messaging with your chosen pro unlocks the moment escrow is
                funded.
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="w-full gradient-brand text-white shadow-glow hover:opacity-95"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Post task"
              )}
            </Button>
          </form>
        </div>
      </div>
    </SiteShell>
  );
}
