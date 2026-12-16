# Phase 5: search engines and visitor statistics

**Status: built and tested on this PC, 16 December 2026. Nothing is online.** The site stays hidden from search engines, and statistics stay off, until launch.

## What was added

| | |
|---|---|
| Page details | One official address, title, description and share picture for each of the 15 pages |
| School details | Name, address, phone, email and map link, in the form search engines read (`Preschool`) |
| Questions | The Admissions questions, marked up. Google may not display them specially |
| Class pages | A Home / Programs / Class trail at the top |
| `/sitemap.xml`, `/robots.txt` | The list of pages, kept up to date with `/admin` |
| Share picture | `public/share-card.png`, shown when a link is shared. Redo it with the high-resolution logo |
| Statistics | Google Analytics or Tag Manager, loaded only after a visitor presses Allow |

## Decisions

1. **Hidden unless told otherwise.** Only `SEARCH_ENGINES=allow`, set at launch, lets search engines in.
2. **No rating in the school details.** Google does not allow schools to mark up reviews about themselves.
3. **No opening hours in the school details yet.** The school is open Monday to Friday from 8 AM, with daycare till 8 PM, but class closing times are not confirmed. Set the hours on the Google Business Profile.
4. **No separate Nallagandla page yet.** The homepage already covers "preschool in Nallagandla". A second page saying the same could compete with it. It is worth building once there are real local facts, such as nearby communities, travel and parking.
5. **Meta Pixel is not included.** It can collect what people type into forms, and this form holds children's details. It needs a privacy review first. Tag Manager could add it, so access to Tag Manager must be limited.

## Statistics and privacy

- Before an answer, or after No thanks, nothing is loaded from Google and nothing is stored except the answer itself.
- Counted: pages visited, WhatsApp taps, call taps, enquiry accepted, enquiry failed.
- Never sent: anything typed into the form, the reference, the class chosen, or the rest of the web address. Only campaign tags such as `utm_source` are kept.
- A browser set to refuse tracking counts as No. Staff previews are not counted.
- "Cookie choices" in the footer changes the answer and removes Google's cookies.
- The privacy policy shows the matching wording by itself. It is still a draft for an adviser to review.

## Setting up Google Analytics

Done by the account owner, with a school-owned Google account.

1. At analytics.google.com, create an account and a web data stream for `https://extramilepreschool.in`.
2. In the stream, **switch off Enhanced measurement**. The website already counts pages and clicks, so leaving it on would count twice and record form activity.
3. Copy the ID starting `G-` into `STATISTICS_ID` and build the site again.
4. After launch, mark `enquiry_accepted` as a key event.

## At launch

1. Finish everything listed by `npm run check:release`.
2. Set `SEARCH_ENGINES=allow`, and `STATISTICS_ID` if wanted, then build.
3. Add the domain in Google Search Console and submit `https://extramilepreschool.in/sitemap.xml`.
4. Correct the Google Business Profile: PIN 500019, opening time 8 AM, website `extramilepreschool.in`. Name, address and phone should match the website.
5. Check the homepage with Google's Rich Results Test and validator.schema.org.

## Tests

- 72 unit tests and 58 browser tests pass, including accessibility of the cookie question at three widths.
- Google's script is replaced by an empty one in tests. **Not tested:** a real Analytics account, Google's own validators (they need the site online), Safari, Chrome and Firefox.
