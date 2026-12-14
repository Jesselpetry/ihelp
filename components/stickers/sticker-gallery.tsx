"use client";

import { Sparkles } from "lucide-react";
import { useLocale, t, type LText } from "@/lib/i18n";
import { SectionTitle } from "@/components/ui/section-title";
import {
  IHelpLogoSticker,
  IHelpOvalSticker,
  ItKmitlStampSticker,
  LarbKrabangSticker,
  STICKER_IDS,
  STICKER_PACK,
  Sticker,
  StudyFuelSticker,
  ThaiItSticker,
  ThaiPhraChomSticker,
} from "@/components/ui/sticker-pack";

const L = {
  title: { th: "ชุดสติกเกอร์ iHelp", en: "iHelp Sticker Pack" },
  subtitle: {
    th: "สติกเกอร์ไดคัตสไตล์เรโทรสำหรับตกแต่งหน้าเว็บ โลโก้ และป้ายประจำคณะ IT KMITL",
    en: "Retro die-cut SVG stickers for decorating pages, logos, and IT KMITL badges",
  },
  collageHeading: {
    th: "ภาพรวมทั้งชุด (Pack Sheet)",
    en: "Pack Sheet Preview",
  },
  gridHeading: {
    th: "รายการสติกเกอร์ทั้งหมด",
    en: "All Stickers",
  },
} satisfies Record<string, LText>;

export function StickerGallery() {
  const { locale } = useLocale();

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 space-y-12">
      <header className="flex flex-col items-center gap-3 text-center">
        <SectionTitle
          icon={<Sparkles className="size-full" strokeWidth={2} />}
          size="display"
          subtitle={t(L.subtitle, locale)}
        >
          {t(L.title, locale)}
        </SectionTitle>
      </header>

      {/* Poster Collage Preview */}
      <section aria-label={t(L.collageHeading, locale)} className="space-y-4">
        <h2 className="text-center text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {t(L.collageHeading, locale)}
        </h2>
        <div className="cutting-mat relative overflow-hidden rounded-3xl border border-white/25 p-6 sm:p-10 shadow-xl">
          <div className="flex flex-col items-center gap-6">
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
              <ThaiPhraChomSticker size={148} tilt={-8} interactive />
              <IHelpOvalSticker size={156} tilt={5} interactive />
              <StudyFuelSticker size={146} tilt={-5} interactive />
            </div>

            <div className="py-2">
              <IHelpLogoSticker size={250} tilt={-2} interactive />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
              <ThaiItSticker size={138} tilt={-6} interactive />
              <LarbKrabangSticker size={122} tilt={7} interactive />
              <ItKmitlStampSticker size={156} tilt={-4} interactive />
            </div>
          </div>
        </div>
      </section>

      {/* Individual Sticker Cards */}
      <section aria-label={t(L.gridHeading, locale)} className="space-y-4">
        <h2 className="text-center text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {t(L.gridHeading, locale)}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STICKER_IDS.map((id) => {
            const meta = STICKER_PACK[id];
            return (
              <div
                key={id}
                className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card p-5 text-center shadow-xs dark:border-white/10"
              >
                <div className="flex min-h-[190px] w-full items-center justify-center rounded-xl bg-muted/40 p-4">
                  <Sticker id={id} interactive />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-foreground">
                    {t(meta.label, locale)}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {t(meta.description, locale)}
                  </p>
                  <code className="mt-1 inline-block rounded-md border border-border/60 bg-muted/60 px-2 py-0.5 font-mono text-[11px] text-foreground">
                    {`<Sticker id="${id}" />`}
                  </code>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
