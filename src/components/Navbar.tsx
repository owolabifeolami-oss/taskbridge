"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Plus,
  LogOut,
  LayoutDashboard,
  MessageSquare,
  User as UserIcon,
  Bell,
  LogOutIcon,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { initials } from "@/lib/format";
import { useAuth } from "@/app/context/Auth-context";
import { supabase } from "@/lib/supabase";

// Configuration constants
const CONFIG = {
  SCROLL_THRESHOLD: 8,
};

// Navigation configuration
const NAV_LINKS = [
  { href: "/dashboard", label: "Go to Dashboard" },
  { href: "/browse", label: "Browse Tasks" },
  { href: "/providers", label: "Find Pros" },
  { href: "/how-it-works", label: "How It Works" },
];

const USER_MENU_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/profile", label: "My Profile", icon: UserIcon },
];

// Animation variants
// const containerVariants: Variants = {
//   hidden: { opacity: 0 },
//   show: {
//     opacity: 1,
//     transition: { staggerChildren: 0.04, delayChildren: 0.03 },
//   },
// };

// const menuItemVariants: Variants = {
//   hidden: { opacity: 0, y: 10, x: -5 },
//   show: {
//     opacity: 1,
//     y: 0,
//     x: 0,
//     transition: { duration: 0.25, ease: "easeOut" },
//   },
// };

interface NotificationBadgeProps {
  count?: number;
}

function NotificationBadge({ count = 0 }: NotificationBadgeProps) {
  if (count === 0) return null;

  return (
    <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white shadow-sm">
      {count > 9 ? "9+" : count}
    </span>
  );
}

// Animated logo component
const Logo = () => (
  <Link
    href="/dashboard"
    className="group relative flex shrink-0 items-center gap-2.5 outline-none"
    aria-label="TaskBridge Home"
  >
    <motion.span
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-linear-to-br from-violet-600 via-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25 ring-1 ring-white/20"
    >
      <span className="text-[10px] font-black text-white drop-shadow-sm">
        TB
      </span>
      <motion.div
        className="absolute inset-0 rounded-xl bg-linear-to-tr from-white/20 to-transparent"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
      />
    </motion.span>

    <motion.span
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.15, ease: "easeOut" }}
      className="font-bold tracking-tight text-neutral-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-400 transition-colors"
    >
      Task
      <span className="bg-linear-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
        Bridge
      </span>
    </motion.span>
  </Link>
);

export function Navbar() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Get display name safely
  const getName = useCallback((): string => {
    if (!user) return "Guest";

    const metadata = user.user_metadata as Record<string, unknown> | undefined;

    if (typeof metadata?.full_name === "string") {
      return metadata.full_name;
    }

    if (typeof metadata?.name === "string") {
      return metadata.name;
    }

    return user.email?.split("@")[0] ?? "User";
  }, [user]);

  const name = getName();

  // Scroll detection
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > CONFIG.SCROLL_THRESHOLD);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch unread notification count
  useEffect(() => {
    if (!user) {
      setTimeout(() => {
        setUnreadNotifications(0);
      }, 300);
      return;
    }

    async function fetchCount() {
      try {
        if (!user?.id) return;
        const { count, error } = await supabase
          .from("notifications")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user?.id)
          .is("read_at", null);

        if (error) throw error;

        setUnreadNotifications(count ?? 0);
      } catch (err) {
        console.warn("Failed to fetch notifications:", err);
      }
    }

    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Body scroll lock for mobile menu
  useEffect(() => {
    if (typeof document !== "undefined") {
      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      document.body.style.overflow = mobileOpen ? "hidden" : "";
    }
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.overflow = "";
        document.body.style.paddingRight = "";
      }
    };
  }, [mobileOpen]);

  async function handleSignOut() {
    try {
      await supabase.auth.signOut();
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  }

  // Check if link is active
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  // Handle mobile navigation
  const handleCloseNav = useCallback(
    (href?: string) => {
      setMobileOpen(false);
      if (href && pathname !== href) {
        router.push(href);
      }
    },
    [pathname, router],
  );

  // Desktop navigation item
  const DesktopNavItem = ({ href, label }: { href: string; label: string }) => {
    const active = isActive(href);

    return (
      <Link
        href={href}
        className={`relative block rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 outline-none ${
          active
            ? "text-neutral-900 dark:text-white"
            : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
        }`}
      >
        {active && (
          <>
            <motion.div
              layoutId="nav-active-bg"
              className="absolute inset-0 rounded-xl bg-white dark:bg-neutral-800 shadow-sm"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
            <div className="absolute bottom-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-linear-to-r from-violet-600 to-purple-600" />
          </>
        )}
        <span className="relative z-10">{label}</span>
      </Link>
    );
  };

  // Render authenticated actions (desktop)
  const renderAuthenticatedActions = () => (
    <>
      {/* Notification Bell */}
      <button
        className="relative grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
        onClick={() => router.push("/notifications")}
        aria-label={`${unreadNotifications} unread notifications`}
      >
        <Bell className="h-4.5 w-4.5" />
        <NotificationBadge count={unreadNotifications} />
      </button>

      {/* Post Task Button (Desktop only) */}
      <Button
        asChild
        size="sm"
        className="hidden gradient-brand text-white shadow-md shadow-purple-500/20 transition-transform hover:scale-[1.02] active:scale-[0.98] sm:inline-flex"
      >
        <Link href="/post-task">
          <Sparkles className="mr-1.5 h-4 w-4" />
          Post Task
        </Link>
      </Button>

      {/* Profile Avatar - Now clickable, redirects to profile directly */}
      <div className="flex items-center gap-2 lg:gap-3">
        {/* Avatar circle with Dropdown */}
        <div className="relative group">
          <div
            className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-neutral-200 dark:ring-neutral-700 transition-all hover:ring-2 hover:ring-purple-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
            aria-label="Go to profile"
          >
            <Avatar className="h-full w-full flex items-center justify-center">
              <AvatarFallback className="gradient-brand flex h-full w-full items-center justify-center text-xs font-semibold text-black">
                {initials(name ?? "User")}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Hover/Focus triggers this */}
          <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-neutral-900 rounded-lg shadow-xl border border-neutral-200 dark:border-neutral-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
            <div className="py-1">
              <a
                href="/profile"
                className="block px-4 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Profile
              </a>
              <hr className="my-1 border-neutral-200 dark:border-neutral-700" />
              <button
                onClick={handleSignOut}
                className="w-full text-left px-4 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
              >
                <LogOutIcon size={14} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile-only divider */}
      <div className="h-6 w-px bg-neutral-200 dark:bg-neutral-700 lg:hidden" />
    </>
  );

  // Render guest actions (desktop)
  const renderGuestActions = () => (
    <>
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="hidden text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white sm:inline-flex"
      >
        <Link href="/auth">Sign in</Link>
      </Button>

      <Button
        asChild
        size="sm"
        className="gradient-brand text-white shadow-md shadow-purple-500/20 transition-transform hover:scale-[1.02] active:scale-[0.98]"
      >
        <Link href="/auth?mode=signup">Get Started</Link>
      </Button>

      {/* Mobile-only divider */}
      <div className="h-6 w-px bg-neutral-200 dark:bg-neutral-700 lg:hidden" />
    </>
  );

  return (
    <>
      {/* ──────────────────── HEADER (always visible) ──────────────────── */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md shadow-sm"
            : "border-b border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Logo />

          {/* Center Navigation (Desktop only) */}
          <nav className="hidden lg:block" aria-label="Primary navigation">
            <ul className="flex items-center gap-1 rounded-full border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 p-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <DesktopNavItem {...link} />
                </li>
              ))}
            </ul>
          </nav>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {authLoading ? (
              <div className="h-10 w-10 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-700" />
            ) : user ? (
              renderAuthenticatedActions()
            ) : (
              renderGuestActions()
            )}

            {/* Mobile Menu Toggle */}
            <button
              className={`grid h-10 w-10 shrink-0 place-items-center md:hidden rounded-lg border transition-all duration-200 ${
                mobileOpen
                  ? "border-neutral-300 dark:border-neutral-600 bg-neutral-100 dark:bg-neutral-800"
                  : "border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800"
              }`}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileOpen ? (
                  <motion.span
                    key="close-icon"
                    initial={{ rotate: -90, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    exit={{ rotate: 90, scale: 0 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                  >
                    <X className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu-icon"
                    initial={{ rotate: 90, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    exit={{ rotate: -90, scale: 0 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                  >
                    <Menu className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      {/* ──────────────────── MOBILE SLIDE-IN MENU ──────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Overlay for better UX */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-60 bg-black/50 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />

            <motion.aside
              id="mobile-menu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 z-70 h-screen w-full max-w-xs overflow-y-auto border-l border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xl lg:hidden"
              style={{
                maxHeight: "100dvh",
                height: "100%",
                paddingTop: "64px",
              }}
            >
              {/* Close button at top-right inside menu */}
              <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 p-4">
                <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                  Menu
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5 text-neutral-600 dark:text-neutral-400" />
                </button>
              </div>

              <div className="p-4">
                {/* Primary Navigation */}
                <section className="mb-6">
                  <h3 className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Explore
                  </h3>
                  <nav aria-label="Main navigation">
                    <ul className="space-y-1">
                      {NAV_LINKS.map((link) => {
                        const active = isActive(link.href);
                        return (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              onClick={() => handleCloseNav(link.href)}
                              className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-base font-medium transition-colors ${
                                active
                                  ? "bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300"
                                  : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                              }`}
                            >
                              {link.label}
                              {active && (
                                <div className="h-1.5 w-1.5 rounded-full bg-current" />
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                </section>

                {/* Authenticated Section */}
                {user && (
                  <>
                    <Separator className="my-6" />

                    <section className="mb-6">
                      <h3 className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Account
                      </h3>
                      <nav aria-label="Account navigation">
                        <ul className="space-y-1">
                          {USER_MENU_ITEMS.map((item) => {
                            const active = isActive(item.href);
                            return (
                              <li key={item.href}>
                                <Link
                                  href={item.href}
                                  onClick={() => handleCloseNav(item.href)}
                                  className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-base font-medium transition-colors ${
                                    active
                                      ? "bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300"
                                      : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                                  }`}
                                >
                                  <div className="flex items-center gap-3">
                                    <item.icon className="h-5 w-5" />
                                    <span>{item.label}</span>
                                  </div>
                                  {item.href === "/messages" &&
                                    unreadNotifications > 0 && (
                                      <Badge
                                        variant="destructive"
                                        className="h-5 min-w-5 px-1.5 text-[10px]"
                                      >
                                        {unreadNotifications > 9
                                          ? "9+"
                                          : unreadNotifications}
                                      </Badge>
                                    )}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </nav>

                      {/* Post Task CTA */}
                      <div className="mt-4">
                        <Button
                          asChild
                          className="w-full gradient-brand text-white"
                        >
                          <Link
                            href="/post-task"
                            onClick={() => handleCloseNav("/post-task")}
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Post a Task
                          </Link>
                        </Button>
                      </div>
                    </section>

                    <Separator className="my-6" />

                    {/* User Footer in Menu */}
                    <footer className="pt-2">
                      <div className="mb-4 flex items-center gap-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 p-3">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className="gradient-brand text-white">
                            {initials(name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-neutral-900 dark:text-white truncate">
                            {name}
                          </p>
                          <p className="truncate text-sm text-neutral-500 dark:text-neutral-400">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        className="w-full border-destructive/20 hover:bg-destructive/5 hover:text-destructive"
                        onClick={() => {
                          setMobileOpen(false);
                          handleSignOut();
                        }}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Sign Out
                      </Button>
                    </footer>
                  </>
                )}

                {/* Guest Footer */}
                {!user && (
                  <section className="space-y-3 pt-2">
                    <Button
                      asChild
                      variant="outline"
                      className="w-full"
                      onClick={() => handleCloseNav("/auth")}
                    >
                      <Link href="/auth">Sign In</Link>
                    </Button>
                    <Button
                      asChild
                      className="w-full gradient-brand text-white"
                      onClick={() => handleCloseNav("/auth?mode=signup")}
                    >
                      <Link href="/auth?mode=signup">Get Started</Link>
                    </Button>
                  </section>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
