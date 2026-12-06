/**
 * Room and building names, one place for every screen and export.
 *
 * Course data (`y1s2-data.ts`) keeps the registrar's text as it is —
 * `room: "M 22"`, `building: "IT"` — so `schedule:audit --regis` can compare
 * it word for word. This file turns that text into display names:
 *
 *   formatRoom("M 22", "IT")            → { room: "M22", building: "คณะไอที" }
 *   formatRoom("D-304 A", "พระเทพฯ-D")  → { room: "D304A", building: "ตึกพระเทพ" }
 *
 * Add a room to `ROOMS` when a new term brings one; an unlisted room still
 * gets the generic clean-up in `cleanRoomCode()`.
 */
import type { LText } from "@/lib/ltext";

export interface BuildingInfo {
  /** Registrar code, as in `TimeSlot.building`. */
  code: string;
  /** Short name shown next to a room. */
  name: LText;
  /** Longer name for calendar locations and detail views. */
  fullName: LText;
}

export interface RoomInfo {
  /** Registrar text, as in `TimeSlot.room`. */
  raw: string;
  /** Display name. */
  label: string;
  /** Registrar building code. */
  building: string;
  /** Floor, when the registrar text gives one. */
  floor?: number;
  note?: LText;
}

export const BUILDINGS: Record<string, BuildingInfo> = {
  IT: {
    code: "IT",
    name: { th: "คณะไอที", en: "IT Faculty" },
    fullName: { th: "คณะเทคโนโลยีสารสนเทศ สจล.", en: "School of Information Technology, KMITL" },
  },
  "พระเทพฯ-D": {
    code: "พระเทพฯ-D",
    name: { th: "ตึกพระเทพ", en: "Phra Thep Building" },
    fullName: { th: "อาคารพระเทพฯ สจล.", en: "Phra Thep Building, KMITL" },
  },
};

export const ROOMS: RoomInfo[] = [
  // คณะไอที
  { raw: "M 03", label: "M03", building: "IT" },
  { raw: "M 04", label: "M04", building: "IT" },
  { raw: "M 21", label: "M21", building: "IT" },
  { raw: "M 22", label: "M22", building: "IT" },
  { raw: "M 23", label: "M23", building: "IT" },
  { raw: "L203", label: "L203", building: "IT" },
  { raw: "L207", label: "L207", building: "IT" },
  { raw: "slope", label: "Slope", building: "IT" },
  { raw: "Project Based 4 ชั้น 3", label: "Project Based 4", building: "IT", floor: 3 },
  // ตึกพระเทพ
  { raw: "D-201 A", label: "D201A", building: "พระเทพฯ-D" },
  { raw: "D-201 B", label: "D201B", building: "พระเทพฯ-D" },
  { raw: "D-202 A", label: "D202A", building: "พระเทพฯ-D" },
  { raw: "D-202 B", label: "D202B", building: "พระเทพฯ-D" },
  { raw: "D-301 A", label: "D301A", building: "พระเทพฯ-D" },
  { raw: "D-301 B", label: "D301B", building: "พระเทพฯ-D" },
  { raw: "D-302 A", label: "D302A", building: "พระเทพฯ-D" },
  { raw: "D-302 B", label: "D302B", building: "พระเทพฯ-D" },
  { raw: "D-303 B", label: "D303B", building: "พระเทพฯ-D" },
  { raw: "D-304 A", label: "D304A", building: "พระเทพฯ-D" },
  { raw: "D-304 B", label: "D304B", building: "พระเทพฯ-D" },
  { raw: "D-305", label: "D305", building: "พระเทพฯ-D" },
];

const ROOM_BY_RAW = new Map(ROOMS.map((r) => [r.raw, r]));

/** "M 22" → "M22", "D-304 A" → "D304A", "slope" → "Slope". */
export function cleanRoomCode(raw: string): string {
  const trimmed = raw.trim();
  if (/^[A-Za-z]+[\s-]*\d+[\s-]*[A-Za-z]?$/.test(trimmed)) {
    return trimmed.replace(/[\s-]+/g, "").toUpperCase();
  }
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function getBuilding(code: string): BuildingInfo {
  return (
    BUILDINGS[code] ?? {
      code,
      name: { th: code, en: code },
      fullName: { th: code, en: code },
    }
  );
}

/** Display names for a class's room and building. */
export function formatRoom(
  raw: string,
  buildingCode: string,
): { room: string; floor: number | null; building: BuildingInfo } {
  const known = ROOM_BY_RAW.get(raw.trim());
  return {
    room: known?.label ?? cleanRoomCode(raw),
    floor: known?.floor ?? null,
    building: getBuilding(known?.building ?? buildingCode),
  };
}
