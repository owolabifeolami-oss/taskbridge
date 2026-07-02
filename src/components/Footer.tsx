import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border/60 bg-muted/30">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-lg font-bold">
            <span className="grid h-8 w-8 place-items-center bg-linear-to-r from-violet-500/15 to-violet-500/40  rounded-xl gradient-brand text-white">
              <span className="text-sm font-black">TB</span>
            </span>
            Task<span className="text-gradient-brand">Bridge</span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">
            The premium marketplace where verified professionals meet meaningful
            work — every payment protected by escrow.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Marketplace</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/browse" className="hover:text-foreground">
                Browse tasks
              </Link>
            </li>
            <li>
              <Link href="/providers" className="hover:text-foreground">
                Find providers
              </Link>
            </li>
            <li>
              <Link href="/leaderboard" className="hover:text-foreground">
                Leaderboard
              </Link>
            </li>
            <li>
              <Link href="/post-task" className="hover:text-foreground">
                Post a task
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Trust & Safety</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/how-it-works" className="hover:text-foreground">
                How escrow works
              </Link>
            </li>
            <li>
              <span className="cursor-default">Verified pros</span>
            </li>
            <li>
              <span className="cursor-default">Two-way reviews</span>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Company</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <span className="cursor-default">About</span>
            </li>
            <li>
              <span className="cursor-default">Careers</span>
            </li>
            <li>
              <span className="cursor-default">Contact</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} TaskBridge. All rights reserved.</p>
          <p>Built for trust. Designed for ambition.</p>
        </div>
      </div>
    </footer>
  );
}
