/** Teams a job can belong to, in the order the Careers page lists them. `label` is what a visitor sees. */
export const JOB_TEAMS = [
  { value: "technology", label: "Technology" },
  { value: "business", label: "Business & sales" },
  { value: "corporate", label: "Corporate functions" },
] as const;

export type JobTeam = (typeof JOB_TEAMS)[number]["value"];

export const jobPath = (slug: string) => `/careers/${slug}`;

/** Open on `now`: no closing date, or one that is today or later in Vietnam (the whole closing day counts). */
export const isOpen = (j: { validThrough?: string | null }, now = new Date()): boolean =>
  !j.validThrough || j.validThrough.slice(0, 10) >= new Date(now.getTime() + 7 * 3600_000).toISOString().slice(0, 10);

export const JOB_APPLY_EMAIL = "careers@savis-group.com";
export const JOB_OFFICE = "9th floor, Viet A Tower, 9 Duy Tan, Cau Giay, Hanoi";

/** Shown under “What we offer” when a job does not list its own points. */
export const STANDARD_OFFERS = [
  "Competitive pay based on ability, with year-end, project, performance and holiday bonuses",
  "Full social, health and unemployment insurance under Vietnamese labor law, plus an annual health check",
  "Training in Vietnam and abroad, and structured onboarding on processes, technology and the role",
  "Projects with international partners and multinational technology companies",
  "Annual teambuilding, the SAVIS Olympic, the Year End Party, sports clubs and other culture events",
] as const;

export const DEFAULT_WORKING_HOURS = "Monday to Friday, 8:00-12:00 and 13:30-17:30, plus Saturday morning.";

/** Employment types; values are the schema.org JobPosting ones, labels what a visitor sees. */
export const JOB_TYPES = [
  { value: "FULL_TIME", label: "Full time" },
  { value: "PART_TIME", label: "Part time" },
  { value: "CONTRACTOR", label: "Contract" },
  { value: "INTERN", label: "Internship" },
  { value: "TEMPORARY", label: "Temporary" },
] as const;

export type JobType = (typeof JOB_TYPES)[number]["value"];

/** The Hanoi office, for the job's place of work in structured data. */
export const HANOI_OFFICE = {
  streetAddress: "9th floor, Viet A Tower, 9 Duy Tan",
  addressLocality: "Cau Giay, Hanoi",
  addressCountry: "VN",
} as const;
