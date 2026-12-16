import { notFound } from "next/navigation";

/** Any address without a page. Needed because the website and /admin have separate layouts. */
export default function Missing() {
  notFound();
}
