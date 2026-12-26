import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { DICTIONARY, type Lang } from "./lib/i18n";
import { navigate, usePathname } from "./lib/router";
import { authApi } from "./lib/api";
import { AdminLayout, type AdminSection } from "./admin/AdminLayout";
import { AdminLoginPage } from "./admin/AdminLoginPage";
import { ProfileAdminPage } from "./admin/profile/ProfileAdminPage";
import { ProjectsAdminPage } from "./admin/projects/ProjectsAdminPage";
import { CertificatesAdminPage } from "./admin/certificates/CertificatesAdminPage";
import { ServicesAdminPage } from "./admin/services/ServicesAdminPage";
import { MediaAdminPage } from "./admin/media/MediaAdminPage";
import { MessagesAdminPage } from "./admin/messages/MessagesAdminPage";
import { BackToTopButton, PublicNavbar } from "./public/PublicNavbar";
import { PublicFooter } from "./public/PublicFooter";
import {
  PublicPortfolioPage,
  usePublicPortfolioData,
} from "./public/PublicPortfolioPage";
import { ProjectDetailPage } from "./public/ProjectDetailPage";
import { NeumorphicCard } from "./components/NeumorphicCard";
import { ToastProvider } from "./components/ToastProvider";
import { GeometricLayeredBg } from "./components/GeometricLayeredBg";

function resolveAdminSection(pathname: string): AdminSection | null {
  if (pathname === "/admin" || pathname === "/admin/") return "profile";
  if (pathname === "/admin/login" || pathname === "/admin/login/") return "profile";
  if (pathname.startsWith("/admin/profile")) return "profile";
  if (pathname.startsWith("/admin/projects")) return "projects";
  if (pathname.startsWith("/admin/certificates")) return "certificates";
  if (pathname.startsWith("/admin/services")) return "services";
  if (pathname.startsWith("/admin/media")) return "media";
  if (pathname.startsWith("/admin/messages")) return "messages";
  return null;
}

function AdminApp({
  activeSection,
  pathname,
  dark,
  onToggleDark,
}: {
  activeSection: AdminSection;
  pathname: string;
  dark: boolean;
  onToggleDark: () => void;
}) {
  const [authState, setAuthState] = useState<
    | { status: "checking" }
    | { status: "unauthenticated" }
    | { status: "authenticated"; email: string }
  >({ status: "checking" });

  useEffect(() => {
    let active = true;
    authApi
      .me()
      .then((res) => {
        if (!active) return;
        if (res.authenticated) {
          setAuthState({ status: "authenticated", email: res.email || "admin" });
          if (pathname === "/admin/login" || pathname === "/admin/login/") {
            navigate("/admin/profile");
          }
        } else {
          setAuthState({ status: "unauthenticated" });
        }
      })
      .catch(() => {
        if (active) setAuthState({ status: "unauthenticated" });
      });

    const handleUnauthorized = () => {
      setAuthState({ status: "unauthenticated" });
    };
    window.addEventListener("admin:unauthorized", handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener("admin:unauthorized", handleUnauthorized);
    };
  }, [pathname]);

  const handleLogout = async () => {
    await authApi.logout().catch(() => null);
    setAuthState({ status: "unauthenticated" });
    navigate("/admin/login");
  };

  if (authState.status === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <NeumorphicCard className="px-6 py-5 text-xs font-mono-data text-(--text-muted)">
          Memverifikasi sesi admin...
        </NeumorphicCard>
      </div>
    );
  }

  if (authState.status === "unauthenticated") {
    return (
      <AdminLoginPage
        dark={dark}
        onToggleDark={onToggleDark}
        onLoginSuccess={(email) => {
          setAuthState({ status: "authenticated", email });
          if (pathname === "/admin/login" || pathname === "/admin/login/") {
            navigate("/admin/profile");
          }
        }}
      />
    );
  }

  return (
    <AdminLayout
      activeSection={activeSection}
      adminEmail={authState.email}
      onLogout={handleLogout}
      dark={dark}
      onToggleDark={onToggleDark}
    >
      {activeSection === "profile" && <ProfileAdminPage />}
      {activeSection === "projects" && <ProjectsAdminPage />}
      {activeSection === "certificates" && <CertificatesAdminPage />}
      {activeSection === "services" && <ServicesAdminPage />}
      {activeSection === "media" && <MediaAdminPage />}
      {activeSection === "messages" && <MessagesAdminPage />}
    </AdminLayout>
  );
}

function resolveProjectSlug(pathname: string): string | null {
  const match = pathname.match(/^\/projects\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function PublicApp({
  pathname,
  dark,
  onToggleDark,
}: {
  pathname: string;
  dark: boolean;
  onToggleDark: () => void;
}) {
  const [lang, setLang] = useState<Lang>(() => {
    if (typeof window === "undefined") return "id";
    return localStorage.getItem("lang") === "en" ? "en" : "id";
  });

  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const { bundle, projects, loading, error } = usePublicPortfolioData();
  const projectSlug = resolveProjectSlug(pathname);
  const t = DICTIONARY[lang];

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar
        brandName={bundle?.profile.full_name || "Portfolio"}
        lang={lang}
        onChangeLang={setLang}
        dark={dark}
        onToggleDark={onToggleDark}
        isHome={!projectSlug}
      />

      <main className="flex-1">
        {projectSlug ? (
          <ProjectDetailPage slug={projectSlug} lang={lang} />
        ) : loading ? (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
            <NeumorphicCard className="p-10 text-xs font-mono-data text-(--text-muted)">
              Memuat portofolio dari Cloudflare Edge...
            </NeumorphicCard>
          </div>
        ) : error || !bundle ? (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
            <NeumorphicCard className="p-8 space-y-3">
              <p className="text-sm text-(--status-closed)">
                {error || "Profil belum tersedia."}
              </p>
              <button
                type="button"
                onClick={() => navigate("/admin/profile")}
                className="neu-button px-4 py-2 text-xs font-semibold text-(--accent) cursor-pointer"
              >
                Buka Studio Admin
              </button>
            </NeumorphicCard>
          </div>
        ) : (
          <PublicPortfolioPage
            bundle={bundle}
            projects={projects}
            lang={lang}
          />
        )}
      </main>

      <PublicFooter
        profile={bundle?.profile}
        lang={lang}
        isHome={!projectSlug}
      />

      <BackToTopButton label={t.footer.backToTop} />
    </div>
  );
}

export function App() {
  const pathname = usePathname();
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  const adminSection = resolveAdminSection(pathname);

  if (adminSection) {
    return (
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <GeometricLayeredBg />
          <AdminApp
            activeSection={adminSection}
            pathname={pathname}
            dark={dark}
            onToggleDark={() => setDark((v) => !v)}
          />
        </ToastProvider>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <GeometricLayeredBg />
        <PublicApp
          pathname={pathname}
          dark={dark}
          onToggleDark={() => setDark((v) => !v)}
        />
      </ToastProvider>
    </MotionConfig>
  );
}
