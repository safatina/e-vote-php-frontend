interface Cube {
  x: number;
  y: number;
  u: number;
  tone: "pink" | "cyan";
}

const CUBES: Cube[] = [
  { x: 210, y: 210, u: 140, tone: "pink" },
  { x: 365, y: 420, u: 150, tone: "cyan" },
  { x: 110, y: 470, u: 88, tone: "pink" },
  { x: 250, y: 690, u: 118, tone: "cyan" },
  { x: 455, y: 700, u: 62, tone: "pink" },
  { x: 470, y: 250, u: 34, tone: "cyan" },
  { x: 70, y: 700, u: 40, tone: "cyan" },
];

const LINES: string[] = [
  "M0 120 H90 L130 80 H260",
  "M600 140 H500 L470 110 H380",
  "M0 330 H60 L100 370 H150",
  "M600 560 H520 L490 590 H430",
  "M120 900 V820 L160 780",
  "M520 900 V830 L560 790 H600",
];

const NODES: { x: number; y: number; c: string }[] = [
  { x: 260, y: 80, c: "#22d3ee" },
  { x: 380, y: 110, c: "#e879f9" },
  { x: 150, y: 370, c: "#34d399" },
  { x: 430, y: 590, c: "#22d3ee" },
  { x: 160, y: 780, c: "#e879f9" },
  { x: 560, y: 790, c: "#34d399" },
  { x: 305, y: 330, c: "#34d399" },
  { x: 180, y: 600, c: "#22d3ee" },
];

function Faces({ x, y, u, tone }: Cube) {
  const w = u * 0.866;
  const edge = tone === "pink" ? "#e879f9" : "#22d3ee";
  const top = `${x},${y - u} ${x + w},${y - u / 2} ${x},${y} ${x - w},${y - u / 2}`;
  const left = `${x - w},${y - u / 2} ${x},${y} ${x},${y + u} ${x - w},${y + u / 2}`;
  const right = `${x},${y} ${x + w},${y - u / 2} ${x + w},${y + u / 2} ${x},${y + u}`;

  return (
    <g filter="url(#neon)" strokeLinejoin="round">
      <polygon points={left} fill="url(#faceLeft)" stroke={edge} strokeOpacity="0.55" strokeWidth="1.4" />
      <polygon points={right} fill="url(#faceRight)" stroke={edge} strokeOpacity="0.4" strokeWidth="1.4" />
      <polygon points={top} fill="url(#faceTop)" stroke={edge} strokeOpacity="0.95" strokeWidth="1.8" />
      <polygon points={top} fill="url(#dots)" opacity="0.7" />
    </g>
  );
}

export default function AuthArt() {
  return (
    <svg
      className="auth2-art-svg"
      viewBox="0 0 600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="faceTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a2a5e" />
          <stop offset="1" stopColor="#14173a" />
        </linearGradient>
        <linearGradient id="faceLeft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1b45" />
          <stop offset="1" stopColor="#0a0b22" />
        </linearGradient>
        <linearGradient id="faceRight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#10112e" />
          <stop offset="1" stopColor="#06071a" />
        </linearGradient>
        <pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1" fill="#67e8f9" opacity="0.55" />
        </pattern>
        <filter id="neon" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="floorGlow" cx="0.35" cy="0.45" r="0.7">
          <stop offset="0" stopColor="#7c3aed" stopOpacity="0.38" />
          <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="600" height="900" fill="#070618" />
      <rect width="600" height="900" fill="url(#floorGlow)" />

      <g fill="none" stroke="#22d3ee" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 5">
        {LINES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>

      {NODES.map((n) => (
        <g key={`${n.x}-${n.y}`}>
          <circle cx={n.x} cy={n.y} r="9" fill={n.c} opacity="0.18" />
          <circle cx={n.x} cy={n.y} r="3.2" fill={n.c} />
        </g>
      ))}

      {CUBES.map((cube) => (
        <Faces key={`${cube.x}-${cube.y}`} {...cube} />
      ))}
    </svg>
  );
}
