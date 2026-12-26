export type Lang = "id" | "en";

export const DICTIONARY = {
  id: {
    nav: {
      home: "Home",
      about: "About",
      skills: "Skill",
      projects: "Project",
      certificates: "Sertifikat",
      services: "Services",
      contact: "Kontak",
    },
    status: {
      open: "Terbuka untuk Peluang",
      limited: "Ketersediaan Terbatas",
      closed: "Tidak Tersedia",
      hidden: "",
    },
    hero: {
      viewProject: "View Project",
      contactMe: "Contact Me",
      metricsProjects: "Proyek Tayang",
      metricsSkills: "Teknologi Aktif",
      metricsCerts: "Sertifikat",
    },
    about: {
      eyebrow: "01 / ABOUT ME",
      title: "Tentang Saya",
      viewCv: "Lihat CV",
      cvUnavailable: "Link CV belum diatur",
      connectLabel: "Terhubung dengan Saya",
    },
    skills: {
      eyebrow: "02 / KAPABILITAS TEKNIS",
      title: "Peta Skill & Teknologi",
      subtitle:
        "Teknologi yang digunakan dalam pengembangan proyek — klik salah satu skill untuk menyaring proyek terkait.",
      levels: {
        core: "Core",
        working: "Working",
        exploring: "Exploring",
      },
    },
    projects: {
      eyebrow: "03 / REKAM JEJAK SISTEM",
      title: "Proyek & Studi Kasus",
      subtitle:
        "Pilihan arsitektur sistem, aplikasi web, dan proyek yang telah saya kembangkan.",
      allCategories: "Semua",
      clearSkill: "Hapus filter skill",
      featured: "Unggulan",
      readCaseStudy: "Baca Studi Kasus",
      demo: "Demo",
      repo: "GitHub",
      empty: "Belum ada proyek yang cocok dengan filter ini.",
      backToPortfolio: "Kembali ke Portofolio",
    },
    certificates: {
      eyebrow: "04 / PENCAPAIAN & KREDENSIAL",
      title: "Sertifikat",
      subtitle:
        "Sertifikasi kompetensi dan kredensial profesional yang telah saya raih.",
      verifyCred: "Lihat Kredensial",
      empty: "Belum ada sertifikat yang ditampilkan.",
    },
    services: {
      eyebrow: "05 / LAYANAN",
      title: "Services",
      subtitle:
        "Layanan pengembangan dan kolaborasi teknis yang saya sediakan.",
      discuss: "Diskusikan Layanan",
      empty: "Belum ada layanan yang ditampilkan.",
    },
    contact: {
      eyebrow: "06 / KONTAK",
      title: "Kirim Pesan",
      subtitle:
        "Pesan dari formulir ini akan diteruskan langsung ke email saya. Terbuka untuk diskusi proyek, kolaborasi, maupun peluang kerja.",
      name: "Nama Lengkap",
      email: "Alamat Email",
      topic: "Topik",
      message: "Pesan",
      messagePlaceholder:
        "Ceritakan kebutuhan proyek, kolaborasi, atau peluang yang ingin didiskusikan...",
      send: "Kirim Pesan",
      sending: "Mengirim...",
      sent: "Pesan Terkirim",
      failed: "Gagal Mengirim",
    },
    footer: {
      rights: "Dibangun di atas Cloudflare Edge (Workers, D1, R2).",
      backToTop: "Ke Atas",
    },
  },
  en: {
    nav: {
      home: "Home",
      about: "About",
      skills: "Skill",
      projects: "Project",
      certificates: "Certificates",
      services: "Services",
      contact: "Contact",
    },
    status: {
      open: "Open to Work",
      limited: "Limited Availability",
      closed: "Not Available",
      hidden: "",
    },
    hero: {
      viewProject: "View Project",
      contactMe: "Contact Me",
      metricsProjects: "Published Projects",
      metricsSkills: "Active Stack",
      metricsCerts: "Certificates",
    },
    about: {
      eyebrow: "01 / ABOUT ME",
      title: "About Me",
      viewCv: "View CV",
      cvUnavailable: "CV link not set",
      connectLabel: "Connect with Me",
    },
    skills: {
      eyebrow: "02 / TECHNICAL CAPABILITIES",
      title: "Skills & Technologies",
      subtitle:
        "Technologies used across my projects — click any skill to filter related projects.",
      levels: {
        core: "Core",
        working: "Working",
        exploring: "Exploring",
      },
    },
    projects: {
      eyebrow: "03 / ENGINEERING TRACK RECORD",
      title: "Projects & Case Studies",
      subtitle:
        "Selected web systems, edge architectures, and applications I have built.",
      allCategories: "All",
      clearSkill: "Clear skill filter",
      featured: "Featured",
      readCaseStudy: "Read Case Study",
      demo: "Live Demo",
      repo: "GitHub",
      empty: "No projects match the selected filter.",
      backToPortfolio: "Back to Portfolio",
    },
    certificates: {
      eyebrow: "04 / ACHIEVEMENTS & CREDENTIALS",
      title: "Certificates",
      subtitle:
        "Verified certifications and professional credentials I have earned.",
      verifyCred: "View Credential",
      empty: "No certificates published yet.",
    },
    services: {
      eyebrow: "05 / SERVICES",
      title: "Services",
      subtitle:
        "Engineering and technical collaboration services I provide.",
      discuss: "Discuss Service",
      empty: "No services published yet.",
    },
    contact: {
      eyebrow: "06 / CONTACT",
      title: "Send a Message",
      subtitle:
        "Messages submitted here are delivered directly to my email. Open to projects, collaborations, and engineering roles.",
      name: "Full Name",
      email: "Email Address",
      topic: "Topic",
      message: "Message",
      messagePlaceholder:
        "Share brief context about the project, collaboration, or opportunity...",
      send: "Send Message",
      sending: "Sending...",
      sent: "Message Sent",
      failed: "Failed to Send",
    },
    footer: {
      rights: "Built on Cloudflare Edge (Workers, D1, R2).",
      backToTop: "Back to Top",
    },
  },
} as const;

export function pickLocalized(
  lang: Lang,
  idText: string | null | undefined,
  enText: string | null | undefined,
): string {
  if (lang === "en" && enText && enText.trim().length > 0) {
    return enText;
  }
  return idText ?? "";
}
