"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import emblem from "@/assets/emblem.png";
import wordmark from "@/assets/wordmark.png";
import { site, type menu } from "@/content/site";

export function Header({ items }: { items: typeof menu }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header>
      <div className="wrap bar">
        <Link className="brand" href="/" aria-label="ExtraMile Preschool home">
          <Image src={emblem} alt="" loading="eager" />
          <Image src={wordmark} alt="" loading="eager" />
        </Link>
        <nav id="nav" className={open ? "open" : undefined} aria-label="Main">
          <ul>
            {items.map((m) => (
              <li key={m.href}>
                <Link href={m.href} aria-current={path === m.href ? "page" : undefined} onClick={() => setOpen(false)}>{m.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link className="btn fill book" href={site.book}>Book a School Visit</Link>
        <button ref={toggle} type="button" className="btn ghost menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>Menu</button>
      </div>
    </header>
  );
}
