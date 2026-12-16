import { Button, Hero, Invite, PointRows, Shots, Ticks, ToConfirm, photosIn } from "@/components/ui";
import { site } from "@/content/site";
import { getContact, getPage, pageMetadata } from "@/server/content";

export const generateMetadata = () => pageMetadata("campus");

export default async function Campus() {
  const [page, contact] = await Promise.all([getPage("campus"), getContact()]);
  const photos = photosIn(page.look.photos);
  return (
    <>
      <Hero hero={page.hero} art={["home", "nature", "book"]}>
        <Button href={site.book}>Book a School Visit</Button><Button href={contact.map} kind="ghost">Get directions</Button>
      </Hero>
      {!!photos.length && <section><div className="wrap"><h2>{page.look.heading}</h2><Shots photos={photos} /></div></section>}
      <section className="warm">
        <div className="wrap"><h2>{page.spaces.heading}</h2><PointRows items={page.spaces.items} /><ToConfirm>{page.spaces.openQuestion}</ToConfirm></div>
      </section>
      <section className="care">
        <div className="wrap two top">
          <div><h2>{page.safety.heading}</h2><p className="lead">{page.safety.text}</p></div>
          <Ticks items={page.safety.points} />
        </div>
        <div className="wrap"><ToConfirm>{page.safety.openQuestion}</ToConfirm></div>
      </section>
      <Invite {...page.invite} />
    </>
  );
}
