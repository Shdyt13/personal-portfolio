import { motion } from "motion/react";
import { ArrowUpRight, Layers } from "lucide-react";
import type { ServiceItem } from "../../shared/types";
import { DICTIONARY, pickLocalized, type Lang } from "../lib/i18n";
import {
  SCROLL_REVEAL_VIEWPORT,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from "../lib/motion";
import { NeumorphicCard } from "../components/NeumorphicCard";

interface ServicesSectionProps {
  services: ServiceItem[];
  lang: Lang;
}

export function ServicesSection({ services, lang }: ServicesSectionProps) {
  const t = DICTIONARY[lang].services;

  return (
    <section
      id="services"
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

      {services.length > 0 ? (
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={SCROLL_REVEAL_VIEWPORT}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {services.map((service) => {
            const title = pickLocalized(lang, service.title_id, service.title_en);
            const summary = pickLocalized(
              lang,
              service.summary_id,
              service.summary_en,
            );
            const visibleItems = service.deliverables.slice(0, 4);
            const overflow = Math.max(0, service.deliverables.length - 4);

            return (
              <motion.div key={service.id} variants={STAGGER_ITEM}>
                <NeumorphicCard
                  interactive
                  className="p-5 h-full flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="pill-emerald px-2.5 py-0.5 text-[11px] font-medium inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        Available
                      </span>
                      {service.category && (
                        <span className="font-mono-data text-[11px] text-(--text-muted)">
                          {service.category}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display text-lg font-bold leading-snug text-(--text-primary)">
                        {title}
                      </h3>
                      <p className="text-sm text-(--text-secondary) leading-relaxed">
                        {summary}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 pt-3 border-t border-(--border-hairline)">
                    {visibleItems.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap gap-1.5">
                          {visibleItems.map((item) => (
                            <span
                              key={item}
                              className="tech-chip px-2.5 py-1 font-mono-data text-[11px] leading-none"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                        {overflow > 0 && (
                          <span className="font-mono-data text-[11px] text-(--text-muted) block pl-0.5">
                            +{overflow}
                          </span>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        document
                          .querySelector("#contact")
                          ?.scrollIntoView({ behavior: "smooth" })
                      }
                      className="text-xs font-medium text-(--accent) hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>{t.discuss}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </NeumorphicCard>
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        <NeumorphicCard inset className="p-8 text-center text-sm text-(--text-muted)">
          {t.empty}
        </NeumorphicCard>
      )}
    </section>
  );
}
