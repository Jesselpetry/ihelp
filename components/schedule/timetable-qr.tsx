"use client";

import QRCode from "qrcode";

/**
 * A QR code drawn as SVG: soft-cornered modules and rounded finder eyes. Plain
 * SVG, so `html-to-image` captures it without loading anything.
 */
export function QrMark({
  value,
  size,
  color = "#101828",
}: {
  value: string;
  size: number;
  color?: string;
}) {
  const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const data = qr.modules.data;
  const eyes: [number, number][] = [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ];
  const inEye = (x: number, y: number) =>
    eyes.some(([ex, ey]) => x >= ex && x < ex + 7 && y >= ey && y < ey + 7);

  const modules: [number, number][] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (data[y * n + x] && !inEye(x, y)) modules.push([x, y]);
    }
  }

  return (
    <svg
      viewBox={`0 0 ${n} ${n}`}
      width={size}
      height={size}
      role="img"
      aria-label={value}
      style={{ display: "block" }}
    >
      {modules.map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          x={x + 0.06}
          y={y + 0.06}
          width={0.88}
          height={0.88}
          rx={0.26}
          fill={color}
        />
      ))}
      {eyes.map(([x, y]) => (
        <g key={`eye-${x}-${y}`}>
          <rect
            x={x + 0.5}
            y={y + 0.5}
            width={6}
            height={6}
            rx={1.7}
            fill="none"
            stroke={color}
            strokeWidth={1}
          />
          <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.9} fill={color} />
        </g>
      ))}
    </svg>
  );
}
