"use client";

import { useRef, useState } from "react";
import { Download, ImageDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { t, useLocale, type LText } from "@/lib/i18n";
import type { ScheduledClassSlot } from "@/lib/schedule/y1s2-data";
import {
  POSTER_SIZES,
  TimetablePoster,
  type PosterPerson,
  type PosterSizeId,
} from "./timetable-poster";

type FileFormat = "png" | "pdf";

const PREVIEW_WIDTH = 560; // px, the dialog's preview box

const L = {
  trigger: { th: "บันทึกตารางเรียน", en: "Save timetable" },
  title: { th: "บันทึกตารางเรียน", en: "Save timetable" },
  description: {
    th: "เลือกขนาดและรูปแบบไฟล์ ตัวอย่างด้านล่างคือหน้าตาไฟล์ที่จะได้",
    en: "Pick a size and file type. The preview shows the file you will get.",
  },
  size: { th: "ขนาด", en: "Size" },
  format: { th: "ไฟล์", en: "File" },
  extras: { th: "เพิ่ม", en: "Extras" },
  qr: {
    th: "QR Code มุมขวาล่าง — สแกนดูตารางเรียนหรือเข้าเว็บ iHelp",
    en: "QR code, bottom right — scan to view the timetable or open iHelp",
  },
  save: { th: "บันทึก", en: "Save" },
  saving: { th: "กำลังสร้างไฟล์…", en: "Creating file…" },
  failed: {
    th: "สร้างไฟล์ไม่สำเร็จ ลองอีกครั้ง",
    en: "Couldn't create the file. Try again.",
  },
  cancel: { th: "ยกเลิก", en: "Cancel" },
} satisfies Record<string, LText>;

// 1×1 transparent PNG: stands in for an avatar the browser can't embed (CORS).
const TRANSPARENT_PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

/**
 * Swaps remote <img> sources inside the poster for data URLs, so the capture
 * never waits on the network. An image that can't be fetched in time turns
 * transparent and the initial underneath shows instead.
 */
async function inlineImages(root: HTMLElement): Promise<void> {
  const images = Array.from(root.querySelectorAll("img"));
  await Promise.all(
    images.map(async (img) => {
      if (img.src.startsWith("data:")) return;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(img.src, { mode: "cors", signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) throw new Error(String(res.status));
        const blob = await res.blob();
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(blob);
        });
        img.src = dataUrl;
        await img.decode().catch(() => undefined);
      } catch {
        // A transparent data URL, not display:none — the capture would still
        // try to fetch a hidden image's remote src.
        img.src = TRANSPARENT_PIXEL;
      }
    }),
  );
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-10 shrink-0 text-xs text-muted-foreground">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex rounded-lg border border-border p-0.5 text-xs">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            onClick={() => onChange(o.id)}
            className={cn(
              "cursor-pointer rounded-md px-3 py-1 transition-colors",
              value === o.id
                ? "bg-muted font-semibold text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TimetableExportDialog({
  slots,
  termLabel,
  subtitle,
  person,
  summary,
  siteLabel,
  fileStem,
  qrUrl,
}: {
  slots: ScheduledClassSlot[];
  termLabel: string;
  subtitle: string;
  person: PosterPerson | null;
  summary: string;
  siteLabel: string;
  fileStem: string;
  /** Where the poster's QR code points. */
  qrUrl: string;
}) {
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<PosterSizeId>("16x9");
  const [format, setFormat] = useState<FileFormat>("png");
  const [showQr, setShowQr] = useState(true);
  const [state, setState] = useState<"idle" | "saving" | "failed">("idle");
  const posterRef = useRef<HTMLDivElement>(null);

  const { width, height } = POSTER_SIZES[size];
  const scale = PREVIEW_WIDTH / Math.max(width, height * (16 / 9));
  const previewW = width * scale;
  const previewH = height * scale;

  async function handleSave() {
    const node = posterRef.current;
    if (!node || state === "saving") return;
    setState("saving");
    try {
      // Loaded on demand: neither library belongs in the page bundle.
      const { toPng } = await import("html-to-image");
      await inlineImages(node);
      const dataUrl = await withTimeout(
        toPng(node, {
          width,
          height,
          pixelRatio: 2,
          backgroundColor: "#ffffff",
          imagePlaceholder: TRANSPARENT_PIXEL,
        }),
        20000,
      );
      const name = `${fileStem}-${size}`;

      if (format === "png") {
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = `${name}.png`;
        a.click();
      } else {
        const { jsPDF } = await import("jspdf");
        const isA4 = size !== "16x9";
        const orientation = width >= height ? "landscape" : "portrait";
        const pdf = isA4
          ? new jsPDF({ orientation, unit: "mm", format: "a4" })
          : new jsPDF({ orientation, unit: "pt", format: [width * 0.75, height * 0.75] });
        const pageW = pdf.internal.pageSize.getWidth();
        const pageH = pdf.internal.pageSize.getHeight();
        pdf.addImage(dataUrl, "PNG", 0, 0, pageW, pageH, undefined, "FAST");
        pdf.save(`${name}.pdf`);
      }
      setState("idle");
      setOpen(false);
    } catch {
      setState("failed");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setState("idle");
      }}
    >
      <Button
        type="button"
        size="xs"
        variant="ghost"
        onClick={() => setOpen(true)}
        disabled={slots.length === 0}
        className="text-xs text-muted-foreground hover:text-foreground"
      >
        <ImageDown className="size-3.5" />
        {t(L.trigger, locale)}
      </Button>

      <DialogContent className="sm:max-w-[608px]">
        <DialogHeader>
          <DialogTitle>{t(L.title, locale)}</DialogTitle>
          <DialogDescription className="text-xs">
            {t(L.description, locale)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Segmented
            label={t(L.size, locale)}
            value={size}
            onChange={setSize}
            options={(Object.keys(POSTER_SIZES) as PosterSizeId[]).map((id) => ({
              id,
              label: t(POSTER_SIZES[id].label, locale),
            }))}
          />
          <Segmented
            label={t(L.format, locale)}
            value={format}
            onChange={setFormat}
            options={[
              { id: "png", label: "PNG" },
              { id: "pdf", label: "PDF" },
            ]}
          />
          <div className="flex items-center gap-3">
            <span className="w-10 shrink-0 text-xs text-muted-foreground">{t(L.extras, locale)}</span>
            <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
              <Checkbox
                checked={showQr}
                onCheckedChange={(v) => setShowQr(v === true)}
              />
              {t(L.qr, locale)}
            </label>
          </div>
        </div>

        {/* Preview: the real poster, scaled down. The capture reads the
            unscaled node, so the file is full size. */}
        <div className="flex justify-center rounded-lg border border-border bg-muted/30 p-3">
          <div
            className="overflow-hidden rounded-md border border-border"
            style={{ width: previewW, height: previewH }}
          >
            <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>
              <TimetablePoster
                ref={posterRef}
                size={size}
                slots={slots}
                locale={locale}
                termLabel={termLabel}
                subtitle={subtitle}
                person={person}
                summary={summary}
                siteLabel={siteLabel}
                qr={showQr ? { url: qrUrl } : null}
              />
            </div>
          </div>
        </div>

        {state === "failed" && (
          <p className="text-xs text-destructive">{t(L.failed, locale)}</p>
        )}

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            {t(L.cancel, locale)}
          </Button>
          <Button type="button" onClick={() => void handleSave()} disabled={state === "saving"}>
            {state === "saving" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            {t(state === "saving" ? L.saving : L.save, locale)}
            {state !== "saving" && ` .${format}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
