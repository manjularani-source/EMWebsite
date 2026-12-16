# Phase 4: connecting the website to the CRM

**Status: waiting for approval. The real CRM has not been changed.** Everything here was built and tested on a separate copy of the CRM's code with made-up data.

The exact change is in [crm-change.patch](crm-change.patch).

## What would change in the CRM

| # | Change | Why |
|---|---|---|
| 1 | A new entrance, `POST /api/integrations/website/enquiries`, that only the website can use | Website enquiries arrive in My Day as New, source Website, Nallagandla |
| 2 | Enquiry numbers follow the highest number, not a count | Fixes a fault, see below |
| 3 | Preferred year, visit date and message are saved in the enquiry's notes | No new fields needed |
| 4 | The same parent asking again about the same child adds a note to the open enquiry | Avoids duplicates |

No database tables or columns change. No screens change. Staff sign-in, the front-desk form and Excel import are untouched.

| File | |
|---|---|
| `src/http/routes/websiteEnquiry.ts`, `src/services/websiteEnquiry.ts` | New |
| `src/services/enquiryService.ts` | Numbering; `createEnquiry` can join a larger save |
| `src/http/app.ts`, `src/config.ts` | Register the entrance and its key |
| `deploy/server-setup.sh`, `deploy/Caddyfile.example`, `.env.production.example` | Block the entrance from the internet; describe the key |
| `tests/websiteEnquiry.test.ts`, `tests/enquiryNumbers.test.ts` | New tests |

## The numbering fault (R1) is real

It was reproduced on the unchanged copy. If test enquiries are deleted while real ones exist, the CRM later reaches a number already in use and refuses to save. This stops **every** new enquiry at that branch, including reception's. It also affects children added through daycare, which uses the same numbering. Excel import skips used numbers and is not affected.

## Test results, 16 December 2026

| Test | Result |
|---|---|
| CRM's own tests before the change | 261 of 261 pass |
| With the change | 275 of 275 pass, including 14 new ones |
| Website form to a running CRM copy, all seven choices | One enquiry each, correct class, reference on the timeline |
| CRM stopped | Parent sees the failure message; nothing saved. Sending again once it is back saves one enquiry |
| Wrong key | Failure message; nothing saved |
| Three copies of one submission at once | One enquiry |
| Other branches' counsellors | Cannot open the enquiry |
| Family details erased in the CRM | None left in the new records |

## Security

- The key is kept only in the two servers' settings. Without one of 32 characters or more, the entrance is off.
- It can only add enquiries. It never returns anything from the CRM.
- Caddy blocks it from the internet, so the website must run on the same server.
- In testing mode, a live CRM refuses website enquiries, because test data can be deleted.

## Good to know

- **Repeat enquiries** appear on the existing enquiry's timeline. They do not move it back to the top of My Day.
- **My Day lists the 50 oldest New enquiries.** If more than 50 are waiting, the newest do not show there until older ones are handled. They still show under Enquiries. This is how the CRM works today.

## Steps after approval

1. Confirm that the CRM folder on this PC matches the version on the server.
2. Put the CRM folder under Git, so the change can be reviewed and undone.
3. Apply the patch and run all CRM tests again.
4. Back up the live CRM, then deploy. This needs separate approval. The live Caddy file needs the blocking line added by hand, because the setup script does not edit an existing one.
5. Create the key and add it to both servers' settings at launch.

**To undo:** remove the key and restart. The entrance switches off and the rest of the CRM carries on.
