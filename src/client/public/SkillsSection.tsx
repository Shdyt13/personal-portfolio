import { useMemo, useState } from "react";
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

type LevelFilter = "all" | Skill["level"];

export function SkillsSection({
  skills,
  lang,
  activeSkill,
  onSelectSkill,
}: SkillsSectionProps) {
  const t = DICTIONARY[lang].skills;
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("all");

  const counts = useMemo(() => {
    let core = 0;
    let working = 0;
    let exploring = 0;
    for (const s of skills) {
      if (s.level === "core") core += 1;
      else if (s.level === "working") working += 1;
      else exploring += 1;
    }
    return { all: skills.length, core, working, exploring };
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (levelFilter === "all") return skills;
    return skills.filter((s) => s.level === levelFilter);
  }, [skills, levelFilter]);

  const grouped = useMemo(() => {
    return filteredSkills.reduce<Record<string, Skill[]>>((acc, item) => {
      (acc[item.category] ??= []).push(item);
      return acc;
    }, {});
  }, [filteredSkills]);

  const filterOptions: { id: LevelFilter; label: string; count: number }[] = [
    { id: "all", label: lang === "en" ? "All" : "Semua", count: counts.all },
    { id: "core", label: "Core", count: counts.core },
    { id: "working", label: "Working", count: counts.working },
    { id: "exploring", label: "Exploring", count: counts.exploring },
  ];

  const badgeStyle = (level: Skill["level"]) => {
    if (level === "core") {
      return {
        pill: "bg-blue-600/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 border-blue-600/25 dark:border-blue-400/30",
        dot: "bg-blue-600 dark:bg-blue-400",
      };
    }
    if (level === "working") {
      return {
        pill: "bg-slate-700/10 text-slate-700 dark:bg-slate-400/15 dark:text-slate-200 border-slate-600/20 dark:border-slate-400/25",
        dot: "bg-slate-600 dark:bg-slate-300",
      };
    }
    return {
      pill: "bg-amber-600/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border-amber-600/30 dark:border-amber-400/35",
      dot: "bg-amber-600 dark:bg-amber-400",
    };
  };

  return (
    <section
      id="skills"
      className="scroll-mt-20 pt-4 pb-6 lg:pt-4 lg:pb-6 lg:min-h-[calc(100vh-5rem)] lg:flex lg:flex-col lg:justify-center space-y-5"
    >
      {/* Header + Level Filter Pills */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <span className="font-mono-data text-xs uppercase tracking-widest text-(--accent)">
            {t.eyebrow}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            {t.title}
          </h2>
          <p className="text-xs sm:text-sm text-(--text-secondary) leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={lang === "en" ? "Filter skills by level" : "Filter skill berdasarkan level"}
          className="flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto py-1 -my-1"
        >
          {filterOptions.map((opt) => {
            const active = levelFilter === opt.id;
            return (
              <motion.button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                whileTap={MOTION_PRESS}
                onClick={() => setLevelFilter(opt.id)}
                className={`px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? "bg-(--accent) text-white shadow-sm border border-transparent font-semibold"
                    : "neu-button text-(--text-secondary) hover:text-(--text-primary)"
                }`}
              >
                {opt.label} ({opt.count})
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Category Cards Grid */}
      <motion.div
        key={levelFilter}
        variants={STAGGER_CONTAINER}
        initial="hidden"
        whileInView="visible"
        viewport={SCROLL_REVEAL_VIEWPORT}
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
      >
        {Object.entries(grouped).map(([category, list]) => {
          const gridCols =
            list.length === 1
              ? "grid-cols-1"
              : list.length === 2
                ? "grid-cols-2"
                : "grid-cols-2 xl:grid-cols-3";

          return (
            <motion.div key={category} variants={STAGGER_ITEM}>
              <NeumorphicCard className="p-4 sm:p-5 h-full flex flex-col gap-3.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-(--border-hairline)">
                  <h3 className="font-display text-sm sm:text-base font-semibold tracking-tight">
                    {category}
                  </h3>
                  <span className="font-mono-data text-[11px] text-(--text-muted)">
                    {String(list.length).padStart(2, "0")} Skills
                  </span>
                </div>

                <div className={`grid ${gridCols} gap-2 sm:gap-2.5`}>
                  {list.map((skill) => {
                    const isSelected =
                      activeSkill?.toLowerCase() === skill.name.toLowerCase();
                    const isLongName = skill.name.length > 20;
                    const tone = badgeStyle(skill.level);

                    return (
                      <motion.button
                        key={skill.id}
                        type="button"
                        whileTap={MOTION_PRESS}
                        onClick={() => onSelectSkill(skill.name)}
                        title={skill.name}
                        className={`px-3 py-2 rounded-xl text-left cursor-pointer transition-all flex items-center justify-between gap-2 border ${
                          isLongName ? "col-span-full" : ""
                        } ${
                          isSelected
                            ? "neu-card-inset border-(--accent) text-(--accent)"
                            : "bg-(--bg-surface-subtle)/70 hover:bg-(--bg-surface-subtle) border-(--border-hairline) hover:border-(--accent)/45 text-(--text-primary)"
                        }`}
                      >
                        <span className="text-xs font-medium truncate">
                          {skill.name}
                        </span>
                        <span
                          className={`font-mono-data text-[9px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md border shrink-0 inline-flex items-center gap-1 ${tone.pill}`}
                        >
                          <span
                            className={`hidden sm:inline-block w-1.5 h-1.5 rounded-full ${tone.dot}`}
                            aria-hidden="true"
                          />
                          {t.levels[skill.level]}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </NeumorphicCard>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
