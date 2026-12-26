import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUp,
  Award,
  Code2,
  FolderKanban,
  Home,
  Layers,
  Mail,
  Moon,
  MoreHorizontal,
  Sun,
  User,
} from "lucide-react";
import { DICTIONARY, type Lang } from "../lib/i18n";
import {
  EASE_OUT_EXPO,
  MOTION_DURATION,
  MOTION_PRESS,
  MOTION_SPRING,
} from "../lib/motion";
import { navigate } from "../lib/router";

interface PublicNavbarProps {
  brandName: string;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  dark: boolean;
  onToggleDark: () => void;
  isHome: boolean;
}

export function PublicNavbar({
  brandName,
  lang,
  onChangeLang,
  dark,
  onToggleDark,
  isHome,
}: PublicNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("#home");
  const [moreOpen, setMoreOpen] = useState(false);
  const isManualScrollingRef = useRef<boolean>(false);
  const scrollIdleTimerRef = useRef<number | null>(null);
  const maxLockTimerRef = useRef<number | null>(null);
  const t = DICTIONARY[lang];

  const navLinks = [
    { href: "#home", label: t.nav.home, icon: Home },
    { href: "#about", label: t.nav.about, icon: User },
    { href: "#skills", label: t.nav.skills, icon: Code2 },
    { href: "#projects", label: t.nav.projects, icon: FolderKanban },
    { href: "#certificates", label: t.nav.certificates, icon: Award },
    { href: "#services", label: t.nav.services, icon: Layers },
    { href: "#contact", label: t.nav.contact, icon: Mail },
  ];

  const primaryMobileLinks = [
    navLinks[0], // Home
    navLinks[1], // About
    navLinks[3], // Project
    navLinks[6], // Contact
  ];
  const secondaryMobileLinks = [
    navLinks[2], // Skill
    navLinks[4], // Sertifikat
    navLinks[5], // Services
  ];
  const isMoreActive = secondaryMobileLinks.some(
    (item) => item.href === activeSection,
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) {
      setActiveSection("#projects");
      return;
    }

    const sectionIds = [
      "home",
      "about",
      "skills",
      "projects",
      "certificates",
      "services",
      "contact",
    ];

    let rafId = 0;

    const releaseManualLock = () => {
      isManualScrollingRef.current = false;
      if (scrollIdleTimerRef.current) {
        window.clearTimeout(scrollIdleTimerRef.current);
        scrollIdleTimerRef.current = null;
      }
      if (maxLockTimerRef.current) {
        window.clearTimeout(maxLockTimerRef.current);
        maxLockTimerRef.current = null;
      }
    };

    const updateActiveFromScroll = () => {
      rafId = 0;
      if (isManualScrollingRef.current) {
        if (scrollIdleTimerRef.current) {
          window.clearTimeout(scrollIdleTimerRef.current);
        }
        scrollIdleTimerRef.current = window.setTimeout(releaseManualLock, 180);
        return;
      }

      const docEl = document.documentElement;
      const scrollBottom = window.scrollY + window.innerHeight;
      if (scrollBottom >= docEl.scrollHeight - 48) {
        setActiveSection("#contact");
        return;
      }

      // Deterministic trigger line just below the sticky navbar
      const triggerLine = 150;
      let current = "#home";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerLine) {
          current = `#${id}`;
        }
      }
      setActiveSection(current);
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateActiveFromScroll);
    };

    updateActiveFromScroll();
    const initTimer = window.setTimeout(updateActiveFromScroll, 450);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    window.addEventListener("scrollend", releaseManualLock, { passive: true });

    return () => {
      window.clearTimeout(initTimer);
      releaseManualLock();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scrollend", releaseManualLock);
    };
  }, [isHome]);

  const handleNavClick = (href: string) => {
    setMoreOpen(false);
    setActiveSection(href);
    isManualScrollingRef.current = true;
    if (scrollIdleTimerRef.current) window.clearTimeout(scrollIdleTimerRef.current);
    if (maxLockTimerRef.current) window.clearTimeout(maxLockTimerRef.current);
    // Safety release in case already at target (no scroll events fired) or very long scroll
    scrollIdleTimerRef.current = window.setTimeout(() => {
      isManualScrollingRef.current = false;
    }, 320);
    maxLockTimerRef.current = window.setTimeout(() => {
      isManualScrollingRef.current = false;
    }, 2600);

    if (!isHome) {
      navigate("/");
      setTimeout(() => {
        if (href === "#home") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
        }
      }, 120);
      return;
    }
    if (href === "#home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Top Bar (Desktop full nav + Mobile compact brand & theme/lang controls) */}
      <header
        className={`sticky top-0 left-0 right-0 z-40 w-full border-b border-(--border-hairline) bg-(--bg-surface)/80 backdrop-blur-md transition-all duration-300 ${
          scrolled
            ? "shadow-[0_4px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_6px_18px_rgba(2,6,16,0.38)]"
            : ""
        }`}
      >
        <div
          className={`max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 transition-all duration-300 ${
            scrolled ? "py-3 md:py-3.5" : "py-3.5 md:py-5"
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavClick("#home")}
            className="font-display text-sm sm:text-base md:text-lg font-bold tracking-tight text-left cursor-pointer truncate"
          >
            {brandName}
          </button>

          {/* Desktop & Tablet Navigation with Active Section Pill */}
          <nav className="hidden md:flex items-center gap-0.5 lg:gap-1">
            {navLinks.map((item) => {
              const isActive = activeSection === item.href;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleNavClick(item.href)}
                  className={`relative px-2.5 lg:px-3.5 py-2 rounded-xl text-xs lg:text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "text-(--accent) font-semibold"
                      : "text-(--text-secondary) hover:text-(--text-primary)"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="public-nav-active"
                      transition={MOTION_SPRING.toggle}
                      className="absolute inset-0 neu-glass-active rounded-xl"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: ID|EN Spring Toggle + Dark Mode */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="neu-card-inset p-1 inline-flex items-center gap-0.5 rounded-xl!"
              role="group"
              aria-label="Language switcher"
            >
              {(["id", "en"] as const).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLang(code)}
                    className={`relative px-2.5 py-1 text-[11px] font-mono-data uppercase cursor-pointer rounded-[9px] transition-colors ${
                      active
                        ? "text-(--accent) font-semibold"
                        : "text-(--text-muted)"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="public-lang-pill"
                        transition={MOTION_SPRING.toggle}
                        className="absolute inset-0 neu-button rounded-[9px]!"
                      />
                    )}
                    <span className="relative z-10">{code}</span>
                  </button>
                );
              })}
            </div>

            <motion.button
              type="button"
              whileTap={MOTION_PRESS}
              onClick={onToggleDark}
              aria-label="Toggle tema"
              className="neu-button p-2 cursor-pointer"
            >
              {dark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Mobile "Lainnya" Popover Menu (< md) */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <div
              onClick={() => setMoreOpen(false)}
              className="md:hidden fixed inset-0 z-30"
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: MOTION_DURATION.fast, ease: EASE_OUT_EXPO }}
              style={{ transformOrigin: "bottom right" }}
              className="md:hidden fixed bottom-19 right-3 z-40 w-48 neu-card p-2 space-y-1"
            >
              {secondaryMobileLinks.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.href;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleNavClick(item.href)}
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
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation Bar (< md) — 4 Primary + Lainnya (···) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-(--border-hairline) bg-(--bg-surface)/92 backdrop-blur-md shadow-[0_-4px_18px_rgba(2,6,16,0.16)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 gap-1 px-2 py-1.5">
          {primaryMobileLinks.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.href && !moreOpen;
            return (
              <motion.button
                key={item.href}
                type="button"
                whileTap={MOTION_PRESS}
                onClick={() => handleNavClick(item.href)}
                className={`relative flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl cursor-pointer transition-colors ${
                  isActive
                    ? "text-(--accent) font-semibold"
                    : "text-(--text-muted)"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-bottom-nav-active"
                    transition={MOTION_SPRING.toggle}
                    className="absolute inset-0 neu-glass-active rounded-xl"
                  />
                )}
                <Icon className="w-4 h-4 relative z-10 shrink-0" />
                <span className="relative z-10 text-[10px] leading-none truncate max-w-full">
                  {item.label}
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
                layoutId="mobile-bottom-nav-active"
                transition={MOTION_SPRING.toggle}
                className="absolute inset-0 neu-glass-active rounded-xl"
              />
            )}
            <MoreHorizontal className="w-4 h-4 relative z-10 shrink-0" />
            <span className="relative z-10 text-[10px] leading-none">
              {lang === "id" ? "Lainnya" : "More"}
            </span>
          </motion.button>
        </div>
      </nav>
    </>
  );
}

export function BackToTopButton({ label }: { label: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.92 }}
          whileTap={MOTION_PRESS}
          transition={{ duration: MOTION_DURATION.fast, ease: EASE_OUT_EXPO }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label={label}
          title={label}
          className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 neu-button rounded-full! p-3 md:p-3.5 text-(--accent) cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
