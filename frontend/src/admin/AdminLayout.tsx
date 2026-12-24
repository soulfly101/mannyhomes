import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { Building2, ExternalLink, MessageSquare, FileSignature, Inbox, KeyRound, LayoutDashboard, Moon, PenLine, Send, Settings, Sun, Users, Wrench, type LucideIcon } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { UserInitials } from "../components/UserInitials";
import { useUnread } from "../chat/chat";
import { CountBadge } from "@/components/ui/count-badge";
import { GlassScene } from "@/components/ui/glass-scene";
import { cn } from "@/lib/utils";
import { usePageTitle } from "@/lib/title";
import { features } from "../features";
import { BRAND } from "../landing/content";
import { useScenePhoto } from "../residences/scenePhoto";

const SECTIONS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { to: "/admin/buildings", label: "Buildings", icon: Building2 },
  { to: "/admin/allocations", label: "Allocations", icon: KeyRound },
  { to: "/admin/tenants", label: "Tenants", icon: Users },
  { to: "/admin/tickets", label: "Tickets", icon: Wrench },
  { to: "/admin/messages", label: "Messages", icon: MessageSquare },
  { to: "/admin/texts", label: "Texts", icon: Send },
  { to: "/admin/agreements", label: "Agreements", icon: FileSignature },
  { to: "/admin/signature", label: "Signature", icon: PenLine },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

/** The sections that make sense for the company website on its own, without tenant accounts. */
const WEBSITE_SECTIONS = ["/admin/enquiries", "/admin/buildings"];
const sections = () => (features.tenantAccounts ? SECTIONS : SECTIONS.filter((s) => WEBSITE_SECTIONS.includes(s.to)));

const linkClass = "flex min-h-11 shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3 text-sm font-semibold transition duration-200 motion-safe:hover:translate-x-0.5";

const THEME_KEY = "altheo-admin-theme";
type Theme = "dark" | "light";

function savedTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

/** The admin area's dark or light look: dark to start with, remembered per browser, and only while in the admin area. */
function useAdminTheme() {
  const [theme, setTheme] = useState<Theme>(savedTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Private browsing: the choice just isn't remembered.
    }
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [theme]);
  return { theme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")) };
}

/**
 * The admin area's frame (DESIGN.md → Glass): the owner's building photo behind everything, a floating glass
 * sidebar on wide screens, and a glass bar with a row of sections on phones.
 */
export function AdminLayout() {
  const { user, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const { theme, toggle } = useAdminTheme();
  const unread = useUnread(features.tenantAccounts ? "/api/admin/chat/unread" : null);
  const photo = useScenePhoto();
  const { pathname } = useLocation();
  usePageTitle(SECTIONS.find((s) => s.to !== "/admin" && pathname.startsWith(s.to))?.label ?? "Dashboard");

  const onLogout = async () => {
    setBusy(true);
    try {
      await logout();
    } finally {
      setBusy(false);
    }
  };

  return (
    <GlassScene photo={photo} fixed className="min-h-dvh font-sans text-foreground md:grid md:grid-cols-[264px_minmax(0,1fr)] print:block">
      <aside className="glass-rail sticky top-0 z-40 flex print:hidden flex-wrap items-center justify-between gap-2 rounded-none border-x-0 border-t-0 p-3 md:top-3 md:m-3 md:h-[calc(100dvh-1.5rem)] md:flex-col md:flex-nowrap md:items-stretch md:justify-start md:gap-6 md:rounded-[1.25rem] md:border-x md:border-t md:p-4">
        <Link to="/admin" className="flex min-h-11 items-center gap-3 text-foreground">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">{BRAND.monogram}</span>
          <span className="font-bold tracking-tight">{BRAND.name}</span>
        </Link>
        <nav aria-label="Admin" className="order-3 flex w-full gap-1 overflow-x-auto [scrollbar-width:none] md:order-none md:flex-1 md:flex-col md:overflow-visible">
          {sections().map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/admin"} className={({ isActive }) => cn(linkClass, isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground/80 hover:bg-foreground/10 hover:text-foreground")}>
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {label}
              {to === "/admin/messages" && <CountBadge count={unread} label={["unread message", "unread messages"]} className="ml-auto bg-accent text-foreground" />}
            </NavLink>
          ))}
          <Link to="/" className={cn(linkClass, "text-foreground/80 hover:bg-foreground/10 hover:text-foreground md:mt-auto")}>
            <ExternalLink className="h-5 w-5 shrink-0" aria-hidden="true" />
            View website
          </Link>
        </nav>
        <div className="flex items-center gap-2 md:justify-between md:border-t md:border-foreground/10 md:pt-4">
          {user && <UserInitials name={user.name} className="bg-accent text-foreground" />}
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-foreground/15 transition duration-200 hover:bg-foreground/10"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
          </button>
          <button type="button" disabled={busy} aria-busy={busy || undefined} onClick={() => void onLogout()} className="min-h-11 rounded-full border border-foreground/15 px-4 text-sm font-semibold transition duration-200 hover:bg-foreground/10 disabled:opacity-70">
            {busy ? "Please wait…" : "Log out"}
          </button>
        </div>
      </aside>
      <div className="glass-panel glass-stage min-w-0 rounded-none border-x-0 md:my-3 md:mr-3 md:min-h-[calc(100dvh-1.5rem)] md:rounded-[1.25rem] md:border-x print:border-0 print:shadow-none">
        <Outlet />
      </div>
    </GlassScene>
  );
}
