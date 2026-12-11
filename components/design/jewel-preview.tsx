// Dibujo de referencia de la joya que el cliente está diseñando (no es una foto: es una guía visual)

export type JewelType = "anillo" | "aretes" | "dije" | "pulsera"
export type GemShape = "esmeralda" | "oval" | "redonda" | "pera" | "corazon" | "cojin"
export type Style = "solitario" | "halo" | "tres" | "vintage"

export const METAL_COLORS: Record<string, [string, string]> = {
  "oro-amarillo": ["#f3d27a", "#b8892b"],
  "oro-blanco": ["#f4f4f2", "#a9adb3"],
  "oro-rosa": ["#f2c3ad", "#b9775d"],
  platino: ["#eceef0", "#8f959c"],
  plata: ["#e6e8ea", "#9aa1a8"],
}

/** Contorno de la esmeralda centrado en (0,0) con tamaño s */
function gemPath(shape: GemShape, s: number) {
  switch (shape) {
    case "esmeralda": {
      const w = s * 0.75, h = s, c = s * 0.22
      return `M${-w + c},${-h} L${w - c},${-h} L${w},${-h + c} L${w},${h - c} L${w - c},${h} L${-w + c},${h} L${-w},${h - c} L${-w},${-h + c} Z`
    }
    case "oval":
      return `M0,${-s} A${s * 0.72},${s} 0 1,1 0,${s} A${s * 0.72},${s} 0 1,1 0,${-s} Z`
    case "redonda":
      return `M0,${-s * 0.85} A${s * 0.85},${s * 0.85} 0 1,1 0,${s * 0.85} A${s * 0.85},${s * 0.85} 0 1,1 0,${-s * 0.85} Z`
    case "pera":
      return `M0,${-s} C${s * 0.35},${-s * 0.45} ${s * 0.78},${s * 0.05} ${s * 0.72},${s * 0.45} C${s * 0.66},${s} ${-s * 0.66},${s} ${-s * 0.72},${s * 0.45} C${-s * 0.78},${s * 0.05} ${-s * 0.35},${-s * 0.45} 0,${-s} Z`
    case "corazon":
      return `M0,${s * 0.9} C${-s * 1.1},${s * 0.05} ${-s * 0.95},${-s * 0.95} 0,${-s * 0.45} C${s * 0.95},${-s * 0.95} ${s * 1.1},${s * 0.05} 0,${s * 0.9} Z`
    case "cojin": {
      const w = s * 0.82, h = s * 0.82, r = s * 0.32
      return `M${-w + r},${-h} H${w - r} Q${w},${-h} ${w},${-h + r} V${h - r} Q${w},${h} ${w - r},${h} H${-w + r} Q${-w},${h} ${-w},${h - r} V${-h + r} Q${-w},${-h} ${-w + r},${-h} Z`
    }
  }
}

function Gem({ x, y, s, shape, style, metal }: { x: number; y: number; s: number; shape: GemShape; style: Style; metal: [string, string] }) {
  const halo = style === "halo"
  const dots = halo ? Array.from({ length: 18 }, (_, i) => (i / 18) * Math.PI * 2) : []
  const hr = s * 1.18
  return (
    <g transform={`translate(${x},${y})`}>
      {/* Halo de diamantes */}
      {halo && (
        <>
          <path d={gemPath(shape, hr * 1.06)} fill={metal[0]} stroke={metal[1]} strokeWidth="1" />
          {dots.map((a, i) => (
            <circle key={i} cx={Math.sin(a) * hr * (shape === "esmeralda" ? 0.8 : 0.86)} cy={-Math.cos(a) * hr * 0.98} r={s * 0.1} fill="url(#diamond)" stroke="#9aa" strokeWidth="0.4" />
          ))}
        </>
      )}
      {/* Garras */}
      {!halo &&
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy], i) => (
          <circle key={i} cx={dx * s * 0.62} cy={dy * s * 0.78} r={s * 0.1} fill={metal[0]} stroke={metal[1]} strokeWidth="0.8" />
        ))}
      <path d={gemPath(shape, s)} fill="url(#emerald)" stroke="#0b4d33" strokeWidth="1.2" />
      {/* Facetas */}
      <path d={gemPath(shape, s * 0.62)} fill="none" stroke="#7fe0b4" strokeOpacity="0.55" strokeWidth="0.9" />
      {shape === "esmeralda" && <path d={gemPath(shape, s * 0.32)} fill="#36b37e" fillOpacity="0.5" />}
      <ellipse cx={-s * 0.25} cy={-s * 0.35} rx={s * 0.18} ry={s * 0.08} fill="#fff" opacity="0.55" transform={`rotate(-30 ${-s * 0.25} ${-s * 0.35})`} />
    </g>
  )
}

const Diamond = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <circle cx={x} cy={y} r={r} fill="url(#diamond)" stroke="#9aa" strokeWidth="0.6" />
)

export function JewelPreview({ type, metal, shape, carats, style }: { type: JewelType; metal: string; shape: GemShape; carats: number; style: Style }) {
  const m = METAL_COLORS[metal] ?? METAL_COLORS["oro-amarillo"]
  const s = 16 + Math.min(4, carats) * 9
  const vintage = style === "vintage"
  const three = style === "tres"

  return (
    <svg viewBox="0 0 300 300" className="w-full h-full" role="img" aria-label="Dibujo de referencia de la joya">
      <defs>
        <radialGradient id="emerald" cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#5fe3a8" />
          <stop offset="45%" stopColor="#11965f" />
          <stop offset="100%" stopColor="#064a30" />
        </radialGradient>
        <radialGradient id="diamond" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cfd8dc" />
        </radialGradient>
        <linearGradient id="metal" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor={m[0]} />
          <stop offset="100%" stopColor={m[1]} />
        </linearGradient>
      </defs>
      <rect width="300" height="300" fill="#faf7f2" rx="16" />

      {type === "anillo" && (
        <g>
          <ellipse cx="150" cy="200" rx="88" ry="46" fill="none" stroke="url(#metal)" strokeWidth="13" />
          {vintage && <ellipse cx="150" cy="200" rx="88" ry="46" fill="none" stroke={m[1]} strokeWidth="2" strokeDasharray="1.5 5" />}
          <path d={`M${150 - s * 0.5},${150 + s * 0.4} L150,170 L${150 + s * 0.5},${150 + s * 0.4}`} fill="none" stroke={m[1]} strokeWidth="3" />
          {three && (
            <>
              <Diamond x={150 - s - 16} y={152} r={s * 0.42} />
              <Diamond x={150 + s + 16} y={152} r={s * 0.42} />
            </>
          )}
          <Gem x={150} y={142} s={s} shape={shape} style={style} metal={m} />
        </g>
      )}

      {type === "aretes" &&
        [95, 205].map((x) => (
          <g key={x}>
            <path d={`M${x},40 q-14,6 -14,22 q0,10 14,18`} fill="none" stroke="url(#metal)" strokeWidth="3.5" />
            {vintage && <circle cx={x} cy={88} r="7" fill={m[0]} stroke={m[1]} />}
            {three && <Diamond x={x} y={92} r={7} />}
            <line x1={x} y1="80" x2={x} y2={150 - s - 4} stroke={m[1]} strokeWidth="2" />
            <Gem x={x} y={150} s={s * 0.78} shape={shape} style={style} metal={m} />
          </g>
        ))}

      {type === "dije" && (
        <g>
          <path d="M20,20 Q150,175 280,20" fill="none" stroke="url(#metal)" strokeWidth="2.5" strokeDasharray={vintage ? "4 2" : undefined} />
          <circle cx="150" cy="100" r="7" fill="none" stroke="url(#metal)" strokeWidth="3.5" />
          {three && (
            <>
              <Diamond x={128} y={112} r={6} />
              <Diamond x={172} y={112} r={6} />
            </>
          )}
          <Gem x={150} y={120 + s + 10} s={s} shape={shape} style={style} metal={m} />
        </g>
      )}

      {type === "pulsera" && (
        <g>
          <path d="M30,175 Q150,60 270,175" fill="none" stroke="url(#metal)" strokeWidth="12" strokeLinecap="round" />
          {(three || vintage || style === "halo") &&
            [0.18, 0.32, 0.68, 0.82].map((t) => {
              const x = 30 + 240 * t
              const y = (1 - t) * (1 - t) * 175 + 2 * (1 - t) * t * 60 + t * t * 175
              return <Diamond key={t} x={x} y={y} r={6} />
            })}
          <Gem x={150} y={118} s={s * 0.85} shape={shape} style={style} metal={m} />
        </g>
      )}
    </svg>
  )
}
