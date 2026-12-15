# ExtraMile website: Phase 0 architecture and discovery report

Prepared 16 December 2026, for review by G V Manjula Rani. It records the position before any website code was written. Nothing in the CRM has been changed. Current progress is in the [implementation plan](06-implementation-plan.md).

## Summary

- **The integration is feasible with a small CRM addition.** The CRM already has the enquiry logic, a `WEBSITE` source, consent recording and branch access rules. Its existing public form cannot serve the website as it stands, so I recommend one new, additive endpoint. It needs no database change.
- **Recommended website:** one Next.js application with Payload CMS built in, on the same server as the CRM but separate from it.
- **The main blocker is content, not technology.** The brochures contradict each other and the brief on programmes, ages and contact details. Several claims still need proof.
- **There is no existing website to migrate.** extramilepreschool.in is a blank WordPress install showing "Hello world!".

## Documents

| # | Document | Covers |
|---|---|---|
| 1 | [Website requirements](01-website-requirements.md) | Scope, form rules, privacy, SEO, content readiness |
| 2 | [Sitemap](02-sitemap.md) | Pages, URLs, navigation |
| 3 | [UI/UX specification](03-ui-ux-specification.md) | Colours, type, components, homepage, mobile |
| 4 | [CRM integration assessment](04-crm-integration-assessment.md) | How the CRM works, options, recommendation, risks |
| 5 | [Database and API mapping](05-database-api-mapping.md) | Field mapping, endpoint contract, errors, retries |
| 6 | [Implementation plan](06-implementation-plan.md) | Architecture, phases, tests, deployment |
| 7 | [Questions for approval](07-questions-for-approval.md) | Conflicts and unverified claims |

## Decisions needed before Phase 1

All decided on 16 December 2026:

- **Location:** Nallagandla only.
- **Programmes:** Playgroup (2-3), Nursery (3-4), PP1 (LKG) (4-5), PP2 (UKG) (5-6), Grade 1 (6-7), Grade 2 (7-8), plus Daycare.
- **Logo:** cap-and-figures logo, as in `Reference Docs/EMLogo.jpg`.
- **Tagline:** "Where Every Child Learns Their Own Way".
- **Daycare:** till 8 PM, Monday to Friday.
- **WhatsApp:** 90329 18223.
- **Address and opening:** PIN code 500019, open from 8 AM.
- **Website address:** extramilepreschool.in.
- **Testimonials:** Ashok Reddivari and Nirlipta Parida approved.

## Decisions needed before Phase 4

1. **May I add the website endpoint to the CRM?** See document 4.
2. **May I fix the CRM's enquiry numbering?** It can stop new enquiries from saving in one situation. See document 4, risk R1.

## Act on now

- **Your email address is public on the current site.** The WordPress post shows it as the author name. In WordPress, go to Users > Profile and change "Display name publicly as".
- **The CRM folder has no Git history.** Put it under version control before anyone changes it.
- **The brochure cover prints a wrong web address:** `extramileprescool.in` (missing an "h"). The company profile prints `contact@extramilepreshool.in` (missing a "c"). Neither domain resolves.

## What was inspected

- CRM source in `D:\ExtraMile\ExtraMile CRM`: schema, enquiry and public routes, authentication, access rules, relevant tests, deployment scripts. I read the code but did not run its test suite.
- All pages of the four PDFs in `Reference Docs`, plus the start of the visual pitch copy document.
- The public pages of extramilepreschool.in, and the live CRM's public health page (it answered OK).
- This PC's CRM database, read-only: branch setup and counts only. It is an old copy with no enquiries.

**Not inspected:** the live CRM's data and settings, which need your sign-in, and the OneDrive logo and photo files, which could not be opened on this PC.
