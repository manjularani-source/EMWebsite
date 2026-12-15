"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ages, programs } from "@/content/programs";
import { site } from "@/content/site";
import { PROGRAM_CODES, STEP_ONE, STEP_TWO, academicYears, addDays, ageNote, isoDate, validate, type Enquiry, type Errors, type Field } from "@/lib/enquiry";
import { WhatsAppButton } from "./WhatsApp";

const EMPTY: Enquiry = { parentName: "", phone: "", email: "", childFirstName: "", childLastName: "", dateOfBirth: "", program: "", academicYear: "", visitDate: "", message: "", consent: false };
const focus = (id: string) => document.getElementById(id)?.focus();

export function EnquiryForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState<1 | 2>(1);
  const [status, setStatus] = useState<"editing" | "sending" | "failed">("editing");
  const [reference, setReference] = useState("");
  const [today, setToday] = useState("");
  const box = useRef<HTMLDivElement>(null);
  // One id per enquiry. A retry reuses it, so the CRM can recognise a repeat.
  const submissionId = useRef("");

  // The page is pre-built, so anything based on today's date or the link is filled in by the browser.
  useEffect(() => {
    const now = isoDate(new Date());
    const wanted = new URLSearchParams(window.location.search).get("program") ?? "";
    setToday(now);
    setValues((v) => ({ ...v, academicYear: academicYears(now).suggested, program: PROGRAM_CODES.includes(wanted) ? wanted : v.program }));
  }, []);

  // On phones, hide the floating WhatsApp button while the form is on screen so it never covers a field.
  useEffect(() => {
    if (!box.current) return;
    const seen = new IntersectionObserver(([e]) => document.body.classList.toggle("form-on", !!e?.isIntersecting));
    seen.observe(box.current);
    return () => { seen.disconnect(); document.body.classList.remove("form-on"); };
  }, []);

  // Problems are shown on Continue or Send, then update as the parent types. Checking on blur would
  // move the button mid-click and swallow the click.
  const set = (field: Field, value: string | boolean) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (errors[field]) setErrors({ ...errors, [field]: validate(next, today, [field])[field] });
  };
  /** Shows any problems and moves to the first one. */
  const passes = (fields: Field[]) => {
    const found = validate(values, isoDate(new Date()), fields);
    const first = fields.find((f) => found[f]);
    flushSync(() => {
      setErrors(found);
      if (first) setStep(STEP_ONE.includes(first) ? 1 : 2);
    });
    if (first) focus(first);
    return !first;
  };
  const go = (to: 1 | 2) => {
    flushSync(() => setStep(to));
    box.current?.scrollIntoView();
    document.getElementById(to === 1 ? "parentName" : "program")?.focus({ preventScroll: true });
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    // Enter on step one continues; it must never skip to sending.
    if (step === 1) return passes(STEP_ONE) ? go(2) : undefined;
    if (status === "sending" || !passes([...STEP_ONE, ...STEP_TWO])) return;
    submissionId.current ||= crypto.randomUUID();
    setStatus("sending");
    let accepted = "";
    try {
      const reply = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, submissionId: submissionId.current }),
        signal: AbortSignal.timeout(20_000),
      });
      const data: { ok?: unknown; reference?: unknown } = await reply.json();
      if (reply.ok && data.ok === true && typeof data.reference === "string") accepted = data.reference;
    } catch {
      // No connection, a timeout or an unreadable reply: treated as not received.
    }
    flushSync(() => {
      if (accepted) setReference(accepted);
      setStatus(accepted ? "editing" : "failed");
    });
    focus("result");
    document.getElementById("result")?.scrollIntoView({ block: "center" });
  }

  if (reference) {
    return (
      <div className="formbox" ref={box}>
        <div id="result" tabIndex={-1}>
          <h3>Thank you. We have your enquiry.</h3>
          <p>Your reference is <b>{reference}</b>.</p>
          <p>We&apos;ll call you to answer your questions and confirm a visit time.</p>
          <WhatsAppButton className="btn ghost">Message us on WhatsApp</WhatsAppButton>
        </div>
      </div>
    );
  }

  const field = (id: Field, label: ReactNode, control: (p: ReturnType<typeof common>) => ReactNode, hint?: string) => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <small id={`${id}-h`}>{hint}</small>}
      {control(common(id, hint))}
      <p className="err" id={`${id}-e`}>{errors[id]}</p>
    </div>
  );
  const common = (id: Field, hint?: string) => ({
    id,
    name: id,
    "aria-invalid": errors[id] ? true : undefined,
    "aria-describedby": [errors[id] && `${id}-e`, hint && `${id}-h`].filter(Boolean).join(" ") || undefined,
    value: values[id] as string,
    onChange: (e: { target: { value: string } }) => set(id, e.target.value),
  });
  const optional = (label: string) => <>{label} <i>(optional)</i></>;
  const years = today ? academicYears(today).options : [];
  const sending = status === "sending";

  return (
    <div className="formbox" ref={box}>
      <form noValidate onSubmit={submit} aria-label="Admission enquiry">
        <p className="progress" aria-live="polite"><b>Step {step} of 2</b> <span>{step === 1 ? "You and your child" : "Admission details"}</span></p>

        <fieldset hidden={step !== 1}>
          <legend className="sr">You and your child</legend>
          {field("parentName", "Your name", (p) => <input {...p} required autoComplete="name" maxLength={150} />)}
          {field("phone", "Mobile number", (p) => <input {...p} required type="tel" autoComplete="tel" maxLength={20} />, "We'll call or WhatsApp you on this number")}
          {field("email", optional("Email"), (p) => <input {...p} type="email" autoComplete="email" maxLength={200} />)}
          <div className="pair">
            {field("childFirstName", "Child's first name", (p) => <input {...p} required autoComplete="off" maxLength={100} />)}
            {field("childLastName", optional("Child's last name"), (p) => <input {...p} autoComplete="off" maxLength={100} />)}
          </div>
          {field("dateOfBirth", "Child's date of birth", (p) => <input {...p} required type="date" max={today || undefined} />)}
          {step === 1 && <button className="btn fill">Continue</button>}
        </fieldset>

        <fieldset hidden={step !== 2} disabled={sending}>
          <legend className="sr">Admission details</legend>
          {field("program", "Class", (p) => (
            <select {...p} required>
              <option value="">Choose a class</option>
              {programs.map((x) => <option key={x.crmCode} value={x.crmCode}>{x.name}, ages {ages(x)}</option>)}
              <option value="DAYCARE">Daycare</option>
            </select>
          ))}
          <p className="note" role="status">{ageNote(values)}</p>
          {field("academicYear", "Academic year", (p) => <select {...p} required>{years.map((y) => <option key={y}>{y}</option>)}</select>)}
          {field("visitDate", optional("Preferred visit date"), (p) => <input {...p} type="date" min={today ? addDays(today, 1) : undefined} />, "Monday to Saturday. We'll call to confirm a time")}
          {field("message", optional("Anything you'd like us to know?"), (p) => <textarea {...p} rows={3} maxLength={500} />)}
          <div className="field">
            <div className="check">
              <input type="checkbox" id="consent" required checked={values.consent} aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent && "consent-e"} onChange={(e) => set("consent", e.target.checked)} />
              <span><label htmlFor="consent">I agree that ExtraMile Preschool may use these details to contact me about admissions by call, WhatsApp or email.</label> Read our <Link href="/privacy-policy" target="_blank">privacy policy</Link>.</span>
            </div>
            <p className="err" id="consent-e">{errors.consent}</p>
          </div>
          {step === 2 && (
            <div className="acts">
              <button className="btn fill" disabled={sending}>{sending ? "Sending..." : status === "failed" ? "Try again" : "Send enquiry"}</button>
              <button type="button" className="btn ghost" onClick={() => go(1)}>Back</button>
            </div>
          )}
        </fieldset>
      </form>
      {status === "failed" && (
        <div id="result" tabIndex={-1} role="alert">
          <h3>Sorry, we couldn&apos;t confirm your enquiry.</h3>
          <p>Your details are still here. Please try again, or call us on <a href={site.tel}>{site.phone}</a>.</p>
          <WhatsAppButton className="link">Message us on WhatsApp</WhatsAppButton>
        </div>
      )}
    </div>
  );
}
