import { describe, expect, it } from "vitest";
import { programs } from "@/content/programs";
import { PROGRAM_CODES, academicYears, addDays, ageNote, mobileDigits, validate, type Enquiry } from "@/lib/enquiry";

const TODAY = "2026-12-16"; // a Wednesday
const good: Enquiry = {
  parentName: "Sample Parent", phone: "9000000001", email: "", childFirstName: "Sample", childLastName: "", dateOfBirth: "2023-06-15",
  program: "NURSERY", academicYear: "2027-28", visitDate: "", message: "", consent: true,
};
const check = (change: Partial<Enquiry>) => validate({ ...good, ...change }, TODAY);

describe("mobile numbers", () => {
  it.each(["9000000001", "90000 00001", "+91 90000 00001", "+91-90000-00001", "0091 9000000001", "09000000001", "9100000001", "919000000001"])("accepts %s", (n) => {
    expect(mobileDigits(n)).toMatch(/^[6-9]\d{9}$/);
  });
  it("keeps a number that itself starts with 91", () => expect(mobileDigits("9100000001")).toBe("9100000001"));
  it.each(["", "12345", "5000000001", "90000000011", "+1 900 000 0001", "9000000001 ext 2"])("refuses %s", (n) => expect(mobileDigits(n)).toBeNull());
});

describe("enquiry rules", () => {
  it("accepts a complete enquiry with the optional fields empty", () => expect(check({})).toEqual({}));
  it("needs each required field", () => {
    const empty = { ...good, parentName: " ", phone: "", childFirstName: "", dateOfBirth: "", program: "", academicYear: "", consent: false };
    expect(Object.keys(validate(empty, TODAY)).sort()).toEqual(["academicYear", "childFirstName", "consent", "dateOfBirth", "parentName", "phone", "program"]);
  });
  it("checks only the fields asked for", () => expect(validate({ ...good, parentName: "", consent: false }, TODAY, ["parentName"])).toEqual({ parentName: "Please enter your name" }));
  it("refuses impossible, future and very old birth dates", () => {
    for (const dateOfBirth of ["2023-02-31", "2026-12-17", "2001-01-01"]) expect(check({ dateOfBirth }).dateOfBirth).toBeTruthy();
    expect(check({ dateOfBirth: TODAY }).dateOfBirth).toBeUndefined();
  });
  it("takes visits from tomorrow, but only on school days", () => {
    expect(check({ visitDate: TODAY }).visitDate).toContain("tomorrow");
    expect(check({ visitDate: "2026-12-17" }).visitDate).toBeUndefined();
    expect(check({ visitDate: "2026-12-21" }).visitDate).toBeUndefined();
    for (const weekend of ["2026-12-19", "2026-12-20"]) expect(check({ visitDate: weekend }).visitDate).toContain("Monday to Friday");
  });
  it("refuses a class the CRM does not know", () => expect(check({ program: "TODDLER" }).program).toBeTruthy());
  it("refuses a bad email and an over-long message", () => {
    expect(check({ email: "a@b" }).email).toBeTruthy();
    expect(check({ message: "x".repeat(501) }).message).toBeTruthy();
  });
});

describe("academic years", () => {
  it.each([
    ["2026-05-31", ["2025-26", "2026-27"], "2026-27"],
    ["2026-06-01", ["2026-27", "2027-28"], "2026-27"],
    ["2026-10-31", ["2026-27", "2027-28"], "2026-27"],
    ["2026-11-01", ["2026-27", "2027-28"], "2027-28"],
    ["2027-01-10", ["2026-27", "2027-28"], "2027-28"],
  ])("on %s", (day, options, suggested) => expect(academicYears(day)).toEqual({ options, suggested }));
});

describe("age note", () => {
  const note = (dateOfBirth: string, program = "NURSERY") => ageNote({ program, dateOfBirth, academicYear: "2027-28" }, [...programs]);
  it("stays quiet inside the usual range and for daycare", () => {
    expect(note("2024-06-01")).toBe(""); // turns 3 on 1 June
    expect(note("2022-06-02")).toBe(""); // still 4 on 1 June
    expect(note("2015-01-01", "DAYCARE")).toBe("");
  });
  it("speaks up outside it", () => {
    expect(note("2024-06-02")).toContain("ages 3–4");
    expect(note("2022-06-01")).toContain("ages 3–4");
  });
});

it("matches the CRM's programme names", () => expect(PROGRAM_CODES).toEqual(["PLAYGROUP", "NURSERY", "LKG", "UKG", "GRADE_1", "GRADE_2", "DAYCARE"]));
it("adds days across a year end", () => expect(addDays("2026-12-31", 1)).toBe("2027-01-01"));
