import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { LText } from "@/lib/i18n";

/**
 * Retro die-cut sticker pack for <i>Help and KMITL IT campus culture
 * ("ท้ายพระจอม", "ท้ายไอที", "ลาบกระบัง", and study mascots).
 *
 * Every sticker renders as crisp, resolution-independent SVG with unique
 * per-instance pattern/path IDs (`useId()`), so multiple stickers can be
 * placed anywhere as logos, badges, or desk/cutting-mat decorations.
 */

const INK = "#141416";
const FONT_DISPLAY = "var(--font-kodchasan), var(--font-sans), sans-serif";
const FONT_MONO = "var(--font-plex-mono), monospace";

export interface StickerProps {
  /** Width in px (height scales automatically from the sticker's viewBox). */
  size?: number;
  /** Tilt angle in degrees. */
  tilt?: number;
  /** Subtle peel/lift hover animation for interactive placements. */
  interactive?: boolean;
  /** Hide from screen readers when used purely as background decoration. */
  decorative?: boolean;
  /** Accessible title/tooltip override. */
  title?: string;
  className?: string;
  style?: CSSProperties;
}

export type StickerId =
  | "ihelp-logo"
  | "ihelp-oval"
  | "thai-phra-chom"
  | "thai-it"
  | "larb-krabang"
  | "it-kmitl-stamp"
  | "study-fuel";

export interface StickerMeta {
  id: StickerId;
  label: LText;
  description: LText;
  defaultWidth: number;
}

export const STICKER_PACK: Record<StickerId, StickerMeta> = {
  "ihelp-logo": {
    id: "ihelp-logo",
    label: { th: "โลโก้สติกเกอร์ <i>Help", en: "<i>Help Logo Sticker" },
    description: {
      th: "โลโก้ <i>Help ขอบไดคัตฟ้าพาสเทล ใช้เป็นโลโก้หรือหัวเรื่อง",
      en: "Chunky die-cut <i>Help wordmark sticker for logos & headers",
    },
    defaultWidth: 220,
  },
  "ihelp-oval": {
    id: "ihelp-oval",
    label: { th: "ป้ายวงรี <i>Help", en: "<i>Help Oval Label" },
    description: {
      th: "สติกเกอร์วงรีสีน้ำเงินสไตล์ฉลากผลไม้เรโทร",
      en: "Classic blue retro fruit-label oval sticker",
    },
    defaultWidth: 170,
  },
  "thai-phra-chom": {
    id: "thai-phra-chom",
    label: { th: "ท้ายพระจอม", en: "Thai Phra Chom" },
    description: {
      th: "ตราเหลือง-เขียวมะนาว มาสคอตชิปสวมมงกุฎรองเท้าผ้าใบ",
      en: "Lime circular badge with crowned microchip mascot",
    },
    defaultWidth: 160,
  },
  "thai-it": {
    id: "thai-it",
    label: { th: "ท้ายไอที", en: "Thai IT" },
    description: {
      th: "ป้ายโค้งสีฟ้า มาสคอตจอเทอร์มินัลเรโทร",
      en: "Sky-blue arch stamp with retro CRT terminal mascot",
    },
    defaultWidth: 148,
  },
  "larb-krabang": {
    id: "larb-krabang",
    label: { th: "ลาบกระบัง", en: "Larb Krabang" },
    description: {
      th: "แคปซูลเหลืองพริกแดงสุดจี๊ด สไตล์ป้ายสติกเกอร์ลาบกระบัง",
      en: "Spicy yellow pill sticker with cheeky red chili mascot",
    },
    defaultWidth: 132,
  },
  "it-kmitl-stamp": {
    id: "it-kmitl-stamp",
    label: { th: "ตรา IT KMITL", en: "IT KMITL Stamp" },
    description: {
      th: "สติกเกอร์สี่เหลี่ยมมนประทับตรา IT KMITL ปี 1",
      en: "Rounded rectangular stamp badge for IT KMITL Year 1",
    },
    defaultWidth: 164,
  },
  "study-fuel": {
    id: "study-fuel",
    label: { th: "Always Coding · ชา/กาแฟ", en: "Always Coding Fuel" },
    description: {
      th: "ตราวงกลมสีส้มมังคุด/มะม่วง มาสคอตแก้วกาแฟ-มัทฉะ",
      en: "Mango-amber badge with rubberhose iced coffee mascot",
    },
    defaultWidth: 160,
  },
};

export const STICKER_IDS = Object.keys(STICKER_PACK) as StickerId[];

function useUid(prefix: string): string {
  const raw = useId().replace(/:/g, "");
  return `${prefix}-${raw}`;
}

function StickerFrame({
  size,
  defaultWidth,
  tilt = 0,
  interactive = false,
  decorative = false,
  title,
  className,
  style,
  children,
}: StickerProps & {
  defaultWidth: number;
  children: React.ReactNode;
}) {
  const width = size ?? defaultWidth;
  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : title}
      aria-hidden={decorative || undefined}
      title={title}
      style={{
        width,
        ...(tilt !== 0 ? { transform: `rotate(${tilt}deg)` } : {}),
        ...style,
      }}
      className={cn(
        "sticker-diecut inline-block shrink-0 select-none align-middle",
        interactive &&
          "transition-transform duration-200 hover:-translate-y-1 hover:scale-105 hover:-rotate-2 active:scale-95 motion-reduce:transition-none",
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ── Shared retro rubberhose SVG building blocks ───────────────────────────── */

function HalftoneDots({
  id,
  color = INK,
  opacity = 0.16,
}: {
  id: string;
  color?: string;
  opacity?: number;
}) {
  return (
    <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill={color} fillOpacity={opacity} />
      <circle cx="5.5" cy="5.5" r="1.2" fill={color} fillOpacity={opacity} />
    </pattern>
  );
}

function Sparkle({
  cx,
  cy,
  r = 6,
  fill = "#ffffff",
  stroke = INK,
}: {
  cx: number;
  cy: number;
  r?: number;
  fill?: string;
  stroke?: string;
}) {
  const d = `M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z`;
  return <path d={d} fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />;
}

function RubberhoseEyes({
  cx,
  cy,
  gap = 11,
  scale = 1,
}: {
  cx: number;
  cy: number;
  gap?: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {[-gap / 2, gap / 2].map((ox, i) => (
        <g key={i} transform={`translate(${ox}, 0)`}>
          <ellipse cx="0" cy="0" rx="5" ry="7.8" fill="#ffffff" stroke={INK} strokeWidth="2.2" />
          <ellipse cx="0.9" cy="1" rx="2.7" ry="4.4" fill={INK} />
          <circle cx="-0.3" cy="-1.2" r="1.1" fill="#ffffff" />
        </g>
      ))}
    </g>
  );
}

function RubberhoseLegs({
  cx,
  topY,
  shoeColor = "#e53935",
}: {
  cx: number;
  topY: number;
  shoeColor?: string;
}) {
  return (
    <g>
      {/* Left leg & sneaker */}
      <path
        d={`M ${cx - 8} ${topY} Q ${cx - 10} ${topY + 11} ${cx - 9} ${topY + 20}`}
        fill="none"
        stroke={INK}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx - 21} ${topY + 25} Q ${cx - 21} ${topY + 17} ${cx - 10} ${topY + 17} Q ${cx - 4} ${topY + 17} ${cx - 4} ${topY + 25} Z`}
        fill={shoeColor}
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <rect
        x={cx - 22}
        y={topY + 24}
        width="19"
        height="4.2"
        rx="2"
        fill="#ffffff"
        stroke={INK}
        strokeWidth="2"
      />

      {/* Right leg & sneaker */}
      <path
        d={`M ${cx + 8} ${topY} Q ${cx + 10} ${topY + 11} ${cx + 9} ${topY + 20}`}
        fill="none"
        stroke={INK}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx + 4} ${topY + 25} Q ${cx + 4} ${topY + 17} ${cx + 10} ${topY + 17} Q ${cx + 21} ${topY + 17} ${cx + 21} ${topY + 25} Z`}
        fill={shoeColor}
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <rect
        x={cx + 3}
        y={topY + 24}
        width="19"
        height="4.2"
        rx="2"
        fill="#ffffff"
        stroke={INK}
        strokeWidth="2"
      />
    </g>
  );
}

/* ── 1. <i>Help Die-Cut Logo Sticker ───────────────────────────────────────── */

export function IHelpLogoSticker({
  title = "<i>Help",
  ...props
}: StickerProps) {
  return (
    <StickerFrame defaultWidth={220} title={title} {...props}>
      <svg viewBox="0 0 264 114" className="block h-auto w-full overflow-visible">
        {/* Outer pastel-cyan die-cut sticker halo */}
        <text
          x="132"
          y="76"
          textAnchor="middle"
          fontFamily={FONT_DISPLAY}
          fontSize="60"
          fontWeight="800"
          letterSpacing="-1.5"
          fill="#c4ecff"
          stroke="#c4ecff"
          strokeWidth="22"
          strokeLinejoin="round"
        >
          &lt;i&gt;Help
        </text>
        {/* Crisp dark outer rim */}
        <text
          x="132"
          y="76"
          textAnchor="middle"
          fontFamily={FONT_DISPLAY}
          fontSize="60"
          fontWeight="800"
          letterSpacing="-1.5"
          fill={INK}
          stroke={INK}
          strokeWidth="7"
          strokeLinejoin="round"
        >
          &lt;i&gt;Help
        </text>
        {/* Front fill with signature cobalt <i> */}
        <text
          x="132"
          y="76"
          textAnchor="middle"
          fontFamily={FONT_DISPLAY}
          fontSize="60"
          fontWeight="800"
          letterSpacing="-1.5"
          fill="#fcfcfc"
        >
          <tspan fill="#0768ea">&lt;</tspan>
          <tspan fill="#f8df3d">i</tspan>
          <tspan fill="#0768ea">&gt;</tspan>
          <tspan fill="#ffffff">Help</tspan>
        </text>
        <Sparkle cx={238} cy={24} r={8} fill="#f8df3d" />
        <Sparkle cx={24} cy={88} r={6} fill="#a3e738" />
      </svg>
    </StickerFrame>
  );
}

/* ── 2. <i>Help Classic Oval Fruit-Label Sticker ──────────────────────────── */

export function IHelpOvalSticker({
  title = "<i>Help · KMITL IT",
  ...props
}: StickerProps) {
  return (
    <StickerFrame defaultWidth={170} title={title} {...props}>
      <svg viewBox="0 0 220 124" className="block h-auto w-full overflow-visible">
        <ellipse cx="110" cy="62" rx="103" ry="54" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <ellipse cx="110" cy="62" rx="97" ry="48" fill="#0768ea" />
        <ellipse
          cx="110"
          cy="62"
          rx="90"
          ry="41"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.2"
        />
        <circle cx="34" cy="62" r="3" fill="#f8df3d" />
        <circle cx="186" cy="62" r="3" fill="#f8df3d" />
        <text
          x="110"
          y="69"
          textAnchor="middle"
          fontFamily={FONT_DISPLAY}
          fontSize="36"
          fontWeight="800"
          letterSpacing="-0.5"
          fill="#ffffff"
        >
          <tspan fill="#f8df3d">&lt;i&gt;</tspan>Help
        </text>
        <text
          x="110"
          y="91"
          textAnchor="middle"
          fontFamily={FONT_MONO}
          fontSize="10"
          fontWeight="700"
          letterSpacing="1.6"
          fill="#ffffff"
          fillOpacity="0.9"
        >
          IT KMITL · #07
        </text>
      </svg>
    </StickerFrame>
  );
}

/* ── 3. ท้ายพระจอม Circle Mascot Sticker ──────────────────────────────────── */

export function ThaiPhraChomSticker({
  title = "ท้ายพระจอม · IT KMITL",
  ...props
}: StickerProps) {
  const dotsId = useUid("tpc-dots");
  const topArcId = useUid("tpc-top");
  const botArcId = useUid("tpc-bot");

  return (
    <StickerFrame defaultWidth={160} title={title} {...props}>
      <svg viewBox="0 0 200 200" className="block h-auto w-full overflow-visible">
        <defs>
          <HalftoneDots id={dotsId} color="#1a2e05" opacity={0.14} />
          <path id={topArcId} d="M 28,100 A 72,72 0 1,1 172,100" />
          <path id={botArcId} d="M 24,104 A 76,76 0 0,0 176,104" />
        </defs>

        {/* Die-cut white outer rim + lime badge */}
        <circle cx="100" cy="100" r="95" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <circle cx="100" cy="100" r="90" fill="#a3e738" stroke={INK} strokeWidth="2.5" />
        <circle cx="100" cy="100" r="84" fill="none" stroke={INK} strokeWidth="1.8" />
        <circle cx="100" cy="100" r="58" fill={`url(#${dotsId})`} />

        {/* Curved Thai & campus text */}
        <text
          fontFamily={FONT_DISPLAY}
          fontSize="17"
          fontWeight="800"
          fill={INK}
          letterSpacing="0.3"
        >
          <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
            • ท้ายพระจอม •
          </textPath>
        </text>
        <text
          fontFamily={FONT_MONO}
          fontSize="11.5"
          fontWeight="700"
          fill={INK}
          letterSpacing="1"
        >
          <textPath href={`#${botArcId}`} startOffset="50%" textAnchor="middle">
            #KMITL · 0768
          </textPath>
        </text>

        {/* Rubberhose crowned microchip mascot */}
        <RubberhoseLegs cx={100} topY={132} shoeColor="#e53935" />

        {/* Waving rubberhose arms */}
        <path
          d="M 73 108 Q 56 102 52 88"
          fill="none"
          stroke={INK}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="51" cy="86" r="6" fill="#ffffff" stroke={INK} strokeWidth="2.2" />
        <path
          d="M 127 108 Q 144 102 148 88"
          fill="none"
          stroke={INK}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="149" cy="86" r="6" fill="#ffffff" stroke={INK} strokeWidth="2.2" />

        {/* Chip pins */}
        {[-16, 0, 16].map((dx) => (
          <g key={dx}>
            <line
              x1={100 + dx}
              y1="78"
              x2={100 + dx}
              y2="71"
              stroke={INK}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1={100 + dx}
              y1="130"
              x2={100 + dx}
              y2="136"
              stroke={INK}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Golden crown finial */}
        <path
          d="M 88 78 L 93 66 L 100 56 L 107 66 L 112 78 Z"
          fill="#f8df3d"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="100" cy="54" r="3.2" fill="#e53935" stroke={INK} strokeWidth="1.8" />

        {/* Mascot body */}
        <rect
          x="72"
          y="78"
          width="56"
          height="54"
          rx="14"
          fill="#f8df3d"
          stroke={INK}
          strokeWidth="2.8"
        />
        <RubberhoseEyes cx={100} cy={100} gap={14} scale={0.95} />
        <path
          d="M 88 114 Q 100 124 112 114"
          fill="none"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="83" cy="112" r="3" fill="#ff7aa2" />
        <circle cx="117" cy="112" r="3" fill="#ff7aa2" />

        <Sparkle cx={46} cy={126} r={5} fill="#ffffff" />
        <Sparkle cx={154} cy={126} r={5} fill="#ffffff" />
      </svg>
    </StickerFrame>
  );
}

/* ── 4. ท้ายไอที Arch Stamp Mascot Sticker ─────────────────────────────────── */

export function ThaiItSticker({
  title = "ท้ายไอที · IT KMITL",
  ...props
}: StickerProps) {
  const dotsId = useUid("tit-dots");

  return (
    <StickerFrame defaultWidth={148} title={title} {...props}>
      <svg viewBox="0 0 180 216" className="block h-auto w-full overflow-visible">
        <defs>
          <HalftoneDots id={dotsId} color="#0768ea" opacity={0.14} />
        </defs>

        {/* White die-cut arch contour */}
        <path
          d="M 10 198 V 86 A 80 80 0 0 1 170 86 V 198 Q 170 208 160 208 H 20 Q 10 208 10 198 Z"
          fill="#ffffff"
          stroke={INK}
          strokeWidth="2.5"
        />
        {/* Sky-blue outer arch */}
        <path
          d="M 16 195 V 86 A 74 74 0 0 1 164 86 V 195 Q 164 202 157 202 H 23 Q 16 202 16 195 Z"
          fill="#44a8fe"
          stroke={INK}
          strokeWidth="2.4"
        />
        {/* Inner cream window */}
        <path
          d="M 28 176 V 88 A 62 62 0 0 1 152 88 V 176 Z"
          fill="#fffef7"
          stroke={INK}
          strokeWidth="2.2"
        />
        <path
          d="M 28 176 V 88 A 62 62 0 0 1 152 88 V 176 Z"
          fill={`url(#${dotsId})`}
        />

        {/* Header title */}
        <text
          x="90"
          y="58"
          textAnchor="middle"
          fontFamily={FONT_DISPLAY}
          fontSize="24"
          fontWeight="800"
          fill={INK}
          stroke="#ffffff"
          strokeWidth="6"
          paintOrder="stroke fill"
          strokeLinejoin="round"
        >
          ท้ายไอที
        </text>

        {/* Rubberhose CRT Terminal Mascot */}
        <RubberhoseLegs cx={90} topY={140} shoeColor="#f8df3d" />

        {/* Antenna */}
        <path d="M 90 86 L 80 71" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="79" cy="69" r="3.5" fill="#f8df3d" stroke={INK} strokeWidth="2" />

        {/* Arms */}
        <path
          d="M 56 116 Q 41 114 39 102"
          fill="none"
          stroke={INK}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="38" cy="100" r="5.5" fill="#ffffff" stroke={INK} strokeWidth="2" />
        <path
          d="M 124 116 Q 139 114 141 102"
          fill="none"
          stroke={INK}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="142" cy="100" r="5.5" fill="#ffffff" stroke={INK} strokeWidth="2" />

        {/* CRT housing & screen */}
        <rect
          x="56"
          y="86"
          width="68"
          height="54"
          rx="12"
          fill="#0768ea"
          stroke={INK}
          strokeWidth="2.8"
        />
        <rect
          x="63"
          y="93"
          width="54"
          height="36"
          rx="7"
          fill="#dbeafe"
          stroke={INK}
          strokeWidth="2.2"
        />
        <RubberhoseEyes cx={90} cy={108} gap={14} scale={0.85} />
        <path
          d="M 80 121 Q 90 127 100 121"
          fill="none"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Bottom label */}
        <text
          x="90"
          y="194"
          textAnchor="middle"
          fontFamily={FONT_MONO}
          fontSize="11.5"
          fontWeight="700"
          letterSpacing="1.2"
          fill="#ffffff"
        >
          IT KMITL · #07
        </text>
        <Sparkle cx={42} cy={154} r={5} fill="#f8df3d" />
        <Sparkle cx={138} cy={154} r={5} fill="#f8df3d" />
      </svg>
    </StickerFrame>
  );
}

/* ── 5. ลาบกระบัง Spicy Chili Capsule Sticker ───────────────────────────────── */

export function LarbKrabangSticker({
  title = "ลาบกระบัง · Spicy Lab",
  ...props
}: StickerProps) {
  const clipId = useUid("lk-clip");
  const repeatId = useUid("lk-rep");

  return (
    <StickerFrame defaultWidth={132} title={title} {...props}>
      <svg viewBox="0 0 156 244" className="block h-auto w-full overflow-visible">
        <defs>
          <clipPath id={clipId}>
            <rect x="14" y="12" width="128" height="220" rx="64" />
          </clipPath>
          <pattern id={repeatId} width="64" height="22" patternUnits="userSpaceOnUse">
            <text
              x="2"
              y="15"
              fontFamily={FONT_DISPLAY}
              fontSize="12"
              fontWeight="800"
              fill={INK}
              fillOpacity="0.16"
            >
              แซ่บ ลาบ
            </text>
          </pattern>
        </defs>

        {/* White die-cut capsule */}
        <rect
          x="8"
          y="6"
          width="140"
          height="232"
          rx="70"
          fill="#ffffff"
          stroke={INK}
          strokeWidth="2.5"
        />
        {/* Bright yellow badge */}
        <rect
          x="14"
          y="12"
          width="128"
          height="220"
          rx="64"
          fill="#f8df3d"
          stroke={INK}
          strokeWidth="2.5"
        />
        {/* Repeating background text clipped inside pill */}
        <rect
          x="14"
          y="12"
          width="128"
          height="220"
          rx="64"
          fill={`url(#${repeatId})`}
          clipPath={`url(#${clipId})`}
        />
        <rect
          x="20"
          y="18"
          width="116"
          height="208"
          rx="58"
          fill="none"
          stroke={INK}
          strokeWidth="1.8"
        />

        {/* Top black pill banner */}
        <rect x="26" y="32" width="104" height="28" rx="14" fill={INK} />
        <text
          x="78"
          y="51"
          textAnchor="middle"
          fontFamily={FONT_DISPLAY}
          fontSize="16"
          fontWeight="800"
          fill="#f8df3d"
        >
          ลาบกระบัง
        </text>

        {/* Rubberhose red Thai chili mascot */}
        <RubberhoseLegs cx={78} topY={172} shoeColor="#f8df3d" />

        {/* Arms */}
        <path
          d="M 55 138 Q 37 132 34 118"
          fill="none"
          stroke={INK}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="33" cy="116" r="5.5" fill="#ffffff" stroke={INK} strokeWidth="2" />
        <path
          d="M 101 132 Q 118 128 122 114"
          fill="none"
          stroke={INK}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="123" cy="112" r="5.5" fill="#ffffff" stroke={INK} strokeWidth="2" />

        {/* Chili stem & calyx */}
        <path
          d="M 78 86 Q 82 72 91 68"
          fill="none"
          stroke="#15803d"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 65 92 Q 78 80 92 92 Q 84 98 78 95 Q 71 98 65 92 Z"
          fill="#22c55e"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Chili body */}
        <path
          d="M 64 93 Q 50 124 58 156 Q 66 178 82 180 Q 98 180 100 156 Q 103 122 92 93 Z"
          fill="#e53935"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Specular highlight */}
        <path
          d="M 66 105 Q 60 126 64 148"
          fill="none"
          stroke="#ff8a80"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <RubberhoseEyes cx={79} cy={120} gap={11} scale={0.9} />
        {/* Cheeky open grin + tongue */}
        <path
          d="M 68 135 Q 79 149 90 135 Z"
          fill={INK}
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M 74 140 Q 79 152 84 140 Z"
          fill="#ff80ab"
          stroke={INK}
          strokeWidth="1.6"
        />

        {/* Bottom tag */}
        <text
          x="78"
          y="214"
          textAnchor="middle"
          fontFamily={FONT_MONO}
          fontSize="10"
          fontWeight="700"
          letterSpacing="1.2"
          fill={INK}
        >
          SPICY · #4046
        </text>
      </svg>
    </StickerFrame>
  );
}

/* ── 6. IT KMITL Stamp Sticker ────────────────────────────────────────────── */

export function ItKmitlStampSticker({
  title = "IT KMITL · Year 1",
  ...props
}: StickerProps) {
  return (
    <StickerFrame defaultWidth={164} title={title} {...props}>
      <svg viewBox="0 0 188 112" className="block h-auto w-full overflow-visible">
        <rect
          x="4"
          y="4"
          width="180"
          height="104"
          rx="20"
          fill="#ffffff"
          stroke={INK}
          strokeWidth="2.5"
        />
        <rect
          x="10"
          y="10"
          width="168"
          height="92"
          rx="15"
          fill="#b8f239"
          stroke={INK}
          strokeWidth="2.5"
        />
        <rect
          x="16"
          y="16"
          width="156"
          height="80"
          rx="11"
          fill="none"
          stroke={INK}
          strokeWidth="1.8"
        />
        <text
          x="94"
          y="53"
          textAnchor="middle"
          fontFamily={FONT_DISPLAY}
          fontSize="26"
          fontWeight="800"
          letterSpacing="0.5"
          fill={INK}
        >
          IT KMITL
        </text>
        <text
          x="94"
          y="78"
          textAnchor="middle"
          fontFamily={FONT_MONO}
          fontSize="13"
          fontWeight="700"
          letterSpacing="1.6"
          fill={INK}
        >
          YEAR 1 · #07
        </text>
        <Sparkle cx={30} cy={30} r={5} fill="#ffffff" />
        <Sparkle cx={158} cy={82} r={5} fill="#ffffff" />
      </svg>
    </StickerFrame>
  );
}

/* ── 7. Always Coding · Coffee Fuel Circle Sticker ─────────────────────────── */

export function StudyFuelSticker({
  title = "Always Coding · Iced Coffee",
  ...props
}: StickerProps) {
  const dotsId = useUid("sf-dots");
  const topArcId = useUid("sf-top");
  const botArcId = useUid("sf-bot");

  return (
    <StickerFrame defaultWidth={160} title={title} {...props}>
      <svg viewBox="0 0 200 200" className="block h-auto w-full overflow-visible">
        <defs>
          <HalftoneDots id={dotsId} color="#7c2d12" opacity={0.14} />
          <path id={topArcId} d="M 28,100 A 72,72 0 1,1 172,100" />
          <path id={botArcId} d="M 24,104 A 76,76 0 0,0 176,104" />
        </defs>

        <circle cx="100" cy="100" r="95" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <circle cx="100" cy="100" r="90" fill="#ffbe2e" stroke={INK} strokeWidth="2.5" />
        <circle cx="100" cy="100" r="84" fill="none" stroke={INK} strokeWidth="1.8" />
        <circle cx="100" cy="100" r="58" fill={`url(#${dotsId})`} />

        <text
          fontFamily={FONT_MONO}
          fontSize="12.5"
          fontWeight="700"
          fill={INK}
          letterSpacing="1"
        >
          <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
            • ALWAYS CODING •
          </textPath>
        </text>
        <text
          fontFamily={FONT_MONO}
          fontSize="11"
          fontWeight="700"
          fill={INK}
          letterSpacing="1.2"
        >
          <textPath href={`#${botArcId}`} startOffset="50%" textAnchor="middle">
            #4046 · STUDY FUEL
          </textPath>
        </text>

        <RubberhoseLegs cx={100} topY={134} shoeColor="#0768ea" />

        {/* Arms */}
        <path
          d="M 75 110 Q 59 104 55 90"
          fill="none"
          stroke={INK}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="54" cy="88" r="5.8" fill="#ffffff" stroke={INK} strokeWidth="2.2" />
        <path
          d="M 125 110 Q 141 104 145 90"
          fill="none"
          stroke={INK}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="146" cy="88" r="5.8" fill="#ffffff" stroke={INK} strokeWidth="2.2" />

        {/* Straw */}
        <path
          d="M 103 78 L 109 55 L 122 52"
          fill="none"
          stroke="#e53935"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 103 78 L 109 55 L 122 52"
          fill="none"
          stroke={INK}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.35"
        />

        {/* Cup body */}
        <path
          d="M 74 82 H 126 L 120 135 Q 119 138 115 138 H 85 Q 81 138 80 135 Z"
          fill="#fffbeb"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Iced coffee / matcha band */}
        <path
          d="M 76 92 H 124 L 120 133 Q 119 136 115 136 H 85 Q 81 136 80 133 Z"
          fill="#a3e738"
        />
        {/* Cup dome lid */}
        <path
          d="M 71 82 Q 100 66 129 82 Z"
          fill="#ffffff"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <rect
          x="70"
          y="79"
          width="60"
          height="6"
          rx="3"
          fill="#ffffff"
          stroke={INK}
          strokeWidth="2.4"
        />

        <RubberhoseEyes cx={100} cy={107} gap={13} scale={0.9} />
        <path
          d="M 90 120 Q 100 129 110 120"
          fill="none"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    </StickerFrame>
  );
}

/* ── Unified lookup component ─────────────────────────────────────────────── */

const STICKER_COMPONENTS: Record<StickerId, React.ComponentType<StickerProps>> = {
  "ihelp-logo": IHelpLogoSticker,
  "ihelp-oval": IHelpOvalSticker,
  "thai-phra-chom": ThaiPhraChomSticker,
  "thai-it": ThaiItSticker,
  "larb-krabang": LarbKrabangSticker,
  "it-kmitl-stamp": ItKmitlStampSticker,
  "study-fuel": StudyFuelSticker,
};

/**
 * Render any sticker from the iHelp pack by `id`.
 * Use directly for decoration, logos, or iterate `STICKER_IDS` to display the full pack.
 */
export function Sticker({
  id,
  ...props
}: StickerProps & { id: StickerId }) {
  const Component = STICKER_COMPONENTS[id];
  return <Component {...props} />;
}
