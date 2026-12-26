import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  User,
  FolderKanban,
  Award,
  Layers,
  Image as ImageIcon,
  Inbox,
  Download,
  MoreHorizontal,
  Sun,
  Moon,
  ArrowUpRight,
  LogOut,
  Smartphone,
  CheckCircle2,
} from "lucide-react";
import { navigate } from "../lib/router";
import { usePwaInstall } from "../lib/usePwaInstall";
import { InstallShortcutModal } from "../components/InstallShortcutModal";
import {
  EASE_OUT_EXPO,
  MOTION_DURATION,
  MOTION_PRESS,
  MOTION_SPRING,
} from "../lib/motion";

export type AdminSection =
  | "profile"
  | "projects"
  | "certificates"
  | "services"
  | "media"
  | "messages";

interface AdminLayoutProps {
  activeSection: AdminSection;
  adminEmail?: string;
  onLogout: () => void;
  dark: boolean;
  onToggleDark: () => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: AdminSection; path: string; label: string; icon: typeof User }[] = [
  { id: "profile", path: "/admin/profile", label: "Profil & About Me", icon: User },
  { id: "projects", path: "/admin/projects", label: "Proyek", icon: FolderKanban },
  { id: "certificates", path: "/admin/certificates", label: "Sertifikat", icon: Award },
  { id: "services", path: "/admin/services", label: "Services", icon: Layers },
  { id: "media", path: "/admin/media", label: "Media R2", icon: ImageIcon },
  { id: "messages", path: "/admin/messages", label: "Kotak Masuk", icon: Inbox },
];

export function AdminLayout({
  activeSection,
  adminEmail,
  onLogout,
  dark,
  onToggleDark,
  children,
}: AdminLayoutProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [installHelpOpen, setInstallHelpOpen] = useState(false);
  const { isInstalled, platform, promptInstall } = usePwaInstall();

  const handleInstallShortcut = async () => {
    setMoreOpen(false);
    const result = await promptInstall();
    if (result === "manual") {
      setInstallHelpOpen(true);
    }
  };

  const primaryMobileItems = NAV_ITEMS.slice(0, 4); // Profil, Proyek, Sertifikat, Services
  const secondaryMobileItems = NAV_ITEMS.slice(4); // Media R2, Kotak Masuk
  const isMoreActive = secondaryMobileItems.some(
    (item) => item.id === activeSection,
  );

  const handleMobileNav = (path: string) => {
    setMoreOpen(false);
    navigate(path);
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row">
      {/* Sidebar Desktop + Mobile Top Header */}
      <aside className="lg:w-64 lg:h-screen lg:shrink-0 lg:overflow-y-auto bg-(--bg-surface)/85 backdrop-blur-md px-4 py-3 lg:p-6 flex flex-col justify-between gap-4 lg:gap-6 border-b lg:border-b-0 lg:border-r border-(--border-hairline)">
        <div className="space-y-6">
          <div className="flex items-center justify-between lg:block">
            <div>
              <span className="font-mono-data text-[10px] lg:text-[11px] uppercase tracking-widest text-(--accent)">
                CMS · CLOUDFLARE EDGE
              </span>
              <h1 className="font-display text-lg lg:text-xl font-bold mt-0.5">
                Studio Admin
              </h1>
            </div>
            <div className="flex items-center gap-2 lg:hidden">
              {!isInstalled && (
                <button
                  type="button"
                  onClick={handleInstallShortcut}
                  title="Install Shortcut"
                  aria-label="Install Shortcut"
                  className="neu-button p-2 text-(--accent) cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" />
                </button>
              )}
              <a
                href="/api/admin/export"
                download
                title="Backup JSON"
                className="neu-button p-2 text-(--accent)"
              >
                <Download className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => navigate("/")}
                title="Lihat publik"
                className="neu-button p-2 cursor-pointer"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onToggleDark}
                aria-label="Toggle tema"
                className="neu-button p-2 cursor-pointer"
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <nav className="hidden lg:grid lg:grid-cols-1 gap-2.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeSection;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={MOTION_PRESS}
                  onClick={() => navigate(item.path)}
                  className={`relative flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium text-left cursor-pointer transition-all ${
                    isActive
                      ? "neu-glass-active text-(--accent) font-semibold"
                      : "border border-transparent text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-surface-subtle)/60"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-nav-dot"
                      transition={MOTION_SPRING.toggle}
                      className="w-1.5 h-1.5 rounded-full bg-(--accent) shrink-0"
                    />
                  )}
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </motion.button>
              );
            })}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="hidden lg:flex flex-col gap-2.5 pt-4 border-t border-(--border-hairline)">
          {adminEmail && (
            <p
              className="font-mono-data text-[11px] text-(--text-muted) truncate px-1"
              title={adminEmail}
            >
              {adminEmail}
            </p>
          )}
          <button
            type="button"
            onClick={handleInstallShortcut}
            disabled={isInstalled}
            className={`neu-button flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-mono-data font-medium ${
              isInstalled
                ? "text-(--status-open) opacity-85 cursor-default"
                : "text-(--accent) cursor-pointer"
            }`}
          >
            {isInstalled ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Shortcut Terinstal
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5" />
                Install Shortcut
              </>
            )}
          </button>
          <a
            href="/api/admin/export"
            download
            className="neu-button flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-mono-data font-medium text-(--text-primary)"
          >
            <Download className="w-3.5 h-3.5 text-(--accent)" />
            Backup JSON 1 Klik
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleDark}
              className="neu-button flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium cursor-pointer"
            >
              {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {dark ? "Terang" : "Gelap"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="neu-button flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium text-(--text-secondary) hover:text-(--text-primary) cursor-pointer"
              title="Lihat halaman publik"
            >
              Publik
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="neu-button flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-(--status-closed) cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar (Logout)
          </button>
        </div>
      </aside>

      {/* Main Content Area — Scrolls Independently */}
      <div className="flex-1 min-w-0 lg:h-screen lg:overflow-y-auto">
        <main className="p-4 sm:p-6 lg:p-10 pb-24 lg:pb-10 max-w-6xl mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile "Lainnya" Popover for Admin CMS (< lg) */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <div
              onClick={() => setMoreOpen(false)}
              className="lg:hidden fixed inset-0 z-30"
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: MOTION_DURATION.fast, ease: EASE_OUT_EXPO }}
              style={{ transformOrigin: "bottom right" }}
              className="lg:hidden fixed bottom-19 right-3 z-40 w-48 neu-card p-2 space-y-1"
            >
              {secondaryMobileItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeSection;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMobileNav(item.path)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2.5 cursor-pointer transition-colors ${
                      isActive
                        ? "neu-glass-active text-(--accent) font-semibold"
                        : "text-(--text-secondary) hover:text-(--text-primary)"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <div className="pt-1 mt-1 border-t border-(--border-hairline) space-y-1">
                {!isInstalled && (
                  <button
                    type="button"
                    onClick={handleInstallShortcut}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2.5 text-(--accent) cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4 shrink-0" />
                    <span>Install Shortcut</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onLogout();
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2.5 text-(--status-closed) cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Keluar (Logout)</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile & Tablet Bottom Navigation Bar for Admin CMS (< lg) — 4 Primary + Lainnya */}
      <nav
        aria-label="Admin mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-(--border-hairline) bg-(--bg-surface)/92 backdrop-blur-md shadow-[0_-4px_18px_rgba(2,6,16,0.16)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 gap-1 px-2 py-1.5">
          {primaryMobileItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeSection && !moreOpen;
            const shortLabel = item.id === "profile" ? "Profil" : item.label;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={MOTION_PRESS}
                onClick={() => handleMobileNav(item.path)}
                className={`relative flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl cursor-pointer transition-colors ${
                  isActive
                    ? "text-(--accent) font-semibold"
                    : "text-(--text-muted)"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="admin-mobile-nav-active"
                    transition={MOTION_SPRING.toggle}
                    className="absolute inset-0 neu-glass-active rounded-xl"
                  />
                )}
                <Icon className="w-4 h-4 relative z-10 shrink-0" />
                <span className="relative z-10 text-[10px] leading-none truncate max-w-full">
                  {shortLabel}
                </span>
              </motion.button>
            );
          })}

          <motion.button
            type="button"
            whileTap={MOTION_PRESS}
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            className={`relative flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl cursor-pointer transition-colors ${
              moreOpen || isMoreActive
                ? "text-(--accent) font-semibold"
                : "text-(--text-muted)"
            }`}
          >
            {(moreOpen || isMoreActive) && (
              <motion.span
                layoutId="admin-mobile-nav-active"
                transition={MOTION_SPRING.toggle}
                className="absolute inset-0 neu-glass-active rounded-xl"
              />
            )}
            <MoreHorizontal className="w-4 h-4 relative z-10 shrink-0" />
            <span className="relative z-10 text-[10px] leading-none">
              Lainnya
            </span>
          </motion.button>
        </div>
      </nav>

      <InstallShortcutModal
        open={installHelpOpen}
        platform={platform}
        onClose={() => setInstallHelpOpen(false)}
      />
    </div>
  );
}
