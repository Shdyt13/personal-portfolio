/**
 * 3D Geometric Layered Background — 45° rotated overlapping architectural relief tiles
 * colored strictly with the website's Light (warm stone) & Dark (deep midnight) palettes.
 */

const TILES: {
  x: number;
  y: number;
  size: number;
  fill: "url(#geo-tile-a)" | "url(#geo-tile-b)" | "var(--geo-plane-3)";
  depth: "lg" | "sm";
}[] = [
  // Back base layer (large anchor diamonds)
  { x: -160, y: -120, size: 520, fill: "url(#geo-tile-b)", depth: "lg" },
  { x: 340, y: -240, size: 480, fill: "url(#geo-tile-a)", depth: "lg" },
  { x: 860, y: -180, size: 460, fill: "url(#geo-tile-b)", depth: "lg" },
  { x: 1180, y: 120, size: 480, fill: "url(#geo-tile-a)", depth: "lg" },
  { x: 180, y: 360, size: 500, fill: "url(#geo-tile-b)", depth: "lg" },
  { x: 740, y: 420, size: 480, fill: "url(#geo-tile-a)", depth: "lg" },

  // Mid layer (stepped overlapping squares)
  { x: 480, y: 120, size: 360, fill: "url(#geo-tile-a)", depth: "lg" },
  { x: 960, y: 180, size: 320, fill: "url(#geo-tile-b)", depth: "lg" },
  { x: -60, y: 340, size: 340, fill: "url(#geo-tile-a)", depth: "lg" },
  { x: 420, y: 580, size: 340, fill: "var(--geo-plane-3)", depth: "lg" },
  { x: 1080, y: 560, size: 360, fill: "url(#geo-tile-b)", depth: "lg" },
  { x: 640, y: -80, size: 280, fill: "var(--geo-plane-3)", depth: "sm" },

  // Front accent layer (crisp smaller raised relief tiles)
  { x: 620, y: 230, size: 190, fill: "url(#geo-tile-a)", depth: "sm" },
  { x: 160, y: 140, size: 170, fill: "url(#geo-tile-b)", depth: "sm" },
  { x: 1040, y: 360, size: 180, fill: "url(#geo-tile-a)", depth: "sm" },
  { x: 260, y: 560, size: 160, fill: "url(#geo-tile-a)", depth: "sm" },
  { x: 860, y: 660, size: 220, fill: "url(#geo-tile-a)", depth: "sm" },
  { x: 60, y: -20, size: 130, fill: "var(--geo-plane-3)", depth: "sm" },
];

export function GeometricLayeredBg() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block opacity-55"
      >
        <defs>
          <filter id="geo-depth-lg" x="-20%" y="-20%" width="150%" height="150%">
            <feDropShadow
              dx="14"
              dy="18"
              stdDeviation="18"
              floodColor="var(--geo-shadow)"
              floodOpacity="1"
            />
          </filter>
          <filter id="geo-depth-sm" x="-20%" y="-20%" width="150%" height="150%">
            <feDropShadow
              dx="9"
              dy="12"
              stdDeviation="12"
              floodColor="var(--geo-shadow)"
              floodOpacity="0.9"
            />
          </filter>
          <linearGradient id="geo-tile-a" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--geo-plane-1)" />
            <stop offset="100%" stopColor="var(--geo-plane-2)" />
          </linearGradient>
          <linearGradient id="geo-tile-b" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--geo-plane-2)" />
            <stop offset="100%" stopColor="var(--geo-plane-3)" />
          </linearGradient>
        </defs>

        {/* Base canvas fill */}
        <rect width="1440" height="900" fill="var(--bg-canvas)" />

        {/* 45° Rotated Overlapping 3D Relief Tiles */}
        {TILES.map((tile, idx) => {
          const cx = tile.x + tile.size / 2;
          const cy = tile.y + tile.size / 2;
          return (
            <rect
              key={idx}
              x={tile.x}
              y={tile.y}
              width={tile.size}
              height={tile.size}
              rx={4}
              fill={tile.fill}
              stroke="var(--geo-stroke)"
              strokeWidth="1"
              transform={`rotate(45 ${cx} ${cy})`}
              filter={
                tile.depth === "lg" ? "url(#geo-depth-lg)" : "url(#geo-depth-sm)"
              }
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 bg-(--bg-canvas)/45" />
    </div>
  );
}
