import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { FolderKanban, MapPin, MessageSquare } from "lucide-react";
import type { Project } from "../../shared/types";
import { publicApi, type PublicProfileBundle } from "../lib/publicApi";
import { DICTIONARY, pickLocalized, type Lang } from "../lib/i18n";
import { STAGGER_CONTAINER, STAGGER_ITEM } from "../lib/motion";
import { NeumorphicCard } from "../components/NeumorphicCard";
import { MagneticButton } from "../components/MagneticButton";
import { RollingNumber } from "../components/RollingNumber";
import { PopOutAvatar } from "./PopOutAvatar";
import { AboutSection } from "./AboutSection";
import { SkillsSection } from "./SkillsSection";
import { ProjectsBento } from "./ProjectsBento";
import { CertificatesSection } from "./CertificatesSection";
import { ServicesSection } from "./ServicesSection";
import { ContactSection } from "./ContactSection";

interface PublicPortfolioPageProps {
  bundle: PublicProfileBundle;
  projects: Project[];
  lang: Lang;
}

export function PublicPortfolioPage({
  bundle,
  projects,
  lang,
}: PublicPortfolioPageProps) {
  const { profile, skills, certifications, services } = bundle;
  const t = DICTIONARY[lang];

  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [activeSkill, setActiveSkill] = useState<string | null>(null);

  const headline = pickLocalized(lang, profile.headline_id, profile.headline_en);
  const summaryShort = pickLocalized(
    lang,
    profile.summary_short_id,
    profile.summary_short_en,
  );

  useEffect(() => {
    document.title = `${profile.full_name} — ${headline}`;
  }, [profile.full_name, headline]);

  const handleSelectSkill = (skillName: string) => {
    setActiveSkill((prev) => (prev === skillName ? null : skillName));
    setSelectedCategory("ALL");
    document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
      {/* 1. HOME (HERO) */}
      <section
        id="home"
        className="scroll-mt-20 pt-10 pb-12 sm:pt-12 lg:pt-8 lg:pb-14 min-h-[calc(100svh-8rem)] lg:min-h-[calc(100vh-5rem)] flex flex-col justify-center"
      >
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-center"
        >
          {/* Left Editorial Identity (Centered on Mobile, Left-aligned on Desktop) */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6 order-2 lg:order-1 text-center lg:text-left">
            <motion.div
              variants={STAGGER_ITEM}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-[11px] sm:text-xs font-mono-data text-(--text-muted)"
            >
              {profile.location && (
                <span className="neu-card-inset px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-(--accent)" />
                  {profile.location}
                </span>
              )}
              <span>PORTFOLIO · {new Date().getFullYear()}</span>
            </motion.div>

            <motion.div variants={STAGGER_ITEM} className="space-y-2 sm:space-y-3">
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.08] tracking-tight">
                {profile.full_name}
              </h1>
              <p className="font-display text-base sm:text-xl font-medium text-(--accent)">
                {headline}
              </p>
            </motion.div>

            <motion.p
              variants={STAGGER_ITEM}
              className="text-xs sm:text-base text-(--text-secondary) leading-relaxed max-w-xl lg:max-w-2xl mx-auto lg:mx-0"
            >
              {summaryShort}
            </motion.p>

            {/* Primary CTAs: View Project & Contact Me */}
            <motion.div
              variants={STAGGER_ITEM}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1"
            >
              <MagneticButton
                onClick={() =>
                  document
                    .querySelector("#projects")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="text-(--accent) px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm"
              >
                <FolderKanban className="w-4 h-4" />
                {t.hero.viewProject}
              </MagneticButton>

              <MagneticButton
                onClick={() =>
                  document
                    .querySelector("#contact")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="text-(--text-primary) px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm"
              >
                <MessageSquare className="w-4 h-4" />
                {t.hero.contactMe}
              </MagneticButton>
            </motion.div>

            {/* Compact Factual Metrics */}
            <motion.div
              variants={STAGGER_ITEM}
              className="grid grid-cols-3 gap-2.5 sm:gap-4 pt-1 sm:pt-3 max-w-md mx-auto lg:mx-0"
            >
              <NeumorphicCard className="p-3 sm:p-4 flex flex-col justify-between gap-1 text-center lg:text-left">
                <RollingNumber
                  value={projects.length}
                  className="text-xl sm:text-2xl font-bold text-(--accent)"
                />
                <span className="text-[10px] sm:text-[11px] text-(--text-muted) leading-snug">
                  {t.hero.metricsProjects}
                </span>
              </NeumorphicCard>

              <NeumorphicCard className="p-3 sm:p-4 flex flex-col justify-between gap-1 text-center lg:text-left">
                <RollingNumber
                  value={skills.length}
                  className="text-xl sm:text-2xl font-bold text-(--text-primary)"
                />
                <span className="text-[10px] sm:text-[11px] text-(--text-muted) leading-snug">
                  {t.hero.metricsSkills}
                </span>
              </NeumorphicCard>

              <NeumorphicCard className="p-3 sm:p-4 flex flex-col justify-between gap-1 text-center lg:text-left">
                <RollingNumber
                  value={certifications.length}
                  className="text-xl sm:text-2xl font-bold text-(--text-primary)"
                />
                <span className="text-[10px] sm:text-[11px] text-(--text-muted) leading-snug">
                  {t.hero.metricsCerts}
                </span>
              </NeumorphicCard>
            </motion.div>
          </div>

          {/* Right Pop-Out Cutout Avatar 2.5D */}
          <motion.div
            variants={STAGGER_ITEM}
            className="lg:col-span-5 order-1 lg:order-2"
          >
            <PopOutAvatar profile={profile} lang={lang} />
          </motion.div>
        </motion.div>
      </section>

      {/* 2. ABOUT ME (Long Bio + GitHub, LinkedIn, Instagram + Lihat CV Drive) */}
      <AboutSection profile={profile} lang={lang} />

      {/* 3. SKILL */}
      <SkillsSection
        skills={skills}
        lang={lang}
        activeSkill={activeSkill}
        onSelectSkill={handleSelectSkill}
      />

      {/* 4. PROJECT */}
      <ProjectsBento
        projects={projects}
        lang={lang}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        activeSkill={activeSkill}
        onClearSkill={() => setActiveSkill(null)}
      />

      {/* 5. SERTIFIKAT */}
      <CertificatesSection certifications={certifications} lang={lang} />

      {/* 6. SERVICES */}
      <ServicesSection services={services} lang={lang} />

      {/* 7. KONTAK */}
      <ContactSection
        lang={lang}
        turnstileSiteKey={bundle.turnstile_site_key}
      />
    </div>
  );
}

export function usePublicPortfolioData() {
  const [bundle, setBundle] = useState<PublicProfileBundle | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([publicApi.getProfileBundle(), publicApi.listProjects()])
      .then(([b, p]) => {
        if (!active) return;
        setBundle(b);
        setProjects(p.projects);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Gagal memuat portofolio");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { bundle, projects, loading, error };
}
