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

const CONFIG = {
  SCROLL_THRESHOLD: 8,
};

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/browse", label: "Browse tasks" },
  { href: "/providers", label: "Find pros" },
  { href: "/how-it-works", label: "How it works" },
];

const USER_MENU_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/profile", label: "My profile", icon: UserIcon },
];

interface NotificationBadgeProps {
  count?: number;
}

function NotificationBadge({ count = 0 }: NotificationBadgeProps) {
  if (count === 0) return null;

  return (
    <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm">
      {count > 9 ? "9+" : count}
    </span>
  );
}

// Logo on white / glass
const Logo = () => (
  <Link
    href="/"
    className="group relative flex shrink-0 items-center gap-2 outline-none"
    aria-label="TaskBridge Home"
  >
    <motion.span
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
      className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-xl bg-neutral-900 text-white ring-1 ring-black/5"
    >
      <span className="text-[10px] font-black tracking-tight">TB</span>
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-xl bg-linear-to-tr from-white/15 to-transparent"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
      />
    </motion.span>

    <motion.span
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, delay: 0.1 }}
      className="text-sm font-semibold tracking-tight text-neutral-900"
    >
      Task
      <span className="bg-linear-to-r from-neutral-900 via-neutral-500 to-neutral-900 bg-clip-text text-transparent">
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

  const getName = useCallback((): string => {
    if (!user) return "Guest";
    const metadata = user.user_metadata as Record<string, unknown> | undefined;
    if (typeof metadata?.full_name === "string") return metadata.full_name;
    if (typeof metadata?.name === "string") return metadata.name;
    return user.email?.split("@")[0] ?? "User";
  }, [user]);

  const name = getName();

  // Scroll state for glass effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > CONFIG.SCROLL_THRESHOLD);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Notification count
  useEffect(() => {
    if (!user) {
      setUnreadNotifications(0);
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

  // Body scroll lock when menu open
  useEffect(() => {
    if (typeof document !== "undefined") {
      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = mobileOpen
        ? `${scrollbarWidth}px`
        : "";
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

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const handleCloseNav = useCallback(
    (href?: string) => {
      setMobileOpen(false);
      if (href && pathname !== href) router.push(href);
    },
    [pathname, router],
  );

  const DesktopNavItem = ({ href, label }: { href: string; label: string }) => {
    const active = isActive(href);

    return (
      <Link
        href={href}
        className={`relative block rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
          active
            ? "bg-white text-neutral-900 shadow-sm"
            : "text-neutral-600 hover:text-neutral-900 hover:bg-white"
        }`}
      >
        {label}
      </Link>
    );
  };

  const renderAuthenticatedActions = () => (
    <>
      {/* Bell */}
      <button
        className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-xs transition-colors hover:bg-neutral-100"
        onClick={() => router.push("/notifications")}
        aria-label={`${unreadNotifications} unread notifications`}
      >
        <Bell className="h-4 w-4" />
        <NotificationBadge count={unreadNotifications} />
      </button>

      {/* Post task (desktop) */}
      <Button
        asChild
        size="sm"
        className="hidden rounded-full bg-black px-4 text-xs font-medium text-white shadow-sm hover:bg-neutral-900 sm:inline-flex"
      >
        <Link href="/post-task">
          <Sparkles className="mr-1.5 h-4 w-4" />
          Post task
        </Link>
      </Button>

      {/* User chip + dropdown */}
      <div className="relative group">
        <button
          className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-1.5 py-1 pr-2 text-left text-xs text-neutral-800 shadow-xs transition-colors hover:bg-neutral-50"
          aria-label="Open profile menu"
        >
          <Avatar className="h-7 w-7">
            <AvatarFallback className="bg-neutral-900 text-[10px] font-semibold text-white">
              {initials(name ?? "User")}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-[120px] truncate text-[11px] font-medium sm:inline">
            {name}
          </span>
        </button>

        <div className="absolute right-0 mt-2 w-44 rounded-xl border border-neutral-200 bg-white/95 shadow-xl backdrop-blur-sm opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
          <div className="px-3 pt-2 pb-1 text-[11px] text-neutral-500">
            Signed in as
            <div className="truncate text-[11px] font-medium text-neutral-900">
              {user?.email}
            </div>
          </div>
          <Separator className="my-1 bg-neutral-200" />
          <div className="py-1 text-sm">
            <Link
              href="/profile"
              className="block px-3 py-2 text-neutral-800 hover:bg-neutral-100"
            >
              Profile
            </Link>
            <Link
              href="/dashboard"
              className="block px-3 py-2 text-neutral-800 hover:bg-neutral-100"
            >
              Dashboard
            </Link>
            <Separator className="my-1 bg-neutral-200" />
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-2 px-3 py-2 text-xs text-red-500 hover:bg-red-50"
            >
              <LogOutIcon size={14} />
              Sign out
            </button>
          </div>
        </div>
      </div>

      <div className="h-6 w-px bg-neutral-200 lg:hidden" />
    </>
  );

  const renderGuestActions = () => (
    <>
      <Button
        asChild
        variant="outline"
        size="sm"
        className="hidden rounded-full border-neutral-300 bg-white px-4 text-xs font-medium text-neutral-800 hover:bg-neutral-100 sm:inline-flex"
      >
        <Link href="/auth">Sign in</Link>
      </Button>

      <Button
        asChild
        size="sm"
        className="rounded-full bg-black px-4 text-xs font-semibold text-white shadow-sm hover:bg-neutral-900"
      >
        <Link href="/auth?mode=signup">Get started</Link>
      </Button>

      <div className="h-6 w-px bg-neutral-200 lg:hidden" />
    </>
  );

  return (
    <>
      {/* HEADER – glass on white background */}
      <header
        className={`sticky top-0 z-50 border-b border-neutral-200/80 transition-all duration-300 ${
          scrolled
            ? "bg-white/80 backdrop-blur-md shadow-sm"
            : "bg-white/90 backdrop-blur"
        }`}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-16 sm:px-6 lg:px-8">
          {/* Logo */}
          <Logo />

          {/* Center nav (desktop) */}
          <nav className="hidden lg:block" aria-label="Primary navigation">
            <ul className="flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-50/80 px-1 py-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <DesktopNavItem {...link} />
                </li>
              ))}
            </ul>
          </nav>

          {/* Right actions */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {authLoading ? (
              <div className="h-8 w-8 animate-pulse rounded-full bg-neutral-200" />
            ) : user ? (
              renderAuthenticatedActions()
            ) : (
              renderGuestActions()
            )}

            {/* Mobile menu button */}
            <button
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition-colors md:hidden ${
                mobileOpen ? "bg-neutral-100" : "hover:bg-neutral-100"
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
                    transition={{ duration: 0.18, ease: "easeInOut" }}
                  >
                    <X className="h-5 w-5" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu-icon"
                    initial={{ rotate: 90, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    exit={{ rotate: -90, scale: 0 }}
                    transition={{ duration: 0.18, ease: "easeInOut" }}
                  >
                    <Menu className="h-5 w-5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE SLIDE-IN MENU */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.45 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-60 bg-black/40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />

            <motion.aside
              id="mobile-menu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed right-0 top-0 z-70 h-screen w-full max-w-xs overflow-y-auto border-l border-neutral-200 bg-white text-neutral-900 shadow-xl lg:hidden"
              style={{
                maxHeight: "100dvh",
                height: "100%",
                paddingTop: "56px",
              }}
            >
              {/* Top bar inside menu */}
              <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
                  Menu
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full p-1 hover:bg-neutral-100"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4 text-neutral-500" />
                </button>
              </div>

              <div className="p-4">
                {/* Primary nav */}
                <section className="mb-6">
                  <h3 className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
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
                              className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                                active
                                  ? "bg-neutral-900 text-white"
                                  : "text-neutral-800 hover:bg-neutral-100"
                              }`}
                            >
                              {link.label}
                              {active && (
                                <div className="h-1.5 w-1.5 rounded-full bg-white" />
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                </section>

                {/* Signed-in section */}
                {user && (
                  <>
                    <Separator className="my-6 bg-neutral-200" />

                    <section className="mb-6">
                      <h3 className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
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
                                  className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                                    active
                                      ? "bg-neutral-900 text-white"
                                      : "text-neutral-800 hover:bg-neutral-100"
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

                      <div className="mt-4">
                        <Button
                          asChild
                          className="w-full rounded-full bg-black text-xs font-semibold text-white hover:bg-neutral-900"
                        >
                          <Link
                            href="/post-task"
                            onClick={() => handleCloseNav("/post-task")}
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Post a task
                          </Link>
                        </Button>
                      </div>
                    </section>

                    <Separator className="my-6 bg-neutral-200" />

                    {/* User footer */}
                    <footer className="pt-2">
                      <div className="mb-4 flex items-center gap-3 rounded-xl bg-neutral-50 px-3 py-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-neutral-900 text-xs font-semibold text-white">
                            {initials(name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-neutral-900">
                            {name}
                          </p>
                          <p className="truncate text-[11px] text-neutral-500">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        className="w-full rounded-full border-red-500/30 text-xs text-red-500 hover:bg-red-50"
                        onClick={() => {
                          setMobileOpen(false);
                          handleSignOut();
                        }}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Sign out
                      </Button>
                    </footer>
                  </>
                )}

                {/* Guest footer */}
                {!user && (
                  <section className="space-y-3 pt-2">
                    <Button
                      asChild
                      variant="outline"
                      className="w-full rounded-full border-neutral-300 text-xs text-neutral-800 hover:bg-neutral-100"
                      onClick={() => handleCloseNav("/auth")}
                    >
                      <Link href="/auth">Sign in</Link>
                    </Button>
                    <Button
                      asChild
                      className="w-full rounded-full bg-black text-xs font-semibold text-white hover:bg-neutral-900"
                      onClick={() => handleCloseNav("/auth?mode=signup")}
                    >
                      <Link href="/auth?mode=signup">Get started</Link>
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
