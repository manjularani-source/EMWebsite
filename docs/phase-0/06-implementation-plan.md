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
| **Tailwind CSS** | Brand colours and spacing defined once |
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

**Phase 1 is complete: the designs in `design/` were approved on 16 December 2026.** They cover Home, About, Curriculum, Programs, the six classes, Daycare, Campus, Admissions and Contact. Approval covers the look and layout. Dashed boxes and "To confirm" labels still need answers before those details are published. Phase 2 has not started; it needs approval of decisions 1, 2 and 4 below. Photographs, programme details and approvals are most likely to set the pace.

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
| 1 | Separate website application, same server as the CRM | Proposed |
| 2 | Next.js with Payload and SQLite | Proposed |
| 3 | Dedicated submit-only CRM endpoint | Needs approval |
| 4 | No parent or child data stored on the website | Proposed |
| 5 | Visit date and academic year stored as notes | Needs approval |
| 6 | Analytics only after consent | Proposed |
| 7 | Nallagandla only. The endpoint still takes a branch code, so another branch could be added later | **Approved 16 December 2026** |
