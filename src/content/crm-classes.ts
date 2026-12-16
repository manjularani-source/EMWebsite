/** The CRM's Programme values for classes. Changing one breaks how enquiries are filed. */
export const CRM_CLASSES = [
  { label: "Playgroup", value: "PLAYGROUP" },
  { label: "Nursery", value: "NURSERY" },
  { label: "LKG", value: "LKG" },
  { label: "UKG", value: "UKG" },
  { label: "Grade 1", value: "GRADE_1" },
  { label: "Grade 2", value: "GRADE_2" },
] as const;

export const PROGRAM_CODES: string[] = [...CRM_CLASSES.map((c) => c.value), "DAYCARE"];

/** What the enquiry form needs to know about a class. */
export type ClassChoice = { crmCode: string; name: string; minAge: number; maxAge: number };
export const ages = (p: { minAge: number; maxAge: number }) => `${p.minAge}–${p.maxAge}`;
