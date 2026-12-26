import { motion } from "motion/react";
import {
  ArrowUpRight,
  FileText,
  Github,
  Globe,
  Instagram,
  Linkedin,
} from "lucide-react";
import type { ProfileSettings } from "../../shared/types";
import { DICTIONARY, pickLocalized, type Lang } from "../lib/i18n";
import {
  SCROLL_REVEAL_VIEWPORT,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from "../lib/motion";
import { NeumorphicCard } from "../components/NeumorphicCard";
import { MagneticButton } from "../components/MagneticButton";

interface AboutSectionProps {
  profile: ProfileSettings;
  lang: Lang;
}

function getSocialIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes("github")) return Github;
  if (lower.includes("linkedin")) return Linkedin;
  if (lower.includes("instagram")) return Instagram;
  return Globe;
}

export function AboutSection({ profile, lang }: AboutSectionProps) {
  const t = DICTIONARY[lang].about;
  const summaryLong = pickLocalized(
    lang,
    profile.summary_long_id,
    profile.summary_long_en,
  );
  const cvTarget = profile.cv_url || (profile.cv_key ? "/cv" : null);

  return (
    <section
      id="about"
      className="scroll-mt-20 py-8 lg:pt-8 lg:pb-14 lg:min-h-[calc(100vh-5rem)] lg:flex lg:flex-col lg:justify-center"
    >
      <motion.div
        variants={STAGGER_CONTAINER}
        initial="hidden"
        whileInView="visible"
        viewport={SCROLL_REVEAL_VIEWPORT}
      >
        <motion.div variants={STAGGER_ITEM}>
          <NeumorphicCard className="p-5 sm:p-10 lg:p-14 lg:min-h-[72vh] flex flex-col justify-center">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
              {/* Kiri: Tentang Saya & Deskripsi Lengkap */}
              <div className="lg:col-span-7 space-y-4 sm:space-y-6 flex flex-col justify-center">
                <div className="space-y-1.5 sm:space-y-2.5">
                  <span className="font-mono-data text-xs uppercase tracking-widest text-(--accent)">
                    {t.eyebrow}
                  </span>
                  <h2 className="font-display text-2xl sm:text-4xl font-bold">
                    {t.title}
                  </h2>
                </div>

                {summaryLong && (
                  <p className="text-sm sm:text-base lg:text-lg text-(--text-secondary) leading-relaxed whitespace-pre-line">
                    {summaryLong}
                  </p>
                )}
              </div>

              {/* Kanan: Terhubung dengan Saya (list vertikal) + Lihat CV */}
              <div className="lg:col-span-5 pt-6 border-t lg:pt-2 lg:pb-2 lg:border-t-0 lg:border-l lg:pl-8 border-(--border-hairline) flex flex-col justify-center items-center lg:items-start gap-5">
                <div className="space-y-3 max-w-xs w-full">
                  <span className="font-mono-data text-xs uppercase tracking-wider text-(--text-muted) block">
                    {t.connectLabel}
                  </span>
                  <div className="flex flex-col gap-2.5">
                    {profile.social_links.map((link) => {
                      const Icon = getSocialIcon(link.label);
                      return (
                        <a
                          key={`${link.label}-${link.url}`}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="neu-button w-full px-4 py-2.5 text-sm font-mono-data text-(--text-secondary) hover:text-(--text-primary) flex items-center justify-between gap-2"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <Icon className="w-4 h-4 text-(--accent)" />
                            <span>{link.label}</span>
                          </span>
                          <ArrowUpRight className="w-4 h-4 opacity-70" />
                        </a>
                      );
                    })}
                  </div>
                </div>

                {/* Lihat CV (Google Drive Link) — Full-width & Centered */}
                <div className="pt-1 max-w-xs w-full">
                  {cvTarget ? (
                    <MagneticButton
                      href={cvTarget}
                      target="_blank"
                      rel="noopener noreferrer"
                      wrapperClassName="w-full"
                      className="text-(--accent) w-full justify-center"
                    >
                      <FileText className="w-4 h-4" />
                      <span>{t.viewCv}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </MagneticButton>
                  ) : (
                    <span className="neu-card-inset w-full px-4 py-2.5 text-xs font-mono-data text-(--text-muted) flex items-center justify-center gap-2">
                      <FileText className="w-3.5 h-3.5" />
                      {t.cvUnavailable}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </NeumorphicCard>
        </motion.div>
      </motion.div>
    </section>
  );
}
