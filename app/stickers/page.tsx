import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { StickerGallery } from "@/components/stickers/sticker-gallery";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `ชุดสติกเกอร์ — ${SITE.name}`,
  description: "ชุดสติกเกอร์ไดคัตสไตล์เรโทรของ iHelp และ IT KMITL",
  alternates: { canonical: "/stickers" },
};

export default function StickersPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <StickerGallery />
      </main>
    </>
  );
}
