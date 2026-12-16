"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { SMART_ICONS } from "./smart-icons";

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

type Smart = { icon: keyof typeof SMART_ICONS; name: string; formal: string; activity: string };

export function SmartTabs({ items }: { items: Smart[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = items[active]!;

  const onKeyDown = (e: KeyboardEvent) => {
    const count = items.length;
    const next = e.key === "Home" ? 0 : e.key === "End" ? count - 1 : e.key in STEP ? (active + STEP[e.key]! + count) % count : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="smart">
      <div className="tabs" role="tablist" aria-label="The eight intelligences" onKeyDown={onKeyDown}>
        {items.map((s, i) => (
          <button key={s.name} ref={(el) => { tabs.current[i] = el; }} id={`t${i}`} type="button" role="tab"
            aria-selected={i === active} aria-controls="panel" tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={SMART_ICONS[s.icon]} /></svg>{s.name}
          </button>
        ))}
      </div>
      <div className="panel" role="tabpanel" id="panel" tabIndex={0} aria-labelledby={`t${active}`}>
        <h3>{current.name}</h3>
        <p className="does">{current.activity}.</p>
        <small>Also known as {current.formal} intelligence</small>
      </div>
    </div>
  );
}
