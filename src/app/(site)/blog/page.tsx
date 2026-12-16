import Link from "next/link";
import { Invite, Picture } from "@/components/ui";
import { ARTICLE_ART } from "@/components/smart-icons";
import { articleDate } from "@/lib/dates";
import { pageDetails } from "@/lib/seo";
import { getArticles } from "@/server/content";

const title = "Blog for parents";
const description = "Short, practical reads from ExtraMile Preschool on choosing a preschool, settling in and learning at home.";
export const metadata = { ...pageDetails("/blog", title, description), title };

export default async function Blog() {
  const articles = await getArticles();
  return (
    <>
      <section className="warm">
        <div className="wrap">
          <h1 className="page-title">Blog for parents</h1>
          <p className="lead">Short, practical reads on the early years.</p>
          {!articles.length && <p className="lead">Our first articles are on their way.</p>}
          <ul className="posts">
            {articles.map((a, i) => (
              <li key={a.id}>
                <Picture image={a.photo} art={ARTICLE_ART[i % ARTICLE_ART.length]} />
                <div>
                  <h2><Link href={`/blog/${a.slug}`}>{a.title}</Link></h2>
                  <p>{a.summary}</p>
                  {a.date && <time dateTime={a.date.slice(0, 10)}>{articleDate(a.date)}</time>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Invite />
    </>
  );
}
