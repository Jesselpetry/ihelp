"use client";

import { useEffect } from "react";
import { recordCourseVisit } from "@/lib/home/course-visits";

/** Counts a visit to this course for the home page's วิชามาแรง. Renders nothing. */
export function CourseVisitTracker({ code }: { code: string }) {
  useEffect(() => {
    recordCourseVisit(code);
  }, [code]);
  return null;
}
