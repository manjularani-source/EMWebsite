# 6. Implementation plan

## Architecture

```
                 Internet (HTTPS)
                        |
                      Caddy
            ____________|____________
           |                         |
  extramilepreschool.in         CRM address
           |                         |
  Website (Next.js + Payload)   CRM (Express, plus one
  pages, /admin, form API       website endpoint)
     |          \___ 127.0.0.1 ___/  |
  content.db + media              crm.db
```

Two applications, two databases and two server users on one server. The website user cannot read the CRM's files.

## Technology

| Choice | Reason |
|---|---|
| **Next.js, TypeScript, React** | Same language and UI library as the CRM; fast pre-built pages for SEO |
| **Payload CMS** | Runs inside Next.js; provides the admin area, access rules, drafts and media |
| **SQLite** | Same approach as the CRM; one file to back up |
| **One shared stylesheet** | Changed from Tailwind in Phase 2: the approved design stylesheet already defines colours and spacing once, so Tailwind would add a tool without a benefit |
| **Zod** | Same validation library as the CRM |
| **Vitest, Playwright** | Logic tests and real-browser tests |

Versions will be checked for compatibility and pinned at the start of Phase 2.

**Considered and not recommended**

- **WordPress on the current Hostinger plan:** familiar editing, but a second technology to maintain, plugin updates to keep up with, and the CRM key on separate hosting. It remains a fair choice if a non-developer will look after the site long term.
- **Adding the website to the CRM:** mixes public traffic with family records.
- **A static site with a hosted CMS:** adds another outside service and still needs a server for the form.

## Phases

Each phase ends with your review.

| Phase | Work | Finished when |
|---|---|---|
| **1. UI/UX** | Home, navigation, footer, programme, curriculum, admissions and form designs, mobile first | Designs approved |
| **2. Frontend** | Git repository, design system, all pages with approved content | Pages work at 360, 768 and 1280 px; accessibility checks pass |
| **3. Backend** | Content system, roles, media, form API against a stand-in CRM | An editor can update each content type without help |
| **4. CRM integration** | CRM into Git, numbering fix, endpoint, end-to-end tests on a **separate** CRM with synthetic data | All tests below pass, and the CRM's own tests still pass |
| **5. SEO and analytics** | Metadata, structured data, sitemap, consent, Tag Manager | Validators pass |
| **6. Deployment** | Server setup, backups, runbook, rollback | You give explicit approval to go live |

**Phase 1 is complete: the designs in `design/` were approved on 16 December 2026.** They cover Home, About, Curriculum, Programs, the six classes, Daycare, Campus, Admissions and Contact. Approval covers the look and layout. Dashed boxes and "To confirm" labels still need answers before those details are published. 

**Phase 2 was approved and built on 16 December 2026**, on the `phase-2-frontend` branch. It covers the designed pages plus a working draft of the privacy policy. Not built yet:

- Gallery and Resources wait for approved photos and articles.
- Why ExtraMile, Testimonials, Terms, Enrichment, the Nallagandla landing page and the short booking page have no approved design or content.

**Phase 3 was approved on 16 December 2026** and built on the `phase-3-backend` branch. It awaits your review.

- **Done:** the form's server side, tested against a stand-in CRM (`tests/stand-in-crm.mjs`). It checks every field again, allows 10 tries per visitor in 10 minutes, accepts posts only from our own pages, turns away hidden-field and instant submissions, and retries as described in document 5. A blocked submission always sees the failure message, never a false success.
- **Done:** the admin area at `/admin`, with Owner, Editor and Contributor roles, drafts, preview, version history and photo uploads. All designed pages read from it. See the [editor guide](../editor-guide.md).
- **Photo rule:** a photo of a recognisable child cannot be published without the parents' permission ticked, and stops showing as soon as it is unpublished. Location details are removed on upload.
- **Prepared only:** Gallery, Events and Articles can be filled in, but have no page until one is designed.
- **Node.js:** built and tested on 24.22.1, which is below Payload's stated minimum of 24.22.3. Update it and repeat the tests before launch.
- **Package fixes:** `package.json` overrides replace two older packages inside Payload that had known security problems. Review them at each Payload update.
- **Failed enquiry alerts:** decided on 16 December 2026: email to the two addresses the school gave, kept in the server's settings and not in Git. The first failure is emailed at once; later ones are grouped, at most one email every 30 minutes. Emails and logs hold the reference, time and reason, never family details. Sending needs a Gmail app password, entered by the school.

**Phase 4 started on 16 December 2026.** The CRM change is live; its website entrance stays off until launch: see [phase-4](../phase-4/README.md).

**Phase 5 was built on 16 December 2026:** see [phase-5](../phase-5/README.md).

**Phase 6:** the [launch plan](../phase-6/README.md) uses the CRM's server, as the school confirmed on 16 December 2026. It replaces the deployment outline below.

## Integration tests

| Test | Expected |
|---|---|
| Valid enquiry | One enquiry, stage New, Nallagandla branch |
| Source and mapping | `WEBSITE`; every field as in document 5 |
| Same submission twice, including at once | One enquiry |
| Repeat by same parent and child | Note on the existing enquiry |
| Sibling | Second enquiry with note |
| Invalid phone, missing fields, no consent | Field errors; nothing sent |
| CRM stopped | Failure message; entries kept; no false success |
| CRM saves, but its reply is lost | Retry succeeds; one enquiry |
| Wrong key | Refused; alert; no detail shown to the parent |
| Counsellor at another branch | Cannot see the enquiry |
| My Day and source report | Enquiry appears in both |
| Reception form | Still works as before |
| Numbering after deleting test data | New enquiry saves |

## Security checks

Content security policy, CSRF protection, secure cookies, login throttling and extra protection for `/admin`, upload type and size limits, location data stripped from photos, dependency audit, secret scan, and log review for personal data.

## Deployment outline

1. Back up the CRM and confirm a restore works.
2. Deploy the website to a password-protected test address.
3. Deploy the CRM endpoint, then submit one clearly marked test enquiry and agree how to close it in the CRM.
4. Point the website's DNS records at the new server. **Keep the mail (MX) records**, which currently point to Hostinger.
5. Verify the form, WhatsApp links, HTTPS and analytics.
6. Submit the sitemap in Search Console and update the Nallagandla Google Business Profile.

**Rollback:** redeploy the previous version or point DNS back. The CRM endpoint can be switched off by removing its key and restarting.

**Backups:** content database and media daily, with a weekly encrypted copy off the server.

## Architecture decisions

| # | Decision | Status |
|---|---|---|
| 1 | Separate website application, same server as the CRM | **Approved 16 December 2026** |
| 2 | Next.js with Payload and SQLite | **Approved 16 December 2026** |
| 3 | Dedicated submit-only CRM endpoint | Needs approval |
| 4 | No parent or child data stored on the website | **Approved 16 December 2026** |
| 5 | Visit date and academic year stored as notes | Needs approval |
| 6 | Analytics only after consent | Built |
| 7 | Nallagandla only. The endpoint still takes a branch code, so another branch could be added later | **Approved 16 December 2026** |
