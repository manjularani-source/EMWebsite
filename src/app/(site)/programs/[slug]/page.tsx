import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button, Hero, Invite, SearchData, Ticks, Waiting } from "@/components/ui";
import { ages } from "@/content/crm-classes";
import { pageDetails, trailData } from "@/lib/seo";
import { getClasses, getContact, publishedClassSlugs } from "@/server/content";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = publishedClassSlugs;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getClasses()).find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.name}, ages ${ages(p)}`;
  return { ...pageDetails(`/programs/${slug}`, title, p.text), title };
}

export default async function ProgramPage({ params }: Props) {
  const { slug } = await params;
  const [classes, contact] = await Promise.all([getClasses(), getContact()]);
  const index = classes.findIndex((x) => x.slug === slug);
  const p = classes[index];
  if (!p) notFound();
  const previous = classes[index - 1];
  const next = classes[index + 1];
  const enquire = `/admissions?program=${p.crmCode}#enquire`;
  const lists = [
    { title: "Learning objectives", items: p.objectives, text: "What children should know or be able to do by the end of the year" },
    { title: "Activities", items: p.activities, text: "Five or six examples from this class" },
    { title: "Milestones", items: p.milestones, text: "What parents can expect to notice" },
  ];
  const ready = lists.filter((l) => l.items?.length);
  const awaited = lists.filter((l) => !l.items?.length).map(({ title, text }) => ({ title, text }));
  if (!p.day?.length) awaited.push({ title: "A typical day", text: "The timetable for this class" });

  return (
    <>
      <SearchData data={trailData([{ name: "Home", path: "/" }, { name: "Programs", path: "/programs" }, { name: p.name, path: `/programs/${p.slug}` }])} />
      <Hero hero={{ title: p.name, text: p.text, photo: p.photo }} needed={`${p.name} children at work or play`} kicker={`Ages ${ages(p)}`}
        trail={<nav className="trail" aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li><li><Link href="/programs">Programs</Link></li><li aria-current="page">{p.name}</li></ol></nav>}>
        <Button href={enquire}>Enquire about {p.name}</Button><Button href="/curriculum" kind="ghost">How we teach</Button>
      </Hero>
      <section>
        <div className="wrap two top">
          <div><h2>What we focus on</h2><p className="lead">Every class also takes part in activities across the <Link href="/curriculum">eight intelligences</Link>.</p></div>
          <ul className="focus">{p.focus?.map((f) => <li key={f.text}>{f.text}</li>)}</ul>
        </div>
      </section>
      <section className="warm">
        <div className="wrap">
          <h2>Inside {p.name}</h2>
          {!!ready.length && <div className="inside">{ready.map((l) => <div key={l.title}><h3>{l.title}</h3><Ticks items={l.items} /></div>)}</div>}
          {!!p.day?.length && <><h3>A typical day</h3><ol className="day">{p.day.map((d) => <li key={d.id}><time>{d.time}</time><div><b>{d.title}</b>{d.text}</div></li>)}</ol></>}
          {!!awaited.length && <Waiting items={awaited} suffix="your content needed" />}
        </div>
      </section>
      <section>
        <div className="wrap">
          <div className="care-line"><div><h2>Need care after class?</h2><p>Daycare is open till {contact.daycareCloses}, {contact.daycareDays}.</p></div><Button href="/daycare" kind="ghost">See daycare</Button></div>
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
