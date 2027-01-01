import { useRef, type MouseEvent } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";
import type { ProfileSettings } from "../../shared/types";
import { DICTIONARY, type Lang } from "../lib/i18n";
import { MOTION_SPRING } from "../lib/motion";

interface PopOutAvatarProps {
  profile: ProfileSettings;
  lang: Lang;
}

export function PopOutAvatar({ profile, lang }: PopOutAvatarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const parallaxX = useSpring(rawX, MOTION_SPRING.tactile);
  const parallaxY = useSpring(rawY, MOTION_SPRING.tactile);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    // Max ±10px desktop parallax
    rawX.set(relX * 10);
    rawY.set(relY * 8);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const avatarSrc = profile.avatar_key ? `/media/${profile.avatar_key}` : null;
  const initials = profile.full_name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  const statusLabel = DICTIONARY[lang].status[profile.availability_status];
  const isEditorial = profile.avatar_backdrop_mode === "editorial_text";

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-56 h-60 sm:max-w-72 sm:h-84 lg:max-w-85 lg:h-105 mx-auto select-none"
    >
      {/* Layer z-0: Cut-Top Faded Pedestal for Editorial mode; Full Rounded Frame for other modes */}
      <div
        className={
          isEditorial
            ? "neu-card absolute inset-x-0 bottom-0 top-[50%] rounded-t-none! rounded-b-3xl! border-t-0! z-0 overflow-hidden"
            : "neu-card absolute inset-x-0 bottom-0 top-[18%] rounded-3xl! z-0 overflow-hidden"
        }
        style={
          isEditorial
            ? {
                WebkitMaskImage:
                  "linear-gradient(to bottom, transparent 0%, black 34%, black 100%)",
                maskImage:
                  "linear-gradient(to bottom, transparent 0%, black 34%, black 100%)",
              }
            : undefined
        }
      >
        {profile.avatar_backdrop_mode === "solid_soft" && (
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-b from-(--accent-soft) via-transparent to-transparent pointer-events-none"
          />
        )}
      </div>

      {/* Layer z-5: Edge-to-Edge Aligned Poster Text (SOFTWARE / DEVELOPER) */}
      {isEditorial && (
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-[49%] z-5 pointer-events-none select-none text-(--text-primary) opacity-95"
        >
          <svg
            viewBox="0 0 340 166"
            className="w-full h-auto block overflow-visible"
            preserveAspectRatio="none"
          >
            <text
              x="0"
              y="76"
              textLength="340"
              lengthAdjust="spacingAndGlyphs"
              fill="currentColor"
              className="font-poster uppercase"
              style={{ fontSize: "84px" }}
            >
              SOFTWARE
            </text>
            <text
              x="0"
              y="158"
              textLength="340"
              lengthAdjust="spacingAndGlyphs"
              fill="currentColor"
              className="font-poster uppercase"
              style={{ fontSize: "84px" }}
            >
              DEVELOPER
            </text>
          </svg>
        </div>
      )}

      {/* Layer z-10: Pop-Out Cutout Image — ruang lega di atas (-top-20) agar rambut tidak terpotong, rapi di bawah */}
      <div className="absolute inset-x-px bottom-px -top-20 z-10 overflow-hidden rounded-b-[23px] pointer-events-none">
        <motion.div
          style={prefersReduced ? undefined : { x: parallaxX, y: parallaxY }}
          animate={
            prefersReduced
              ? undefined
              : {
                  y: [0, -6, 0],
                }
          }
          transition={
            prefersReduced
              ? undefined
              : {
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
          }
          className="w-full h-full flex items-end justify-center px-4 pt-20"
        >
          <div
            className="w-full h-full flex items-end justify-center"
            style={
              profile.avatar_mask_bottom === 1
                ? {
                    WebkitMaskImage:
                      "linear-gradient(to bottom, black 76%, transparent 100%)",
                    maskImage:
                      "linear-gradient(to bottom, black 76%, transparent 100%)",
                  }
                : undefined
            }
          >
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={profile.avatar_alt || profile.full_name}
                className="max-h-full w-auto object-contain object-bottom"
                style={{
                  transform: `translateY(${profile.avatar_offset_y}px) scale(${profile.avatar_scale})`,
                  transformOrigin: "bottom center",
                  filter: "drop-shadow(0 18px 22px rgba(15, 23, 42, 0.26))",
                }}
              />
            ) : (
              <div className="mb-14 flex flex-col items-center gap-3 text-center">
                <div className="neu-card-inset w-28 h-28 rounded-full flex items-center justify-center">
                  <span className="font-display text-3xl font-bold tracking-tight text-(--text-primary)">
                    {initials || "ID"}
                  </span>
                </div>
                <span className="font-mono-data text-[11px] text-(--text-muted)">
                  Cutout Portrait · R2 Ready
                </span>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Layer z-20: Vertical Editorial Status Label along outer-left edge */}
      {profile.availability_status !== "hidden" && statusLabel && (
        <div
          className="absolute bottom-3 -left-5 sm:-left-7 z-20 pointer-events-none select-none"
          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
        >
          <span className="font-montserrat font-semibold uppercase whitespace-nowrap tracking-[0.18em] sm:tracking-[0.22em] text-[10px] sm:text-xs leading-none text-(--text-muted)">
            {statusLabel}
          </span>
        </div>
      )}
    </div>
  );
}
