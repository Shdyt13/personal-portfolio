import { motion } from "motion/react";
import { ArrowUpRight, Award } from "lucide-react";
import type { Certification } from "../../shared/types";
import { DICTIONARY, type Lang } from "../lib/i18n";
import {
  SCROLL_REVEAL_VIEWPORT,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from "../lib/motion";
import { NeumorphicCard } from "../components/NeumorphicCard";

interface CertificatesSectionProps {
  certifications: Certification[];
  lang: Lang;
}

export function CertificatesSection({
  certifications,
  lang,
}: CertificatesSectionProps) {
  const t = DICTIONARY[lang].certificates;

  return (
    <section
      id="certificates"
      className="scroll-mt-20 py-8 lg:pt-8 lg:pb-14 lg:min-h-[calc(100vh-5rem)] space-y-5"
    >
      <div className="space-y-2 max-w-2xl">
        <span className="font-mono-data text-xs uppercase tracking-widest text-(--accent)">
          {t.eyebrow}
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold">
          {t.title}
        </h2>
        <p className="text-sm text-(--text-secondary) leading-relaxed">
          {t.subtitle}
        </p>
      </div>

      {certifications.length > 0 ? (
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={SCROLL_REVEAL_VIEWPORT}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {certifications.map((cert) => (
            <motion.div key={cert.id} variants={STAGGER_ITEM}>
              <NeumorphicCard
                interactive
                className="p-5 h-full flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="pill-blue px-2.5 py-0.5 text-[11px] font-medium inline-flex items-center gap-1.5">
                      <Award className="w-3 h-3" />
                      {cert.issuer}
                    </span>
                    <span className="font-mono-data text-[11px] text-(--text-muted)">
                      {cert.issued_date}
                    </span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold leading-snug text-(--text-primary)">
                    {cert.title}
                  </h3>

                  {cert.credential_id && (
                    <span className="tech-chip inline-block px-2.5 py-1 font-mono-data text-[11px]">
                      ID: {cert.credential_id}
                    </span>
                  )}
                </div>

                {cert.credential_url && (
                  <div className="pt-3 border-t border-(--border-hairline)">
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-(--accent) hover:underline inline-flex items-center gap-1.5"
                    >
                      <span>{t.verifyCred}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </NeumorphicCard>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <NeumorphicCard inset className="p-8 text-center text-sm text-(--text-muted)">
          {t.empty}
        </NeumorphicCard>
      )}
    </section>
  );
}
