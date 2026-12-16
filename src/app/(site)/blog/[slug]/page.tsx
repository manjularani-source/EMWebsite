import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Invite, Picture, SearchData } from "@/components/ui";
import { articleDate } from "@/lib/dates";
import { paragraphs } from "@/lib/paragraphs";
import { articleData, pageDetails, trailData } from "@/lib/seo";
import { getArticles, publishedArticleSlugs } from "@/server/content";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = publishedArticleSlugs;

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  const articles = await getArticles();
  return { article: articles.find((a) => a.slug === slug), others: articles.filter((a) => a.slug !== slug).slice(0, 2) };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { article } = await find(params);
  if (!article) return {};
  return { ...pageDetails(`/blog/${article.slug}`, article.seo.title, article.seo.description), title: article.seo.title };
}

export default async function ArticlePage({ params }: Props) {
  const { article, others } = await find(params);
  if (!article) notFound();
  const path = `/blog/${article.slug}`;
  return (
    <>
      <SearchData data={trailData([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: article.title, path }])} />
      <SearchData data={articleData(article)} />
      <section>
        <article className="wrap prose post">
          <nav className="trail" aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li><li><Link href="/blog">Blog</Link></li></ol></nav>
          <h1>{article.title}</h1>
          <p className="byline">By ExtraMile Preschool{article.date && <>, <time dateTime={article.date.slice(0, 10)}>{articleDate(article.date)}</time></>}</p>
          <p className="summary">{article.summary}</p>
          <Picture image={article.photo} eager />
          {article.sections?.map((s) => (
            <div key={s.id}>
              {s.heading && <h2>{s.heading}</h2>}
              {paragraphs(s.text).map((b, i) => b.list ? <ul key={i}>{b.items.map((t) => <li key={t}>{t}</li>)}</ul> : <p key={i}>{b.text}</p>)}
            </div>
          ))}
        </article>
      </section>
      {!!others.length && (
        <section className="warm">
          <div className="wrap">
            <h2>More for parents</h2>
            <ul className="posts plain">{others.map((a) => <li key={a.id}><div><h3><Link href={`/blog/${a.slug}`}>{a.title}</Link></h3><p>{a.summary}</p></div></li>)}</ul>
          </div>
        </section>
      )}
      <Invite />
    </>
  );
}
