import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { ProfileSettings, Project, Skill } from "../../../shared/types";
import { adminApi } from "../../lib/api";
import { MOTION_PRESS, MOTION_SPRING } from "../../lib/motion";
import { ProfileSummaryTab } from "./ProfileSummaryTab";
import { AvatarStudioTab } from "./AvatarStudioTab";
import { SkillsManagerTab } from "./SkillsManagerTab";
import { FeaturedProjectsTab } from "./FeaturedProjectsTab";

type ProfileTabId = "summary" | "avatar" | "skills" | "featured";

const TABS: { id: ProfileTabId; label: string }[] = [
  { id: "summary", label: "Profil, About Me & CV" },
  { id: "avatar", label: "Foto Transparan (R2)" },
  { id: "skills", label: "Manajemen Skill" },
  { id: "featured", label: "Proyek Unggulan" },
];

export function ProfileAdminPage() {
  const [activeTab, setActiveTab] = useState<ProfileTabId>("summary");
  const [profile, setProfile] = useState<ProfileSettings | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi.getProfile(),
      adminApi.listSkills(),
      adminApi.listProjects(),
    ])
      .then(([p, s, pr]) => {
        if (!active) return;
        setProfile(p.profile);
        setSkills(s.skills);
        setProjects(pr.projects);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Gagal memuat data CMS");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="neu-card p-8 text-sm text-(--text-muted) font-mono-data">
        Memuat konfigurasi profil dari D1...
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="neu-card p-8 text-sm text-(--status-closed)">
        {error || "Profil tidak ditemukan."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono-data text-xs uppercase tracking-widest text-(--text-muted)">
          /admin/profile
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
          Kelola Profil Terpadu
        </h1>
      </div>

      {/* 4-Tab Bar with Spring Indicator */}
      <div className="neu-card-inset p-1.5 flex flex-wrap gap-1.5">
        {TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={MOTION_PRESS}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                isActive
                  ? "text-(--accent) font-semibold"
                  : "text-(--text-secondary) hover:text-(--text-primary)"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="profile-tab-pill"
                  transition={MOTION_SPRING.toggle}
                  className="absolute inset-0 neu-button rounded-xl z-0"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </motion.button>
          );
        })}
      </div>

      {activeTab === "summary" && (
        <ProfileSummaryTab profile={profile} onProfileUpdated={setProfile} />
      )}
      {activeTab === "avatar" && (
        <AvatarStudioTab profile={profile} onProfileUpdated={setProfile} />
      )}
      {activeTab === "skills" && (
        <SkillsManagerTab skills={skills} onSkillsChanged={setSkills} />
      )}
      {activeTab === "featured" && (
        <FeaturedProjectsTab
          projects={projects}
          onProjectsChanged={setProjects}
        />
      )}
    </div>
  );
}
