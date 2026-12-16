# Phase 4: connecting the website to the CRM

**Status: approved and applied to the CRM folder on this PC, 16 December 2026. The live CRM has not been updated.** It was first built and tested on a separate copy with made-up data.

The CRM folder is now under Git, on this PC only:

| Commit | |
|---|---|
| `b545fc6`, tag `before-website-connection` | The CRM as it was |
| `9277806` | This change |
| `8aa818c` | The deploy script leaves out the Git history |
| `8273958` | The deploy script leaves out `imports/`, the old enquiry spreadsheets |

Real enquiries (`imports/`), databases and settings files are not in Git. After applying, all 275 tests passed and the CRM's working database was unchanged.

The exact change is in [crm-change.patch](crm-change.patch).

## What changed in the CRM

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

## Before updating the live CRM

Needs separate approval.

1. Done, 16 December 2026: all 219 program files on the server match this PC as it was before this change. Settings files, old spreadsheets, the database and the built program were not compared.
2. Check that a few of the old enquiries show in the live CRM. The update deletes any copy of the `imports/` spreadsheets from the server's program folder. The live database is elsewhere and is not affected, and the originals stay on this PC. Older server copies of the package or backups have not been checked.
3. Back up the live CRM, then deploy.
4. Add the blocking line to the live Caddy file by hand, because the setup script does not edit an existing one.
5. At launch, create the key and add it to both servers' settings.

**To undo:** remove the key and restart. The entrance switches off and the rest of the CRM carries on.
