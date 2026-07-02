"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Loader2, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { initials } from "@/lib/format";
import { toast } from "sonner";
import { SiteShell } from "@/components/siteShell";
import { supabase } from "@/lib/supabase";
import { useAuth } from "../context/Auth-context";
import { getVerificationBadges } from "@/lib/profile";

const schema = z.object({
  full_name: z.string().trim().min(2).max(80),
  headline: z.string().trim().max(140).optional(),
  bio: z.string().trim().max(2000).optional(),
  location: z.string().trim().max(120).optional(),
  hourly_rate: z.coerce.number().nonnegative().optional(),
  is_provider: z.boolean(),
});

interface ProfileData {
  full_name: string | null;
  headline: string | null;
  bio: string | null;
  location: string | null;
  hourly_rate: number | null;
  is_provider: boolean | null;
  avatar_url: string | null;
  skills: string[] | null;
  portfolio_urls: string[] | null;
  badges?: string[] | null;
  completed_jobs?: number | null;
  rating_avg?: number | null;
}

export default function ProfilePage() {
  const { user } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [skills, setSkills] = useState<string[]>([]);
  const [portfolioUrls, setPortfolioUrls] = useState<string[]>([]);
  const [portfolioInput, setPortfolioInput] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [isProvider, setIsProvider] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const verificationBadges = getVerificationBadges({
    badges: profile?.badges ?? [],
    portfolio_urls: portfolioUrls,
    skills,
    completed_jobs: profile?.completed_jobs ?? 0,
    rating_avg: profile?.rating_avg ?? 0,
    is_provider: isProvider,
  });

  const userId = user?.id ?? "";

  // 1. Fetch profile data cleanly on mount instead of useQuery
  useEffect(() => {
    if (!userId) return;

    async function loadProfile() {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from("tbridge_users")
          .select("*")
          .eq("id", userId)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setProfile(data);
          setSkills(data.skills ?? []);
          setPortfolioUrls(data.portfolio_urls ?? []);
          setIsProvider(data.is_provider ?? false);
        }
      } catch (e) {
        toast.error((e as Error).message);
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, [userId]);

  // Handle redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  async function uploadAvatar(file: File) {
    if (!userId) return;

    setUploading(true);

    try {
      // Delete old avatars FIRST
      const { data: existingFiles } = await supabase.storage
        .from("avatars")
        .list(userId);

      if (existingFiles?.length) {
        await supabase.storage
          .from("avatars")
          .remove(existingFiles.map((f) => `${userId}/${f.name}`));
      }

      // Upload new avatar
      const ext = file.name.split(".").pop();
      const path = `${userId}/avatar-${Date.now()}.${ext}`;

      const { data, error } = await supabase.storage
        .from("avatars")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: true,
        });

      if (error) throw error;

      // Create signed URL
      const { data: signed, error: signedError } = await supabase.storage
        .from("avatars")
        .createSignedUrl(data.path, 60 * 60 * 24 * 365);

      if (signedError) throw signedError;

      // Save URL in database
      const { error: updateError } = await supabase
        .from("tbridge_users")
        .update({
          avatar_url: signed.signedUrl,
        })
        .eq("id", userId);

      if (updateError) throw updateError;

      // Update local state
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              avatar_url: signed.signedUrl,
            }
          : null,
      );

      toast.success("Avatar updated");
    } catch (e) {
      console.error(e);
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userId) return;

    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      full_name: fd.get("full_name"),
      headline: fd.get("headline")?.toString() || undefined,
      bio: fd.get("bio")?.toString() || undefined,
      location: fd.get("location")?.toString() || undefined,
      hourly_rate: fd.get("hourly_rate") || undefined,
      is_provider: isProvider,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your inputs");
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from("tbridge_users")
      .update({
        full_name: parsed.data.full_name,
        headline: parsed.data.headline ?? null,
        bio: parsed.data.bio ?? null,
        location: parsed.data.location ?? null,
        hourly_rate: parsed.data.hourly_rate ?? null,
        is_provider: parsed.data.is_provider,
        skills,
        portfolio_urls: portfolioUrls,
      })
      .eq("id", userId);

    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Profile saved");
    // Explicitly update local profile view state matching fresh database submission
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            ...parsed.data,
            skills,
            portfolio_urls: portfolioUrls,
          }
        : null,
    );
  }

  function addSkill() {
    const v = skillInput.trim();
    if (!v) return;
    if (skills.includes(v)) return;
    setSkills([...skills, v].slice(0, 20));
    setSkillInput("");
  }

  function addPortfolioUrl() {
    const value = portfolioInput.trim();
    if (!value) return;
    if (portfolioUrls.includes(value)) {
      toast.error("This URL is already in your portfolio.");
      return;
    }
    if (!/^https?:\/\//i.test(value)) {
      toast.error("Enter a valid URL starting with http:// or https://");
      return;
    }
    setPortfolioUrls([...portfolioUrls, value]);
    setPortfolioInput("");
  }

  if (isLoading || !profile) {
    return (
      <SiteShell>
        <div className="mx-auto max-w-3xl px-6 py-10">
          <Loader2 className="mx-auto h-6 w-6 animate-spin" />
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight">My profile</h1>
        <p className="mt-1 text-muted-foreground">
          Clients see this when you apply to their tasks.
        </p>

        <div className="mt-8 rounded-3xl border border-border bg-card p-8 shadow-soft">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20 ring-2 ring-background">
              {profile.avatar_url && (
                <AvatarImage src={profile.avatar_url} alt="" />
              )}
              <AvatarFallback className="gradient-brand text-xl font-bold text-white">
                {initials(profile.full_name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <label className="cursor-pointer text-sm font-semibold text-primary hover:underline">
                {uploading ? "Uploading…" : "Change photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    e.target.files?.[0] && uploadAvatar(e.target.files[0])
                  }
                />
              </label>
              <p className="text-xs text-muted-foreground">
                PNG or JPG, up to a few MB.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {verificationBadges.map((badge) => (
              <Badge key={badge.label} variant="secondary">
                {badge.label}
              </Badge>
            ))}
          </div>

          <form onSubmit={save} className="mt-8 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="full_name">Full name</Label>
              <Input
                id="full_name"
                name="full_name"
                defaultValue={profile.full_name ?? ""}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="headline">Headline</Label>
              <Input
                id="headline"
                name="headline"
                placeholder="e.g. Senior product designer, ex-Stripe"
                defaultValue={profile.headline ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                name="bio"
                rows={5}
                placeholder="Tell clients about your experience and what you do best."
                defaultValue={profile.bio ?? ""}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  name="location"
                  defaultValue={profile.location ?? ""}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="hourly_rate">Hourly rate ($)</Label>
                <Input
                  id="hourly_rate"
                  name="hourly_rate"
                  type="number"
                  min="0"
                  defaultValue={profile.hourly_rate ?? ""}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Skills</Label>
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <Badge key={s} variant="secondary" className="pl-3 pr-1">
                    {s}
                    <button
                      title="remove skill"
                      type="button"
                      className="ml-1 rounded p-1 hover:bg-muted-foreground/10"
                      onClick={() => setSkills(skills.filter((x) => x !== s))}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="Add a skill and press Enter"
                />
                <Button type="button" variant="outline" onClick={addSkill}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Portfolio gallery</Label>
                <span className="text-xs text-muted-foreground">
                  Add photo or video links.
                </span>
              </div>

              <div className="flex gap-2">
                <Input
                  value={portfolioInput}
                  onChange={(e) => setPortfolioInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addPortfolioUrl();
                    }
                  }}
                  placeholder="Paste image/video URL"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addPortfolioUrl()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {portfolioUrls.map((url) => (
                  <Badge key={url} variant="secondary" className="pl-3 pr-1">
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline-offset-2 hover:underline"
                    >
                      {url}
                    </a>
                    <button
                      title="remove portfolio item"
                      type="button"
                      className="ml-1 rounded p-1 hover:bg-muted-foreground/10"
                      onClick={() =>
                        setPortfolioUrls(
                          portfolioUrls.filter((item) => item !== url),
                        )
                      }
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-border bg-muted/30 p-4">
              <div>
                <Label htmlFor="is_provider" className="text-base">
                  Available for hire
                </Label>
                <p className="text-xs text-muted-foreground">
                  Appear in the providers directory.
                </p>
              </div>
              <Switch
                id="is_provider"
                checked={isProvider}
                onCheckedChange={setIsProvider}
              />
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={saving}
              className="w-full gradient-brand text-white shadow-glow hover:opacity-95"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Save profile"
              )}
            </Button>
          </form>
        </div>
      </div>
    </SiteShell>
  );
}
