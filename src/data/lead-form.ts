// Option lists shared by the demo form (EnquiryForm.astro) and the enrolment
// form (EnrollForm.astro). Values are written into the CRM lead notes and the
// enquiry email as-is, so changing a label changes what the team sees.
import { levels } from "./levels";

export const AGE_OPTIONS = ["4–5 years", "6–7 years", "8–10 years", "11–13 years", "14–17 years", "Adult (18+)"];

export const LEVEL_OPTIONS = ["Complete Beginner", "Beginner", "Intermediate", "Advanced", "Not Sure"];

export const OFFLINE_MODE = "Offline – Coimbatore";
export const CLASS_TYPES = ["Online Individual", "Online Group", OFFLINE_MODE, "Not Sure"];

export const TIME_OPTIONS = ["Weekday after school", "Weekday evening", "Weekend morning", "Weekend afternoon", "Flexible"];

export const DAY_OPTIONS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Courses a parent can enrol in: the five levels plus the special formats.
export const COURSE_OPTIONS = [...levels.map((l) => l.course), "Private 1-to-1 Lessons", "Sibling Class", "Not sure yet – advise me"];
