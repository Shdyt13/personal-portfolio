import { AnimatePresence, motion } from "motion/react";
import { Monitor, Share, Smartphone, X } from "lucide-react";
import { NeumorphicCard } from "./NeumorphicCard";
import type { DevicePlatform } from "../lib/usePwaInstall";
import { EASE_OUT_EXPO, MOTION_DURATION } from "../lib/motion";

interface InstallShortcutModalProps {
  open: boolean;
  platform: DevicePlatform;
  onClose: () => void;
}

export function InstallShortcutModal({
  open,
  platform,
  onClose,
}: InstallShortcutModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION_DURATION.fast }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: MOTION_DURATION.fast, ease: EASE_OUT_EXPO }}
            className="relative z-10 w-full max-w-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-shortcut-title"
          >
            <NeumorphicCard className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="font-mono-data text-[10px] uppercase tracking-widest text-(--accent)">
                    SHORTCUT APLIKASI · PWA
                  </span>
                  <h2
                    id="install-shortcut-title"
                    className="font-display text-lg font-bold"
                  >
                    Install Shortcut Studio Admin
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup panduan"
                  className="neu-button p-2 text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-(--text-secondary) leading-relaxed">
                Simpan Studio Admin sebagai shortcut langsung di layar utama atau desktop Anda agar lebih cepat diakses seperti aplikasi native.
              </p>

              <div className="space-y-3 text-xs text-(--text-secondary)">
                {platform === "ios" && (
                  <div className="neu-inset rounded-2xl p-4 space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-(--text-primary)">
                      <Share className="w-4 h-4 text-(--accent)" />
                      iPhone / iPad (Safari)
                    </div>
                    <ol className="list-decimal list-inside space-y-1.5 text-(--text-secondary)">
                      <li>
                        Ketuk tombol <strong>Bagikan (Share)</strong> di bilah bawah Safari.
                      </li>
                      <li>
                        Gulir ke bawah lalu pilih <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.
                      </li>
                      <li>
                        Ketuk <strong>Tambah (Add)</strong> di pojok kanan atas.
                      </li>
                    </ol>
                  </div>
                )}

                {platform === "android" && (
                  <div className="neu-inset rounded-2xl p-4 space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-(--text-primary)">
                      <Smartphone className="w-4 h-4 text-(--accent)" />
                      Android (Chrome / Edge)
                    </div>
                    <ol className="list-decimal list-inside space-y-1.5 text-(--text-secondary)">
                      <li>
                        Ketuk ikon menu <strong>titik tiga (⋮)</strong> di pojok kanan atas browser.
                      </li>
                      <li>
                        Pilih <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>.
                      </li>
                      <li>
                        Konfirmasi dengan mengetuk <strong>Instal</strong>.
                      </li>
                    </ol>
                  </div>
                )}

                {platform === "desktop" && (
                  <div className="neu-inset rounded-2xl p-4 space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-(--text-primary)">
                      <Monitor className="w-4 h-4 text-(--accent)" />
                      Desktop (Chrome / Edge / Brave)
                    </div>
                    <ol className="list-decimal list-inside space-y-1.5 text-(--text-secondary)">
                      <li>
                        Klik ikon <strong>Install (⊕ / layar dengan panah)</strong> di sisi kanan address bar browser.
                      </li>
                      <li>
                        Atau buka menu <strong>⋮ → Simpan dan bagikan (Cast, save, and share) → Instal halaman sebagai aplikasi / Buat pintasan</strong>.
                      </li>
                      <li>
                        Klik <strong>Instal</strong> untuk menaruh shortcut di Desktop / Start Menu.
                      </li>
                    </ol>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="neu-button px-5 py-2.5 text-xs font-semibold text-(--accent) cursor-pointer"
                >
                  Mengerti
                </button>
              </div>
            </NeumorphicCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
