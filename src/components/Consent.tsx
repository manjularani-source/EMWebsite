"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { count, countPage, startStatistics } from "@/lib/statistics";

type Choice = "yes" | "no";
const KEY = "statistics";
const ASK = "ask-about-statistics";

// Some private windows refuse storage. The visitor is then simply asked again next time.
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const write = (c: Choice) => { try { localStorage.setItem(KEY, c); } catch { /* see above */ } };

/** Footer link to change the choice at any time. */
export function ChangeChoice() {
  return <button type="button" className="link" onClick={() => window.dispatchEvent(new Event(ASK))}>Cookie choices</button>;
}

/** Asks once, and loads statistics only after "Allow". Rendered only when statistics are set up. */
export function Consent({ id }: { id: string }) {
  const path = usePathname();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    const saved = read();
    // A browser set to "do not sell or share my data" has already answered.
    const refused = (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
    if (saved === "yes" || saved === "no") setChoice(saved);
    else if (refused) setChoice("no");
    else setAsking(true);
    const ask = () => setAsking(true);
    window.addEventListener(ASK, ask);
    return () => window.removeEventListener(ASK, ask);
  }, []);

  useEffect(() => {
    if (choice !== "yes") return;
    startStatistics(id);
    countPage();
  }, [choice, id, path]);

  useEffect(() => {
    const clicked = (e: MouseEvent) => {
      const href = (e.target as Element | null)?.closest?.("a")?.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) count("call_click");
      if (href.startsWith("https://wa.me/")) count("whatsapp_click");
    };
    document.addEventListener("click", clicked);
    return () => document.removeEventListener("click", clicked);
  }, []);

  const answer = (next: Choice) => {
    write(next);
    setAsking(false);
    if (choice === "yes" && next === "no") {
      // Remove Google's cookies and reload, which is the only way to unload its script.
      const domains = window.location.hostname.split(".").map((_, i, all) => all.slice(i).join("."));
      for (const name of document.cookie.split("; ").map((c) => c.split("=")[0]!).filter((n) => /^_g(a|id|cl)/.test(n))) {
        for (const end of ["", ...domains.map((d) => `; domain=${d}`)]) document.cookie = `${name}=; path=/; max-age=0${end}`;
      }
      window.location.reload();
      return;
    }
    setChoice(next);
  };

  if (!asking) return null;
  return (
    <section className="consent" aria-label="Cookie choices">
      <p><b>May we count your visit?</b> With your permission, Google Analytics cookies show us which pages help parents. We never send it your details or your child&apos;s. <Link href="/privacy-policy#statistics">Read more</Link></p>
      <div><button type="button" className="btn ghost" onClick={() => answer("no")}>No thanks</button><button type="button" className="btn ghost" onClick={() => answer("yes")}>Allow</button></div>
    </section>
  );
}
