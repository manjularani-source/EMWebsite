/**
 * Enquiry form rules, shared by the browser and the server.
 * Dates are plain "YYYY-MM-DD" strings so that time zones cannot shift them by a day.
 */
import { ages, PROGRAM_CODES, type ClassChoice } from "@/content/crm-classes";

export type Enquiry = {
  parentName: string;
  phone: string;
  email: string;
  childFirstName: string;
  childLastName: string;
  dateOfBirth: string;
  program: string;
  academicYear: string;
  visitDate: string;
  message: string;
  consent: boolean;
};
export type Field = keyof Enquiry;
export type Errors = Partial<Record<Field, string>>;

export const STEP_ONE: Field[] = ["parentName", "phone", "email", "childFirstName", "childLastName", "dateOfBirth"];
export const STEP_TWO: Field[] = ["program", "academicYear", "visitDate", "message", "consent"];
export { PROGRAM_CODES };

const pad = (n: number) => String(n).padStart(2, "0");
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** True only for real calendar dates: rejects 2023-02-31. */
const isRealDate = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!));
  return d.toISOString().slice(0, 10) === s;
};

export function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The 10-digit mobile number, or null. Accepts spaces, +91, 0091 and a leading 0. */
export function mobileDigits(input: string) {
  if (!/^[\d\s()+.-]+$/.test(input)) return null;
  const digits = input.replace(/\D/g, "").replace(/^(?:0091|91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

const yearLabel = (start: number) => `${start}-${pad((start + 1) % 100)}`;

/** Current and next academic year (June to May). From November, the coming June is suggested, as in the CRM. */
export function academicYears(today: string) {
  const year = +today.slice(0, 4);
  const month = +today.slice(5, 7);
  const current = month >= 6 ? year : year - 1;
  const suggested = month >= 6 && month <= 10 ? current : current + 1;
  return { options: [yearLabel(current), yearLabel(current + 1)], suggested: yearLabel(suggested) };
}

export function validate(v: Enquiry, today: string, fields: Field[] = [...STEP_ONE, ...STEP_TWO]): Errors {
  const t = (f: Exclude<Field, "consent">) => v[f].trim();
  const rules: Record<Field, () => string | false> = {
    parentName: () => (!t("parentName") ? "Please enter your name" : t("parentName").length > 150 && "Please use 150 characters or fewer"),
    phone: () => !mobileDigits(v.phone) && "Please enter a 10-digit Indian mobile number",
    email: () => !!t("email") && (t("email").length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t("email"))) && "Please check the email address",
    childFirstName: () => (!t("childFirstName") ? "Please enter your child's first name" : t("childFirstName").length > 100 && "Please use 100 characters or fewer"),
    childLastName: () => t("childLastName").length > 100 && "Please use 100 characters or fewer",
    dateOfBirth: () => {
      if (!isRealDate(v.dateOfBirth)) return "Please enter your child's date of birth";
      if (v.dateOfBirth > today) return "The date of birth can't be in the future";
      return +v.dateOfBirth.slice(0, 4) < +today.slice(0, 4) - 15 && "Please check the year";
    },
    program: () => !PROGRAM_CODES.includes(v.program) && "Please choose a class",
    academicYear: () => !academicYears(today).options.includes(v.academicYear) && "Please choose an academic year",
    visitDate: () => {
      if (!v.visitDate) return false;
      if (!isRealDate(v.visitDate) || v.visitDate <= today) return "Please choose a date from tomorrow onwards";
      return [0, 6].includes(new Date(`${v.visitDate}T00:00:00Z`).getUTCDay()) && "Visits are from Monday to Friday. Please choose another day";
    },
    message: () => t("message").length > 500 && "Please use 500 characters or fewer",
    consent: () => !v.consent && "Please tick the box so we can contact you",
  };
  const errors: Errors = {};
  for (const f of fields) {
    const message = rules[f]();
    if (message) errors[f] = message;
  }
  return errors;
}

/** A gentle note when the child's age on 1 June falls outside the class's usual range. Never blocks. */
export function ageNote(v: Pick<Enquiry, "program" | "dateOfBirth" | "academicYear">, classes: ClassChoice[]) {
  const p = classes.find((x) => x.crmCode === v.program);
  if (!p || !isRealDate(v.dateOfBirth) || !v.academicYear) return "";
  const [y, m, d] = v.dateOfBirth.split("-").map(Number) as [number, number, number];
  const age = +v.academicYear.slice(0, 4) - y - (m > 6 || (m === 6 && d > 1) ? 1 : 0);
  if (age >= p.minAge && age <= p.maxAge) return "";
  return `This class is usually for ages ${ages(p)}. You can still send your enquiry, and we'll help you find the right class.`;
}
