import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import type { Media } from "@/payload-types";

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

/** A published photo, or the marker saying which one is needed. */
export function Picture({ image, needed, className = "", eager = false }: { image?: number | Media | null; needed: string; className?: string; eager?: boolean }) {
  if (!image || typeof image === "number" || !image.url) return <Photo className={className}>{needed}</Photo>;
  const sizes = [image.sizes?.w480, image.sizes?.w960, image].filter((s) => s?.url && s.width);
  return (
    <img className={`photo real ${className}`} src={image.url} alt={image.alt} width={image.width ?? undefined} height={image.height ?? undefined}
      srcSet={sizes.map((s) => `${s!.url} ${s!.width}w`).join(", ")} sizes="(min-width: 900px) 50vw, 100vw" loading={eager ? "eager" : "lazy"} />
  );
}

export function ToConfirm({ children }: { children?: string | null }) {
  return children && <p><span className="tbc" data-draft="confirm">To confirm: {children}</span></p>;
}

export function Waiting({ items, suffix }: { items: { title: string; text: string }[]; suffix: string }) {
  return (
    <div className="waiting">
      {items.map((i) => <div key={i.title} data-draft="content"><b>{i.title}: {suffix}</b>{i.text}</div>)}
    </div>
  );
}

/** Facts about the page for search engines. Escaped, so edited text can never break out of the tag. */
export function SearchData({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

type Kind = "fill" | "ghost" | "light";

export function Button({ href, kind = "fill", children }: { href: string; kind?: Kind; children: ReactNode }) {
  const className = `btn ${kind}`;
  if (href.startsWith("https://")) return <a className={className} href={href} target="_blank" rel="noopener">{children}</a>;
  if (!href.startsWith("/")) return <a className={className} href={href}>{children}</a>;
  return <Link className={className} href={href}>{children}</Link>;
}

type HeroContent = { title: string; highlight?: string | null; text: string; photo?: number | Media | null };

export function Hero({ hero, needed, kicker, trail, children }: { hero: HeroContent; needed: string; kicker?: string; trail?: ReactNode; children: ReactNode }) {
  return (
    <div className="hero inner">
      <div className="wrap">
        <div>
          {trail}
          {kicker && <p className="age-big">{kicker}</p>}
          <h1>{hero.title}{hero.highlight && <> <span>{hero.highlight}</span></>}</h1>
          <p>{hero.text}</p>
          <div className="acts">{children}</div>
        </div>
        <div className="scene"><Picture className="big" image={hero.photo} needed={needed} eager /></div>
      </div>
    </div>
  );
}

export function Invite({ heading = "Come and see for yourself", text = "Meet the team, see the classrooms and ask us anything.", href = site.book }: { heading?: string; text?: string; href?: string }) {
  return (
    <section className="visit">
      <div className="wrap closing">
        <div><h2>{heading}</h2><p className="lead">{text}</p></div>
        <Button href={href} kind="light">Book a School Visit</Button>
      </div>
    </section>
  );
}

type Point = { title: string; text: string };

export function Points({ items }: { items?: Point[] | null }) {
  return <div className="ways">{items?.map((i) => <div key={i.title}><h3>{i.title}</h3><p>{i.text}</p></div>)}</div>;
}

export function Rows({ items }: { items: [string, ReactNode][] }) {
  return <dl className="rows">{items.map(([term, detail]) => <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}</dl>;
}

/** Editable rows with a title and text. */
export function PointRows({ items }: { items?: Point[] | null }) {
  return <Rows items={(items ?? []).map((i) => [i.title, i.text])} />;
}

export function Ticks({ items }: { items?: { text: string }[] | null }) {
  return <ul>{items?.map((i) => <li key={i.text}>{i.text}</li>)}</ul>;
}
