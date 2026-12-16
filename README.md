# ExtraMile Preschool website

Next.js website for ExtraMile Preschool, Nallagandla. Plans and decisions are in [docs/phase-0](docs/phase-0/README.md); the approved designs are in `design/`.

**Status:** Phase 3 (backend) built, awaiting review. The enquiry form is not connected to the real CRM. Until `CRM_ENQUIRY_URL` and `CRM_ENQUIRY_KEY` are set, every attempt to send shows the failure message. The site is hidden from search engines.

## Commands

| Command | Does |
|---|---|
| `npm install` | Installs packages |
| `npm run content:setup` | Creates or updates the content database, and fills in the approved wording the first time. Safe to repeat |
| `npm run dev` | Runs the site at http://127.0.0.1:3100 |
| `npm run cms:types` | Run after changing anything in `src/cms`: updates generated types |
| `npm run cms:migration name` | Run after changing content fields: writes the database change for review |
| `npm run alert:test` | Sends a test email to the addresses in `ALERT_EMAIL_TO` |
| `npm test` | Tests the form rules and server checks |
| `npm run test:e2e` | Builds the site and tests every page and the admin area in Microsoft Edge, using a throwaway content system |
| `npm run check:release` | Builds the site, then lists what is unfinished. Fails until every confirmation is settled. Photos can follow later |

## First run

1. Copy `.env.example` to `.env.local` and set `PAYLOAD_SECRET` to 32 or more random characters.
2. Run `npm run content:setup`, then `npm run dev`.
3. Open http://127.0.0.1:3100/admin and create the first account. It becomes the owner.

On a live server, creating the first account is refused unless `ALLOW_FIRST_OWNER=true`. Remove that setting afterwards.

Node.js 24.22.3 or later is required by Payload.

## Where things are

- `docs/editor-guide.md`: how staff update the website
- `src/cms/`: content types, roles and publishing rules. `setup.ts` loads the approved wording
- `src/content/`: starting wording used by `setup.ts`, fixed links and the CRM's class values. **Edit live wording in `/admin`, not here**
- `src/migrations/`: database changes
- `website.db` and `media/`: the content and photos. Not in Git, so both need backing up
- `src/app/(site)/`: pages, and the design system in `globals.css`
- `src/app/(payload)/`: the admin area
- `src/components/`: shared parts, including the enquiry form
- `src/lib/enquiry.ts`: form rules, used by both the browser and the server
- `src/server/`: server-only code: reading content and enquiries, spam protection, sending to the CRM
- `tests/stand-in-crm.mjs`: a pretend CRM for tests

## Rules

- Mark what must be settled before launch with `data-draft` (`ToConfirm` does this), and what can follow with `data-later`, so `check:release` can find it.
- `deploy/` holds the server scripts. See [docs/phase-6/server-scripts.md](docs/phase-6/server-scripts.md).
- The form shows success only after the server confirms with a reference.
- No secrets in Git. `.env` files are ignored.
