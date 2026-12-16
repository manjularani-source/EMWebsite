/** Visitor statistics. Nothing is loaded or stored until the visitor agrees, and nothing typed into the form is ever sent. */

export type Kind = "G" | "GTM";
export type Moment = "enquiry_accepted" | "enquiry_failed" | "whatsapp_click" | "call_click";

/** A Google Analytics ID (G-...) or a Tag Manager ID (GTM-...). Anything else is ignored. */
export const statisticsId = (value = process.env.STATISTICS_ID) => (/^(G|GTM)-[A-Z0-9]{4,14}$/.test(value ?? "") ? value! : null);

/** Keeps only the tags that say which advert or post a visit came from. Everything else in the address is dropped. */
export function cleanAddress(address: string) {
  const url = new URL(address);
  const kept = [...url.searchParams].filter(([name]) => /^(utm_(source|medium|campaign|content|term)|gclid|gbraid|wbraid)$/.test(name));
  return `${url.origin}${url.pathname}${kept.length ? `?${new URLSearchParams(kept)}` : ""}`;
}

type Statistics = { dataLayer?: unknown[] };
const store = () => window as unknown as Statistics;
let running: Kind | null = null;

// Google's script only accepts its own commands as an "arguments" object, not as an array.
function google(..._command: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  store().dataLayer!.push(arguments);
}

export function startStatistics(id: string) {
  if (running) return;
  running = id.startsWith("GTM-") ? "GTM" : "G";
  store().dataLayer = [];
  if (running === "G") {
    google("js", new Date());
    google("set", { page_location: cleanAddress(window.location.href), allow_google_signals: false, allow_ad_personalization_signals: false });
    google("config", id, { send_page_view: false });
  } else {
    store().dataLayer!.push({ "gtm.start": Date.now(), event: "gtm.js" });
  }
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/${running === "G" ? "gtag/js" : "gtm.js"}?id=${id}`;
  document.head.append(script);
}

function send(name: string, details: Record<string, string> = {}) {
  if (running === "G") google("event", name, details);
  if (running === "GTM") store().dataLayer!.push({ event: name, ...details });
}

/** Counts something a visitor did. Does nothing unless they agreed to statistics. */
export const count = (moment: Moment) => send(moment);

export function countPage() {
  const page_location = cleanAddress(window.location.href);
  if (running === "G") google("set", { page_location });
  // Tag Manager already counts the first page itself; later ones use this event.
  send(running === "GTM" ? "page_change" : "page_view", { page_location });
}
