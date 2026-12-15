import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/content/site";

/**
 * Anything marked data-draft is unfinished: a missing photo, an unanswered question or an
 * unconfirmed claim. `npm run check:release` fails while any of these remain.
 */
export function Photo({ title = "Photo needed", children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`photo ${className}`} data-draft="photo">
      <span><b>{title}</b>{children}</span>
    </div>
  );
}

export function ToConfirm({ children }: { children: ReactNode }) {
  return <p><span className="tbc" data-draft="confirm">To confirm: {children}</span></p>;
}

export function Waiting({ items, suffix }: { items: { title: string; text: string }[]; suffix: string }) {
  return (
    <div className="waiting">
      {items.map((i) => <div key={i.title} data-draft="content"><b>{i.title}: {suffix}</b>{i.text}</div>)}
    </div>
  );
}

type Kind = "fill" | "ghost" | "light";

export function Button({ href, kind = "fill", children }: { href: string; kind?: Kind; children: ReactNode }) {
  const className = `btn ${kind}`;
  if (href.startsWith("https://")) return <a className={className} href={href} target="_blank" rel="noopener">{children}</a>;
  if (!href.startsWith("/")) return <a className={className} href={href}>{children}</a>;
  return <Link className={className} href={href}>{children}</Link>;
}

export function Hero({ title, text, photo, kicker, children }: { title: ReactNode; text: string; photo: string; kicker?: string; children: ReactNode }) {
  return (
    <div className="hero inner">
      <div className="wrap">
        <div>
          {kicker && <p className="age-big">{kicker}</p>}
          <h1>{title}</h1>
          <p>{text}</p>
          <div className="acts">{children}</div>
        </div>
        <div className="scene"><Photo className="big">{photo}</Photo></div>
      </div>
    </div>
  );
}

export function Invite({ title = "Come and see for yourself", text = "Meet the team, see the classrooms and ask us anything.", href = site.book }: { title?: string; text?: string; href?: string }) {
  return (
    <section className="visit">
      <div className="wrap closing">
        <div><h2>{title}</h2><p className="lead">{text}</p></div>
        <Button href={href} kind="light">Book a School Visit</Button>
      </div>
    </section>
  );
}

export function Points({ items }: { items: { title: string; text: string }[] }) {
  return <div className="ways">{items.map((i) => <div key={i.title}><h3>{i.title}</h3><p>{i.text}</p></div>)}</div>;
}

export function Rows({ items }: { items: [string, ReactNode][] }) {
  return <dl className="rows">{items.map(([term, detail]) => <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}</dl>;
}

export function Ticks({ items }: { items: string[] }) {
  return <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
}
