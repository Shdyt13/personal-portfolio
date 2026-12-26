import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Smartphone,
  Sun,
} from "lucide-react";
import { NeumorphicCard } from "../components/NeumorphicCard";
import { MorphButton } from "../components/MorphButton";
import { InstallShortcutModal } from "../components/InstallShortcutModal";
import { authApi } from "../lib/api";
import { navigate } from "../lib/router";
import { usePwaInstall } from "../lib/usePwaInstall";
import { EASE_OUT_EXPO, MOTION_DURATION } from "../lib/motion";

interface AdminLoginPageProps {
  dark: boolean;
  onToggleDark: () => void;
  onLoginSuccess: (email: string) => void;
}

export function AdminLoginPage({
  dark,
  onToggleDark,
  onLoginSuccess,
}: AdminLoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [installHelpOpen, setInstallHelpOpen] = useState(false);

  const { isInstalled, platform, promptInstall } = usePwaInstall();

  const handleInstallClick = async () => {
    const result = await promptInstall();
    if (result === "manual") {
      setInstallHelpOpen(true);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg("Email dan password wajib diisi.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    try {
      const res = await authApi.login(email.trim(), password);
      setStatus("success");
      setTimeout(() => {
        onLoginSuccess(res.email);
      }, 280);
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Login gagal.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between px-4 sm:px-6 py-5 sm:py-6">
      {/* Top Bar */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="neu-button px-3.5 py-2 text-xs font-medium text-(--text-secondary) hover:text-(--text-primary) inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Portofolio</span>
        </button>

        <div className="flex items-center gap-2">
          {!isInstalled && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="neu-button px-3.5 py-2 text-xs font-medium text-(--accent) inline-flex items-center gap-1.5 cursor-pointer"
              title="Simpan Studio Admin sebagai shortcut di perangkat ini"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Install Shortcut</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleDark}
            aria-label="Toggle tema"
            className="neu-button p-2.5 text-(--text-secondary) hover:text-(--text-primary) cursor-pointer"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Center Login Card */}
      <main className="flex-1 flex items-center justify-center py-8 sm:py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT_EXPO }}
          className="w-full max-w-md"
        >
          <NeumorphicCard className="p-6 sm:p-8 space-y-6">
            <div className="space-y-2.5 text-center">
              <div className="w-13 h-13 rounded-2xl neu-card mx-auto flex items-center justify-center text-(--accent)">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-(--accent)">
                  CMS · CLOUDFLARE EDGE
                </p>
                <h1 className="font-display text-2xl font-bold tracking-tight">
                  Login Studio Admin
                </h1>
              </div>
              <p className="text-xs text-(--text-muted) leading-relaxed max-w-xs mx-auto">
                Masuk untuk mengelola profil, proyek, skill, sertifikat, layanan, dan kotak masuk portofolio.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-medium text-(--text-secondary)"
                >
                  Email Admin
                </label>
                <div className="neu-input flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-(--text-muted) shrink-0" />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === "error") setStatus("idle");
                    }}
                    placeholder="your_name@example.com"
                    className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-(--text-primary) placeholder:text-(--text-muted)"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-(--text-secondary)"
                >
                  Password
                </label>
                <div className="neu-input flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-(--text-muted) shrink-0" />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (status === "error") setStatus("idle");
                    }}
                    placeholder="Masukkan password admin"
                    className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-(--text-primary) placeholder:text-(--text-muted)"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                    className="p-0.5 text-(--text-muted) hover:text-(--text-primary) shrink-0 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl px-3.5 py-2.5 text-xs font-medium text-(--status-closed) bg-(--status-closed)/10 border border-(--status-closed)/25"
                >
                  {errorMsg}
                </div>
              )}

              <div className="pt-1.5">
                <MorphButton
                  type="submit"
                  status={status}
                  idleLabel="Masuk ke Studio Admin"
                  loadingLabel="Memverifikasi..."
                  successLabel="Berhasil Masuk"
                  className="w-full justify-center py-3 text-sm font-semibold text-(--accent)"
                />
              </div>
            </form>

            {isInstalled && (
              <div className="pt-2 border-t border-(--border-hairline) flex items-center justify-center gap-1.5 text-[11px] font-mono-data text-(--status-open)">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Berjalan dalam mode aplikasi shortcut
              </div>
            )}
          </NeumorphicCard>
        </motion.div>
      </main>

      <footer className="text-center text-[11px] font-mono-data text-(--text-muted)">
        Dilindungi sesi terenkripsi HttpOnly · Cloudflare Workers Edge
      </footer>

      <InstallShortcutModal
        open={installHelpOpen}
        platform={platform}
        onClose={() => setInstallHelpOpen(false)}
      />
    </div>
  );
}
