import {
  ArrowUpRight,
  FileText,
  Github,
  Globe,
  Instagram,
  Linkedin,
  MapPin,
} from "lucide-react";
import type { ProfileSettings } from "../../shared/types";
import type { Lang } from "../lib/i18n";
import { navigate } from "../lib/router";

interface PublicFooterProps {
  profile?: ProfileSettings;
  lang: Lang;
  isHome: boolean;
}

function getSocialIcon(label: string, url: string) {
  const key = `${label} ${url}`.toLowerCase();
  if (key.includes("github")) return Github;
  if (key.includes("linkedin")) return Linkedin;
  if (key.includes("instagram")) return Instagram;
  return Globe;
}

export function PublicFooter({ profile, lang, isHome }: PublicFooterProps) {
  const name = profile?.full_name || "Sapar Hidayat. S";
  const headline =
    lang === "en"
      ? profile?.headline_en || profile?.headline_id || "Software Engineer"
      : profile?.headline_id || "Software Engineer";
  const location = profile?.location || "Indonesia";
  const socialLinks = profile?.social_links || [];

  const navLinks = [
    { id: "home", label: lang === "en" ? "Home" : "Home" },
    { id: "about", label: lang === "en" ? "About" : "About" },
    { id: "skills", label: lang === "en" ? "Skills" : "Skill" },
    { id: "projects", label: lang === "en" ? "Projects" : "Project" },
    { id: "certificates", label: lang === "en" ? "Certificates" : "Sertifikat" },
    { id: "services", label: lang === "en" ? "Services" : "Services" },
    { id: "contact", label: lang === "en" ? "Contact" : "Kontak" },
  ];

  const handleSectionNav = (sectionId: string) => {
    if (!isHome) {
      navigate("/");
      setTimeout(() => {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: "smooth" });
      }, 140);
      return;
    }
    if (sectionId === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="relative z-10 mt-16 border-t border-(--border-hairline) bg-(--bg-surface)/95 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-24 md:pb-10 space-y-10">
        {/* Top 3-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
          {/* Col 1: Brand & Bio */}
          <div className="md:col-span-5 space-y-3.5">
            <div className="space-y-1.5">
              <p className="font-mono-data text-[10px] uppercase tracking-widest text-(--accent)">
                PORTFOLIO · {new Date().getFullYear()}
              </p>
              <h2 className="font-display text-xl font-bold tracking-tight text-(--text-primary)">
                {name}
              </h2>
            </div>
            <p className="text-sm text-(--text-secondary) leading-relaxed max-w-sm">
              {headline}
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono-data text-(--text-muted) pt-1">
              <MapPin className="w-3.5 h-3.5 text-(--accent)" />
              <span>{location}</span>
            </div>
          </div>

          {/* Col 2: Quick Navigation */}
          <div className="md:col-span-3 space-y-3.5">
            <h3 className="font-mono-data text-[11px] uppercase tracking-widest text-(--text-muted)">
              {lang === "en" ? "Navigation" : "Navigasi"}
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {navLinks.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSectionNav(item.id)}
                    className="text-sm text-(--text-secondary) hover:text-(--accent) transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Social Media & CV */}
          <div className="md:col-span-4 space-y-3.5">
            <h3 className="font-mono-data text-[11px] uppercase tracking-widest text-(--text-muted)">
              {lang === "en" ? "Connect & Social Media" : "Sosial Media & Tautan"}
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {socialLinks.map((link) => {
                const Icon = getSocialIcon(link.label, link.url);
                return (
                  <a
                    key={`${link.label}-${link.url}`}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="neu-button w-full px-3.5 py-2.5 text-xs font-medium text-(--text-primary) hover:text-(--accent) flex items-center justify-between gap-2"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <Icon className="w-3.5 h-3.5 text-(--accent) shrink-0" />
                      <span className="truncate">{link.label}</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-(--text-muted) shrink-0" />
                  </a>
                );
              })}

              {profile?.cv_url && (
                <a
                  href="/cv"
                  target="_blank"
                  rel="noreferrer"
                  className="neu-button w-full px-3.5 py-2.5 text-xs font-semibold text-(--accent) flex items-center justify-between gap-2"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {lang === "en" ? "View CV" : "Lihat CV"}
                    </span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              )}
            </div>
            <p className="text-xs text-(--text-muted) leading-relaxed pt-1">
              {lang === "en"
                ? "Open for software engineering collaboration, technical consulting, and freelance web/AI projects."
                : "Terbuka untuk kolaborasi pengembangan perangkat lunak, konsultasi teknis, serta proyek web & AI."}
            </p>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 border-t border-(--border-hairline) flex items-center justify-center sm:justify-between gap-3 text-xs text-(--text-muted)">
          <p className="font-mono-data text-center sm:text-left">
            © {new Date().getFullYear()} {name}.{" "}
            {lang === "en" ? "All rights reserved." : "Seluruh hak cipta dilindungi."}
          </p>
        </div>
      </div>
    </footer>
  );
}
