import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="warm">
      <div className="wrap">
        <h1>We can&apos;t find that page</h1>
        <p className="lead">The link may be old or mistyped. These will get you back on track.</p>
        <div className="acts more"><Button href="/">Go to the homepage</Button><Button href="/contact" kind="ghost">Contact us</Button></div>
      </div>
    </section>
  );
}
