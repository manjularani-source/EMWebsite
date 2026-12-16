import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import type { Media } from "@/payload-types";
import { ART_ICONS, type ArtIcon } from "./smart-icons";

/*
 * data-draft marks what must be settled before launch: `npm run check:release` fails while any remain.
 * data-later marks what can follow after launch, such as photos. The same check only lists those.
 */

/** A drawing that stands in until a real photo is uploaded. One main drawing and up to two small ones. */
export function Art({ icons: [main, ...small], className = "" }: { icons: ArtIcon[]; className?: string }) {
  return (
    <div className={`photo art ${className}`} data-later="photo" aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <circle className="glow" cx="100" cy="100" r="62" />
        <path className="main" transform="translate(58 58) scale(3.5)" d={ART_ICONS[main!]} />
        {small.map((icon, i) => (
          <g key={icon} transform={i ? "translate(44 152)" : "translate(152 50)"}>
            <circle className="dot" r="21" /><path transform="translate(-12 -12)" d={ART_ICONS[icon]} />
          </g>
        ))}
      </svg>
    </div>
  );
}

const published = (image?: number | Media | null) => (image && typeof image !== "number" && image.url ? image : null);

/** A published photo, or the drawing that stands in for it. With no drawing, nothing is shown. */
export function Picture({ image, art, className = "", eager = false }: { image?: number | Media | null; art?: ArtIcon[]; className?: string; eager?: boolean }) {
  const photo = published(image);
  if (!photo) return art ? <Art icons={art} className={className} /> : null;
  const sizes = [photo.sizes?.w480, photo.sizes?.w960, photo].filter((s) => s?.url && s.width);
  return (
    <img className={`photo real ${className}`} src={photo.url!} alt={photo.alt} width={photo.width ?? undefined} height={photo.height ?? undefined}
      srcSet={sizes.map((s) => `${s!.url} ${s!.width}w`).join(", ")} sizes="(min-width: 900px) 50vw, 100vw" loading={eager ? "eager" : "lazy"} />
  );
}

/** Only the photos that have been uploaded, so one or two still look deliberate. */
export function photosIn(rows?: { photo?: number | Media | null }[] | null) {
  return (rows ?? []).flatMap((r) => published(r.photo) ?? []);
}

/** The same, for plain lists. A photo chosen twice shows once. */
export const photosOf = (images: (number | Media | null | undefined)[]) =>
  images.flatMap((i) => published(i) ?? []).filter((p, i, all) => all.findIndex((q) => q.id === p.id) === i);

export function Shots({ photos }: { photos: Media[] }) {
  return <div className={`shots n${photos.length}`}>{photos.map((p) => <Picture key={p.id} image={p} />)}</div>;
}

export function ToConfirm({ children }: { children?: string | null }) {
  return children && <p><span className="tbc" data-draft="confirm">To confirm: {children}</span></p>;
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

export function Hero({ hero, art, kicker, trail, children }: { hero: HeroContent; art: ArtIcon[]; kicker?: string; trail?: ReactNode; children: ReactNode }) {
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
        <div className="scene"><Picture className="big" image={hero.photo} art={art} eager /></div>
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
