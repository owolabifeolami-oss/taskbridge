import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Star,
  Trophy,
  MapPin,
  ShieldCheck,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { initials, timeAgo } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import { SiteShell } from "@/components/siteShell";
import { RecentlyViewedTracker } from "@/components/recently-viewed";

interface PageProps {
  params: Promise<{ id: string }>;
}

// Dynamic Metadata
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;

  const { data: profile } = await supabase
    .from("tbridge_users")
    .select("full_name")
    .eq("id", id)
    .maybeSingle();

  return {
    title: profile?.full_name
      ? `${profile.full_name} · TaskBridge`
      : "Provider · TaskBridge",
  };
}

// Server-side data fetching
async function getProfileData(id: string) {
  const { data: profile, error: profileError } = await supabase
    .from("tbridge_users")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (profileError || !profile) return null;

  // If you don't yet have reviews table/RLS configured,
  // these queries fail silently and the page still loads.
  const { data: reviews } = await supabase
    .from("reviews")
    .select(
      `
      id,
      rating,
      comment,
      created_at,
      author:tbridge_users!reviews_author_id_fkey(
        full_name,
        avatar_url
      )
    `,
    )
    .eq("subject_id", id)
    .order("created_at", { ascending: false })
    .limit(20);

  const { data: badges } = await supabase
    .from("user_badges")
    .select(
      `
      badges(
        slug,
        name,
        description,
        icon,
        tier
      )
    `,
    )
    .eq("user_id", id);

  return {
    profile,
    reviews: reviews ?? [],
    badges: badges ?? [],
  };
}

// Main Page
export default async function ProviderProfilePage({ params }: PageProps) {
  const { id } = await params;

  const data = await getProfileData(id);

  if (!data) {
    notFound();
  }

  const { profile, reviews, badges } = data;

  return (
    <SiteShell>
      <RecentlyViewedTracker
        item={{
          id: profile.id,
          title: profile.full_name ?? "Provider",
          type: "provider",
          url: `/providers/${profile.id}`,
          subtitle: profile.headline ?? "Verified provider",
        }}
      />
      <div className="mx-auto max-w-5xl px-6 py-8">
        <Link
          href="/providers"
          className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to providers
        </Link>

        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 shadow-soft">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />

          <div className="relative flex flex-col items-start gap-6 sm:flex-row">
            <Avatar className="h-24 w-24 ring-4 ring-background">
              {profile.avatar_url && (
                <AvatarImage
                  src={profile.avatar_url}
                  alt={profile.full_name ?? ""}
                />
              )}

              <AvatarFallback className="gradient-brand text-2xl font-bold text-white">
                {initials(profile.full_name)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">
                  {profile.full_name ?? "Professional"}
                </h1>

                <ShieldCheck className="h-5 w-5 text-primary" />
              </div>

              <p className="text-muted-foreground">
                {profile.headline ?? "Verified TaskBridge professional"}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {profile.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {profile.location}
                  </span>
                )}

                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="font-semibold text-foreground">
                    {Number(profile.rating_avg ?? 0).toFixed(1)}
                  </span>
                  ({profile.rating_count ?? 0} reviews)
                </span>

                <span className="inline-flex items-center gap-1">
                  <Trophy className="h-4 w-4" />
                  {profile.completed_jobs ?? 0} jobs completed
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
          <div className="space-y-6">
            {profile.bio && (
              <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <h2 className="mb-2 text-lg font-semibold">About</h2>

                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                  {profile.bio}
                </p>
              </section>
            )}

            {profile.portfolio_urls?.length ? (
              <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h2 className="text-lg font-semibold">Portfolio</h2>
                  <span className="text-sm text-muted-foreground">
                    {profile.portfolio_urls.length} item
                    {profile.portfolio_urls.length === 1 ? "" : "s"}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {profile.portfolio_urls.map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="group overflow-hidden rounded-3xl border border-border bg-muted transition hover:border-primary/40"
                    >
                      {url.match(/\.(mp4|mov|webm|ogg)(\?|$)/i) ? (
                        <div className="aspect-[4/3] bg-black text-center text-sm text-white/80">
                          <div className="flex h-full items-center justify-center">
                            Video preview
                          </div>
                        </div>
                      ) : (
                        <img
                          src={url}
                          alt="Portfolio item"
                          className="h-full w-full object-cover transition duration-200 ease-out group-hover:scale-105"
                        />
                      )}
                      <div className="border-t border-border/60 bg-card px-4 py-3 text-xs text-muted-foreground line-clamp-1">
                        {url}
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            ) : null}

            {profile.skills && profile.skills.length > 0 && (
              <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <h2 className="mb-3 text-lg font-semibold">Skills</h2>

                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill: string) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <h2 className="mb-4 text-lg font-semibold">
                Reviews ({reviews.length})
              </h2>

              {reviews.length === 0 ? (
                <p className="text-sm text-muted-foreground">No reviews yet.</p>
              ) : (
                <div className="space-y-5">
                  {reviews.map((review: any) => {
                    const author = Array.isArray(review.author)
                      ? review.author[0]
                      : review.author;

                    return (
                      <div key={review.id} className="flex gap-3">
                        <Avatar className="h-9 w-9">
                          {author?.avatar_url && (
                            <AvatarImage src={author.avatar_url} alt="" />
                          )}

                          <AvatarFallback className="text-xs">
                            {initials(author?.full_name)}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div className="text-sm font-medium">
                              {author?.full_name ?? "Client"}
                            </div>

                            <div className="flex gap-1">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3.5 w-3.5 ${
                                    i < review.rating
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-muted-foreground/30"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          <p className="mt-1 text-sm text-foreground/90">
                            {review.comment}
                          </p>

                          <p className="mt-1 text-xs text-muted-foreground">
                            {timeAgo(review.created_at)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Badges
              </h2>

              {!badges.length ? (
                <p className="text-sm text-muted-foreground">No badges yet.</p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {badges.map((badge: any, i: number) => {
                    const bd = Array.isArray(badge.badges)
                      ? badge.badges[0]
                      : badge.badges;

                    if (!bd) return null;

                    return (
                      <div
                        key={i}
                        className="rounded-xl border border-border bg-muted/30 p-3 text-center"
                      >
                        <Sparkles className="mx-auto h-5 w-5 text-primary" />

                        <div className="mt-1 text-xs font-semibold">
                          {bd.name}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {profile.hourly_rate && (
              <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Starting at
                </div>

                <div className="mt-1 text-2xl font-bold">
                  ${Number(profile.hourly_rate)}
                  <span className="text-sm font-normal text-muted-foreground">
                    /hr
                  </span>
                </div>
              </section>
            )}
          </aside>
        </div>
      </div>
    </SiteShell>
  );
}
