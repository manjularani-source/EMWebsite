# Phase 6: launch plan for extramilepreschool.in

**Status, 16 December 2026: the private test website is running at `https://test.extramilepreschool.in`, behind a password, on the CRM's server. The public address is unchanged.**

What the school needs to provide: [checklist](your-checklist.md).

## Where everything is

| | Where | After launch |
|---|---|---|
| Domain registration | **Hostinger**, not Namecheap: the official .in record of 16 December 2026 shows it registered there on 8 April 2026, to the organisation ExtraMile Preschool, until **8 April 2027** | Confirmed on 16 December 2026: active in the school's own Hostinger account, auto-renew on |
| Domain settings (DNS) and email records | Hostinger | Stay at Hostinger. Two website records change |
| Current website | Hostinger, an empty WordPress starter site made on 8 April 2026, the day the domain was registered, under the founder's own email address | Not needed. It shows that address publicly, so remove the sample post now |
| CRM | Own server, 185.176.254.85 | No change for staff |
| **New website** | Not online yet | **On the CRM's server**, as a separate program with its own user, files and database |

### Why not put the new website on Hostinger?

- The CRM accepts enquiries only from the same server. On Hostinger, that entrance would have to open to the internet.
- The present Hostinger site is WordPress. The new one is a Node.js program that keeps its own database and photos on disk, so it needs a plan that supports both.
- It is already built, tested and approved for the CRM's server, and needs no extra hosting.

**Keep paying for Hostinger.** It holds the domain, its settings and any email on it. Review it a month or more after launch.

## DNS changes on launch day, in Hostinger

| Record | Now | Change to |
|---|---|---|
| `A` for `@` | 92.249.46.81 | **185.176.254.85** |
| `AAAA` for `@` | 2a02:4780:11:2309:0:22c1:d9ae:2 | **Delete.** If it stays, some phones keep opening the old site |
| `CNAME` for `www` | extramilepreschool.in | Leave |
| `MX` (mx1, mx2.hostinger.com) and `TXT` (SPF) | Email | **Do not touch** |

Do not change the nameservers: that would drop the email records as well.

## Stages

Each stage needs its own approval.

### A. Get ready (no effect on the public)

| Step | Who |
|---|---|
| Server `root` and Hostinger logins confirmed | Done |
| Domain found in Hostinger, auto-renew on | Done |
| Nobody uses email ending `@extramilepreschool.in`. Keep its records anyway: they do no harm | Done |
| Note every current DNS record, with a screenshot | Together |
| Set up a sign-in key for the website's user, so updates do not depend on typed passwords | Done |
| Write the website's setup, update, backup and restore scripts, and rehearse them: [how they work](server-scripts.md) | Done, except on a real Linux server |
| Security headers: content security policy and HTTPS-only (HSTS), in [security.ts](../../src/lib/security.ts). Tested on the PC with every page, the form, statistics and `/admin` | Done. On the test website since 16 December 2026, 21:12 |
| Check server memory and disk space: 10.6 GB of 12 GB memory and 187 GB of disk free on 16 December 2026, Caddy 2.11.9, CRM answering | Done |

Node.js on the server is shared with the CRM. It was already 24.22.3 on 16 December 2026, which is what the website needs, so no update is required.

### B. Private test address

1. Add one DNS record at Hostinger: `A` for `test`, to 185.176.254.85.
2. Back up the CRM and copy the backup off the server.
3. Install the website beside the CRM. `test.extramilepreschool.in` asks for a shared password and stays hidden from Google.
4. Create the owner account there.
5. Leave the CRM connection off at first. It was connected that evening with the school's approval, so **every enquiry sent from the test website is now saved in the real CRM**. See [phase 4](../phase-4/README.md).
6. Check that the CRM still works, then that a website backup can be restored.

**Done on 16 December 2026** (version b80dac3), including the owner account and the school's own look on a phone. All pages answer, a backup was restored in 40 seconds, the website's user cannot read the CRM's data or settings, and the CRM answered throughout. CRM backups were copied to `D:\ExtraMileBackups` first. The phone and WhatsApp page appeared as planned during a restart. Still to prove: the first nightly backup.

### C. Finish the content

On the test site, in `/admin`, so it is entered once and carried into launch.

- Photos with permission, logo and class details can follow after launch. Until then drawings stand in, and empty class sections stay hidden.
- `npm run check:release` lists what must be settled first. With the public settings it found nothing on 16 December 2026.
- Privacy policy reviewed by an adviser.
- Review on an iPhone, an Android phone and a computer.

### D. Launch day

Planned for the morning of 17 December 2026. The CRM is already connected, so it does not restart.

1. The school says "go live" in writing.
2. Back up and copy off the server: the website with `deploy.ps1 -DownloadBackups`, and the CRM with its own `deploy-to-vps.ps1 -DownloadBackups` (the school types the password).
3. Confirm that the CRM's website entrance is still blocked from the internet.
4. `deploy.ps1 -Setup live`: the school types `GO LIVE` and the `root` password. The test address stops working from here.
5. `deploy.ps1`: installs the public version. It refuses if anything is unfinished.
6. In Hostinger, the school changes `A @` to 185.176.254.85 and deletes `AAAA @`. MX, SPF and `www` stay.
7. Check both addresses, HTTPS, every page, WhatsApp, calls, `/admin`, email records and the CRM.
8. Send one enquiry marked as a test, find it in My Day and erase it.

HTTPS is set up once the domain points to the server, so the first few minutes may show a warning. Some visitors may see the old starter page for a while, usually hours and occasionally longer. It has no enquiry form, so no enquiries are lost there.

### E. First month

- Same day: submit the list of pages in Google Search Console and change the website address on the Google listing.
- Daily for a week: compare website enquiries with My Day, and read any alerts.
- Weekly: copy backups off the server.
- After a month or more: delete the old WordPress site. Keep the Hostinger DNS and email either way.

## If something goes wrong

| Problem | Way back |
|---|---|
| New website broken | Reinstall the previous version. If that fails, show a simple page on the server with the phone and WhatsApp number, prepared in Stage A. Going back to Hostinger would only show the empty starter site |
| A bad update later | Reinstall the previous version |
| Enquiries misbehave | Remove the key. Parents are then asked to call or use WhatsApp. The CRM carries on |
| Content lost | Restore the latest website backup |
| Server lost | New server, off-site backups, then DNS |

## Backups

- **Website:** database and photos every night at 21:30, 30 kept. Settings are not included, because they hold passwords.
- **CRM:** already nightly at 21:00, 30 kept, but **on the same server**. `deploy-to-vps.ps1 -DownloadBackups` copies them to `D:\ExtraMileBackups`. Do this weekly, and keep the copy protected: it holds family details.

## Do not launch until

- [x] The release check finds nothing unfinished (16 December 2026, with the public settings, on the PC)
- [ ] Written permission is on file for every photo used
- [x] The privacy policy is settled. On 16 December 2026 the school decided to launch without an adviser's review, after being told that the policy and the form's consent wording may not meet the law. The draft label was removed, and two facts added: backups keep erased details for a time, and the server may be outside India. A review soon after launch is still advised: the Word copy with questions is `Reference Docs/Privacy policy for adviser review.docx`, which shows the wording from before these two additions
- [ ] Someone is named to erase closed website enquiries after three months, with a monthly reminder. Older CRM enquiries are not covered by this policy and stay, as the school asked; the adviser should say how long they may be kept
- [ ] The alert email has arrived at both addresses. Sent to both on 16 December 2026; the school confirmed one
- [x] A restore has been tested (website, on the server, 16 December 2026)
- [x] The CRM's website entrance is blocked from the internet (16 December 2026)
- [ ] The site has been checked on a real iPhone and Android phone
- [ ] The school has said, in writing, "go live"

## If the domain cannot be recovered

`extramilepreschool.com` was unregistered on 16 December 2026 and is the first choice. `extramilepreschool.co.in` and `extramileschool.in` were also free. A different name changes `src/content/site.ts`, the tests, this plan and the Google listing.
