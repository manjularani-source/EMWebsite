import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button, Hero, Invite, Waiting } from "@/components/ui";
import { ages, awaited, programs } from "@/content/programs";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => programs.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = programs.find((x) => x.slug === slug);
  return p ? { title: `${p.name}, ages ${ages(p)}`, description: p.text } : {};
}

export default async function ProgramPage({ params }: Props) {
  const { slug } = await params;
  const index = programs.findIndex((x) => x.slug === slug);
  const p = programs[index];
  if (!p) notFound();
  const previous = programs[index - 1];
  const next = programs[index + 1];
  const enquire = `/admissions?program=${p.crmCode}#enquire`;

  return (
    <>
      <Hero title={p.name} text={p.text} photo={p.photo} kicker={`Ages ${ages(p)}`}>
        <Button href={enquire}>Enquire about {p.name}</Button><Button href="/curriculum" kind="ghost">How we teach</Button>
      </Hero>
      <section>
        <div className="wrap two top">
          <div><h2>What we focus on</h2><p className="lead">Every class also takes part in activities across the <Link href="/curriculum">eight intelligences</Link>.</p></div>
          <ul className="focus">{p.focus.map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
      </section>
      <section className="warm"><div className="wrap"><h2>Inside {p.name}</h2><Waiting items={awaited} suffix="your content needed" /></div></section>
      <section>
        <div className="wrap">
          <div className="care-line"><div><h2>Need care after class?</h2><p>Daycare is open till 8 PM, Monday to Friday.</p></div><Button href="/daycare" kind="ghost">See daycare</Button></div>
          <nav className="steps-nav" aria-label="Other classes">
            {previous ? <Link href={`/programs/${previous.slug}`}><span>Previous class</span>{previous.name}</Link> : <i />}
            {next && <Link className="next" href={`/programs/${next.slug}`}><span>Next class</span>{next.name}</Link>}
          </nav>
        </div>
      </section>
      <Invite href={enquire} />
    </>
  );
}
