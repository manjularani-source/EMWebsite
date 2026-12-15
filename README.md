# ExtraMile Preschool website

Next.js website for ExtraMile Preschool, Nallagandla. Plans and decisions are in [docs/phase-0](docs/phase-0/README.md); the approved designs are in `design/`.

**Status:** Phase 3 (backend) in progress. The enquiry form is not connected to the real CRM. Until `CRM_ENQUIRY_URL` and `CRM_ENQUIRY_KEY` are set, every attempt to send shows the failure message. The site is hidden from search engines.

## Commands

| Command | Does |
|---|---|
| `npm install` | Installs packages |
| `npm run dev` | Runs the site at http://127.0.0.1:3100 |
| `npm test` | Tests the form rules and server checks |
| `npm run test:e2e` | Builds the site and tests every page in Microsoft Edge, including accessibility |
| `npm run check:release` | After a build, lists missing photos, content and confirmations. Fails until none remain |

## Where things are

- `src/content/`: wording, classes, contact details
- `src/app/`: pages, and the design system in `globals.css`
- `src/components/`: shared parts, including the enquiry form
- `src/lib/enquiry.ts`: form rules, used by both the browser and the server
- `src/server/`: server-only code: reading enquiries, spam protection, sending to the CRM
- `tests/stand-in-crm.mjs`: a pretend CRM for tests

## Rules

- Mark anything unfinished with `Photo`, `ToConfirm` or `Waiting`, so `check:release` can find it.
- The form shows success only after the server confirms with a reference.
- No secrets in Git. `.env` files are ignored.
