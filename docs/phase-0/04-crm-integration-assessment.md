# 4. CRM integration assessment

File paths are relative to `D:\ExtraMile\ExtraMile CRM`. The folder `Claude_ExtraMile CRM - Copy` is an October snapshot and was not used.

## The CRM today

| Area | Finding |
|---|---|
| Language | TypeScript on Node.js 20+ (the server script installs 24) |
| Backend | Express 5, Zod validation, Helmet; one process serves API and screens |
| Frontend | React 19, React Router 7, Vite 7 |
| Database | SQLite through Prisma 6 |
| Sign-in | Email and password, database-backed session cookie, 12 hours by default |
| Roles | Admin (all branches), Branch manager and Counsellor (own branch), Staff (attendance and class duties only) |
| Hosting | Scripts for an Ubuntu VPS: Caddy for HTTPS, systemd service, daily backup at 21:00 keeping 30 |
| Address | A temporary `sslip.io` name based on the server's IP address |
| Tests | Vitest and Supertest, including the public form |
| Version control | None in the folder |

### Enquiry logic to reuse

- `createEnquiry` in `src/services/enquiryService.ts` creates the enquiry, number, stage history, activity and audit entry together.
- The public form leaves new enquiries unassigned at stage New. **My Day** shows those to every counsellor at that branch, so website enquiries would reach the right people without extra work.
- `WEBSITE` is already a source and is counted in source reports.
- Consent and its time are already stored.

### Your workflow against CRM stages

| Brief | CRM stage |
|---|---|
| Website enquiry, branch assignment | New |
| Counsellor follow-up | Contacted |
| School visit | Visit scheduled, then Visited |
| Trial or interaction | *No separate stage; record as a note* |
| Admission decision | Application |
| Enrolment | Admitted (or Lost, with a reason) |

## Options

### A. Reuse the public front-desk form, `POST /api/public/enquiries`

No CRM change, but not suitable:

- It sends everything to whichever branch the reception form is set to, so changing that setting would misroute website enquiries.
- It allows **10 submissions per hour per IP address**. All website enquiries would come from one server address, so the eleventh in an hour would be refused.
- It has no protection against a retry creating a second enquiry.
- It shares the reception form's link. Renewing or switching off that form would break the website.

### B. Sign in as a staff account and use `POST /api/enquiries`

No CRM change, but:

- The website would hold a login able to **read every family's details** at that branch, or at all branches for an admin.
- It has no retry protection, and sessions expire.

### C. Add one dedicated website endpoint (recommended)

`POST /api/integrations/website/enquiries`, reusing the existing `createEnquiry` logic.

- It can only submit enquiries. It cannot return CRM records.
- It has its own secret key, separate from staff and reception.
- It accepts a branch code and prevents duplicates.
- **No new tables or columns.** It adds one route file, its registration in `src/http/app.ts`, one setting, a small refactor of `createEnquiry` (document 5) and tests.

| | A | B | C |
|---|---|---|---|
| Branch set independently of reception | No | Yes | Yes |
| Least privilege | Yes | **No** | Yes |
| Safe retries | No | No | Yes |
| Handles busy periods | **No** | Yes | Yes |
| CRM change | None | None | Small, additive |

## Security

- The key lives only in server settings on each side and is compared in constant time. It is never sent to the browser.
- If both run on the same server, calls stay on `127.0.0.1` and Caddy blocks `/api/integrations/*` from the internet.
- With no key configured, the endpoint is off.
- Replies contain no family information and never reveal that a family is already known.

## Risks

| # | Risk | Detail | Action |
|---|---|---|---|
| **R1** | **Enquiry numbers can collide** | `nextEnquiryNumber` uses *count of enquiries + 1*. If test enquiries are deleted after real ones exist, the count drops and it can generate a number already in use. The database rejects it, and every further enquiry at that branch fails the same way. | Change to *highest number + 1*, with a retry, before launch. Needs approval. Found by reading the code, not reproduced. |
| R2 | CRM in testing mode | With live mode off, the public form marks enquiries as synthetic, and "Delete test data" removes them. | Confirm live mode is on. The new endpoint should refuse enquiries when it is off in production. |
| R3 | Nallagandla details in the CRM | This PC's old database copy has a placeholder phone number for the branch. | Check the branch is active with real details on the live CRM. |
| R4 | No version control | Changes cannot be reviewed or undone cleanly. | Start Git before the first change. |
| R5 | Shared server | Heavy website traffic or a server fault could affect both. | Pre-built pages, a memory limit on the website, uptime checks. |
| R6 | Temporary CRM address | It depends on the server's IP address. | Optional: move to `crm.extramilepreschool.in`. |
| R7 | SQLite | Suitable for one preschool's enquiry volume. | No change needed. |

## Approvals requested

1. Add the endpoint in option C.
2. Fix enquiry numbering (R1).
3. Store preferred academic year and visit date in enquiry notes (document 5).
4. Treat repeat enquiries as described in document 5.
