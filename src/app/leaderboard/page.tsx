import { Metadata } from "next";
import Link from "next/link";
import { Trophy, Star, Crown } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { SiteShell } from "@/components/siteShell";
import { supabase } from "@/lib/supabase";

// Next.js Native Metadata Replacement
export const metadata: Metadata = {
  title: "Leaderboard · TaskBridge top professionals",
  description:
    "The highest-rated, most-trusted pros on TaskBridge — ranked by completed jobs and reviews.",
};

// Data fetching helper running natively on the server
async function getLeaderboard() {
  const { data, error } = await supabase
    .from("tbridge_users")
    .select(
      "id,full_name,avatar_url,headline,rating_avg,rating_count,completed_jobs",
    )
    .order("completed_jobs", { ascending: false })
    .order("rating_avg", { ascending: false })
    .limit(25);

  if (error) {
    console.error("Error fetching leaderboard data:", error);
    return [];
  }

  return data;
}

export default async function LeaderboardPage() {
  const data = await getLeaderboard();

  return (
    <SiteShell>
      <section className="border-b border-border/60 bg-muted/30">
        <div className="mx-auto max-w-4xl px-6 py-10 text-center">
          <Trophy className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Leaderboard
          </h1>
          <p className="mt-1 text-muted-foreground">
            The top performers on TaskBridge this season.
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-3xl px-6 py-10">
        {!data || data.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
            No professionals on the board yet. Be the first!
          </div>
        ) : (
          <ol className="space-y-2">
            {data.map((p, i) => {
              const rank = i + 1;
              const trophyClass =
                rank === 1
                  ? "text-amber-400"
                  : rank === 2
                    ? "text-zinc-400"
                    : rank === 3
                      ? "text-orange-500"
                      : "text-muted-foreground";

              return (
                <li key={p.id}>
                  {/* Swapped to native Next.js Link syntax formatting */}
                  <Link
                    href={`/providers/${p.id}`}
                    className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft transition hover:border-primary/40 hover:shadow-glow"
                  >
                    <div className="w-8 text-center">
                      {rank <= 3 ? (
                        <Crown className={`mx-auto h-5 w-5 ${trophyClass}`} />
                      ) : (
                        <span className="text-sm font-bold text-muted-foreground">
                          #{rank}
                        </span>
                      )}
                    </div>
                    <Avatar className="h-12 w-12">
                      {p.avatar_url && (
                        <AvatarImage src={p.avatar_url} alt="" />
                      )}
                      <AvatarFallback className="gradient-brand text-sm font-semibold text-white">
                        {initials(p.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">
                        {p.full_name ?? "Professional"}
                      </div>
                      <div className="truncate text-sm text-muted-foreground">
                        {p.headline ?? "TaskBridge pro"}
                      </div>
                    </div>
                    <div className="hidden text-right text-sm sm:block">
                      <div className="font-bold">{p.completed_jobs} jobs</div>
                      <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />{" "}
                        {Number(p.rating_avg).toFixed(1)} ({p.rating_count})
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </SiteShell>
  );
}
