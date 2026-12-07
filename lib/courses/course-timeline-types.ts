import type { LText } from "@/lib/i18n";
import type { AssetScope } from "@/lib/library/subject-library-ui";

export interface CourseWeekCardData {
  id: string;
  weekNumber: number;
  label: LText;
  title: LText;
  description?: LText;
  scope: "midterm" | "final" | "all";
  docSlug?: string;
  readerHref?: string;
  /** Lecture decks filed under this week. */
  slidesCount: number;
  /** Worksheets, labs and practice sets. */
  handoutsCount: number;
  /** Cheatsheets, recap sheets and handwritten notes. */
  summaryCount: number;
  totalFiles: number;
  quizCount: number;
  videoUrl?: string;
  hasDoc: boolean;
  /** ISO date of the class, for courses running this term (shows "this week"). */
  date?: string;
  /** Not yet released on the course site. */
  upcoming?: boolean;
}

export interface CourseMilestoneCardAction {
  title: LText;
  subtitle: LText;
  href: string;
  badge?: LText;
  questionCount?: number;
  isAvailable: boolean;
}

export interface CourseExamMilestoneData {
  scope: AssetScope;
  title: LText;
  subtitle: LText;
  scopeBadge?: LText;
  studyGuide?: CourseMilestoneCardAction;
  mockExam?: CourseMilestoneCardAction;
}

export interface CourseFoundationsStats {
  totalFiles: number;
  pdfs: number;
  images: number;
  docs: number;
}

export interface CourseFoundationsData {
  summaryMarkdown: string | null;
  officialUrl?: string;
  resourceStats: CourseFoundationsStats;
  libraryHref: string;
}

export interface CourseTimelineData {
  weeks: CourseWeekCardData[];
  midtermMilestone?: CourseExamMilestoneData;
  finalMilestone?: CourseExamMilestoneData;
}

