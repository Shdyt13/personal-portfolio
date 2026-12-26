import { motion } from "motion/react";
import type { Skill } from "../../shared/types";
import { DICTIONARY, type Lang } from "../lib/i18n";
import {
  MOTION_PRESS,
  SCROLL_REVEAL_VIEWPORT,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from "../lib/motion";
import { NeumorphicCard } from "../components/NeumorphicCard";

interface SkillsSectionProps {
  skills: Skill[];
  lang: Lang;
  activeSkill: string | null;
  onSelectSkill: (skillName: string) => void;
}

export function SkillsSection({
  skills,
  lang,
  activeSkill,
  onSelectSkill,
}: SkillsSectionProps) {
  const t = DICTIONARY[lang].skills;

  const grouped = skills.reduce<Record<string, Skill[]>>((acc, item) => {
    (acc[item.category] ??= []).push(item);
    return acc;
  }, {});

  const levelTone = (level: Skill["level"]) => {
    if (level === "core") return "text-(--accent) font-semibold";
    if (level === "working") return "text-(--text-primary)";
    return "text-(--text-muted)";
  };

  return (
    <section
      id="skills"
      className="scroll-mt-20 pt-4 pb-6 lg:pt-4 lg:pb-6 lg:min-h-[calc(100vh-5rem)] lg:flex lg:flex-col lg:justify-center space-y-4"
    >
      <div className="space-y-0.5 max-w-2xl">
        <span className="font-mono-data text-xs uppercase tracking-widest text-(--accent)">
          {t.eyebrow}
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold">
          {t.title}
        </h2>
        <p className="text-xs sm:text-sm text-(--text-secondary)">
          {t.subtitle}
        </p>
      </div>

      <motion.div
        variants={STAGGER_CONTAINER}
        initial="hidden"
        whileInView="visible"
        viewport={SCROLL_REVEAL_VIEWPORT}
        className="grid grid-cols-1 md:grid-cols-2 gap-3.5"
      >
        {Object.entries(grouped).map(([category, list]) => (
          <motion.div key={category} variants={STAGGER_ITEM}>
            <NeumorphicCard className="p-3.5 sm:p-4 h-full space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-(--border-hairline)">
                <h3 className="font-display text-sm font-semibold">
                  {category}
                </h3>
                <span className="font-mono-data text-[11px] text-(--text-muted)">
                  {String(list.length).padStart(2, "0")}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {list.map((skill) => {
                  const isSelected =
                    activeSkill?.toLowerCase() === skill.name.toLowerCase();
                  return (
                    <motion.button
                      key={skill.id}
                      type="button"
                      whileTap={MOTION_PRESS}
                      onClick={() => onSelectSkill(skill.name)}
                      className={`grow min-w-36 px-3 py-1.5 rounded-xl text-left cursor-pointer transition-all inline-flex items-center justify-between gap-2 ${
                        isSelected
                          ? "neu-card-inset text-(--accent)"
                          : "neu-button"
                      }`}
                    >
                      <span className="text-xs font-medium truncate">
                        {skill.name}
                      </span>
                      <span
                        className={`font-mono-data text-[9px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-(--bg-surface-subtle) shrink-0 ${levelTone(skill.level)}`}
                      >
                        {t.levels[skill.level]}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </NeumorphicCard>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
