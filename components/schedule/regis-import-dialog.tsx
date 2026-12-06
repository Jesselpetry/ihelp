"use client";

import { useState } from "react";
import { FileInput } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { t, useLocale, type LText } from "@/lib/i18n";
import type { RegisIssue, RegisRow } from "@/lib/schedule/regis-import";
import { getMeetingsByCourseSection } from "@/lib/schedule/semester-dates";
import type {
  SemesterTermInfo,
  TimetableCourse,
  UserScheduleSelection,
} from "@/lib/schedule/types";

const L = {
  trigger: { th: "นำเข้าจากสำนักทะเบียน", en: "Import from registrar" },
  title: { th: "นำเข้าตารางจากสำนักทะเบียน", en: "Import from the registrar" },
  description: {
    th: "วางข้อมูลตารางเรียนจาก regis.reg.kmitl.ac.th เพื่อเลือก section ให้ตรงกับที่ลงทะเบียนจริง ข้อมูลถูกอ่านในเบราว์เซอร์นี้เท่านั้น ไม่ถูกส่งไปที่ไหน",
    en: "Paste your timetable data from regis.reg.kmitl.ac.th to pick the sections you actually registered. It is read in this browser only and sent nowhere.",
  },
  step1: {
    th: "เปิดหน้า ตารางเรียน ใน regis.reg.kmitl.ac.th แล้วเปิด DevTools (F12) → แท็บ Network",
    en: "Open the timetable page on regis.reg.kmitl.ac.th, then DevTools (F12) → Network.",
  },
  step2: {
    th: "รีเฟรชหน้า เลือกคำขอ get-regis-result → แท็บ Response → คัดลอกทั้งหมด",
    en: "Reload, pick the get-regis-result request → Response tab → copy all.",
  },
  step3: {
    th: "อย่าวางหรือแชร์ไฟล์ HAR และอย่าคัดลอก headers — มี token ของบัญชีคุณ",
    en: "Never paste or share a HAR file or the request headers — they hold your login token.",
  },
  placeholder: { th: '[{"subject_id":"06016408", …}]', en: '[{"subject_id":"06016408", …}]' },
  check: { th: "ตรวจข้อมูล", en: "Check" },
  apply: { th: "ใช้ section เหล่านี้", en: "Use these sections" },
  cancel: { th: "ยกเลิก", en: "Cancel" },
  wrongTerm: {
    th: "ข้อมูลนี้เป็นของภาคการศึกษาอื่น",
    en: "This data is for a different term",
  },
  allMatch: {
    th: "ข้อมูลของ iHelp ตรงกับสำนักทะเบียนทุกวิชา",
    en: "iHelp's data matches the registrar for every course",
  },
  found: { th: "พบ", en: "Found" },
  sections: { th: "section", en: "sections" },
  mismatches: { th: "จุดที่ไม่ตรงกับข้อมูลของ iHelp", en: "Differences from iHelp's data" },
} satisfies Record<string, LText>;

type Preview = {
  rows: RegisRow[];
  issues: RegisIssue[];
  selection: UserScheduleSelection;
  wrongTerm: boolean;
};

export function RegisImportDialog({
  courses,
  termInfo,
  onApply,
}: {
  courses: TimetableCourse[];
  termInfo: SemesterTermInfo;
  onApply: (selection: UserScheduleSelection) => void;
}) {
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<LText | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);

  function reset() {
    setText("");
    setError(null);
    setPreview(null);
  }

  async function handleCheck() {
    // Loaded on demand so zod and the parser stay out of the page bundle.
    const { compareRegisRows, parseRegisPayload, regisRowsToSelection } =
      await import("@/lib/schedule/regis-import");
    const parsed = parseRegisPayload(text);
    if (!parsed.ok) {
      setError(parsed.error);
      setPreview(null);
      return;
    }
    setError(null);
    setPreview({
      rows: parsed.rows,
      issues: compareRegisRows(parsed.rows, courses, {
        meetingDates: (code, sec) =>
          getMeetingsByCourseSection(code, sec).map((m) => m.isoDate),
      }),
      selection: regisRowsToSelection(parsed.rows, courses),
      wrongTerm:
        parsed.year !== termInfo.academicYear ||
        parsed.semester !== String(termInfo.semester),
    });
  }

  function handleApply() {
    if (!preview || preview.wrongTerm) return;
    onApply(preview.selection);
    setOpen(false);
    reset();
  }

  const pickedCount = preview
    ? Object.keys(preview.selection.theory).length +
      Object.keys(preview.selection.lab).length
    : 0;
  const issues = preview?.issues.filter((i) => i.level !== "info") ?? [];

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <Button
        type="button"
        size="xs"
        variant="outline"
        onClick={() => setOpen(true)}
        className="text-xs"
      >
        <FileInput className="size-3.5" />
        {t(L.trigger, locale)}
      </Button>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t(L.title, locale)}</DialogTitle>
          <DialogDescription className="text-xs">
            {t(L.description, locale)}
          </DialogDescription>
        </DialogHeader>

        <ol className="list-decimal space-y-1 pl-4 text-xs text-muted-foreground">
          <li>{t(L.step1, locale)}</li>
          <li>{t(L.step2, locale)}</li>
          <li className="text-foreground">{t(L.step3, locale)}</li>
        </ol>

        <Textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setPreview(null);
            setError(null);
          }}
          placeholder={t(L.placeholder, locale)}
          spellCheck={false}
          className="h-32 resize-none font-mono text-[11px]"
        />

        {error && <p className="text-xs text-destructive">{t(error, locale)}</p>}

        {preview && (
          <div className="space-y-2 rounded-lg border border-border p-3 text-xs">
            {preview.wrongTerm ? (
              <p className="text-destructive">
                {t(L.wrongTerm, locale)} ({termInfo.academicYear}/{termInfo.semester})
              </p>
            ) : (
              <p className="text-foreground">
                {t(L.found, locale)} {pickedCount}/{preview.rows.length}{" "}
                {t(L.sections, locale)}
              </p>
            )}
            {issues.length === 0 ? (
              <p className="text-muted-foreground">{t(L.allMatch, locale)}</p>
            ) : (
              <div className="space-y-1">
                <p className="font-medium text-foreground">
                  {t(L.mismatches, locale)}
                </p>
                <ul className="max-h-32 space-y-1 overflow-y-auto">
                  {issues.map((issue, i) => (
                    <li
                      key={i}
                      className={cn(
                        issue.level === "error"
                          ? "text-destructive"
                          : "text-muted-foreground",
                      )}
                    >
                      {t(issue.message, locale)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            {t(L.cancel, locale)}
          </Button>
          {preview && !preview.wrongTerm && pickedCount > 0 ? (
            <Button type="button" onClick={handleApply}>
              {t(L.apply, locale)}
            </Button>
          ) : (
            <Button type="button" onClick={() => void handleCheck()} disabled={!text.trim()}>
              {t(L.check, locale)}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
