# 1. Website requirements

## Goals

1. Turn visiting parents into school-visit bookings and enquiries.
2. Put every enquiry in the CRM, at the Nallagandla branch, with source "Website".
3. Establish ExtraMile as a Multiple Intelligences preschool.
4. Let the school team update content without a developer.

**Audience:** parents of children aged about 1.5 to 5 within 3 to 5 km, many in dual-income households (from the marketing audit). The design assumes most arrive on a phone.

## Pages and content readiness

"Ready" means the supplied material supports the page. It still needs your approval.

| Page | Status | Gap |
|---|---|---|
| Home | Partly ready | Hero photo |
| About | Partly ready | Founder story conflicts; no founder biography or identified portrait |
| Curriculum | Ready | "Certified" and "accredited" need proof |
| Programmes | Partly ready | Milestones and typical day per programme not supplied |
| Daycare | Partly ready | Meals, ages |
| Why ExtraMile | Partly ready | Batch size and ratio unverified |
| Campus | Needs checking | Facilities must be confirmed |
| Gallery | Waiting | Original photos and parent permissions |
| Testimonials | Ready | Two approved; Google reviews need a Google API key |
| Admissions | Ready | Two versions of the process to reconcile |
| Parent resources | Waiting | No articles supplied |
| Contact | Partly ready | Numbers, email, hours, map links |
| Privacy policy | To be drafted | Legal review |

Where a programme has no approved milestones, that section stays hidden. Nothing will be invented to fill it.

## Enquiry form

| Field | Required | Rule |
|---|---|---|
| Parent name | Yes | 1 to 150 characters |
| Mobile | Yes | 10 digits starting 6 to 9; accepts +91, a leading 0 and spaces |
| Email | No | Valid format |
| Child first name | Yes | Up to 100 characters |
| Child last name | No | Up to 100 characters |
| Date of birth | Yes | Not in the future; a gentle note, not a block, if outside the programme's usual age |
| Programme | Yes | From the content system, each mapped to a CRM programme |
| Academic year | Yes | Current and next, June to May as in the CRM |
| Preferred visit date | No | Future working day, labelled "we'll call to confirm" |
| Message | No | Up to 500 characters |
| Consent | Yes | Unticked by default, links to the privacy policy |

**Changes I recommend from the brief:**

- **No branch field.** The website covers Nallagandla only, so every enquiry is sent to that branch automatically.
- **Leave out gender.** The CRM enquiry has no field for it, and it is not needed to respond. The CRM's student record holds it later.
- **Split the child's name in two**, as the CRM does.
- **Make email optional**, as the CRM does. Each extra required field tends to cost enquiries.
- **Use two steps on mobile:** parent and child, then admission details.

### After submitting

- **Accepted by the CRM:** a thank-you page with a reference, what happens next and a WhatsApp link.
- **Not accepted:** a clear message that it was *not* sent, with everything typed still in place, a "Try again" button, and call and WhatsApp links.
- The success message appears only after the CRM confirms.

### Spam and abuse

Hidden trap field, minimum completion time, per-visitor limits on the website server, and a same-origin check. A CAPTCHA is added only if spam gets through.

## WhatsApp

A floating button opens three choices: general enquiry, book a visit, and daycare. Messages are pre-filled with generic text only, never the details typed in the form. The number is editable in the content system.

## Google reviews

- Listing: "ExtraMile Preschool and Daycare", 4.9 from 72 reviews when checked on 16 December 2026.
- The live site reads the rating, total and up to five reviews from the Google Places API, chosen by Google. Reviews are not copied by hand.
- Reviews keep the reviewer's name and the Google attribution, following Google's display and caching rules.
- If Google does not respond, only the "Read them on Google" link is shown.
- Needs a Google Cloud account with billing and a restricted API key, kept on the server.
- The content system can switch the section off, for example if a review names a child.

## Content management

| Role | Can do |
|---|---|
| Owner | Everything, including users |
| Editor | Create and publish content, media and SEO text |
| Contributor | Draft content and upload photos; cannot publish |

Managed content: banners, page text, programmes, announcements, gallery, events, testimonials, articles, contact details and SEO text. These accounts are separate from CRM accounts and give no CRM access.

**Photo permission is enforced:** a photo marked as showing an identifiable child cannot be published until "parent permission on file" is confirmed.

## SEO and analytics

- Titles, descriptions, canonical URLs, Open Graph images, sitemap, robots.txt and breadcrumbs.
- `Preschool` structured data for Nallagandla. FAQ markup only where a page has real FAQs, with no promise that Google will display it.
- One substantial Nallagandla landing page. "Best preschool in Nallagandla" is targeted through quality and reviews, not by claiming "best".
- Tag Manager, Analytics and Meta Pixel load only after the visitor agrees. No parent or child details are sent to them.
- Events tracked: enquiry accepted, enquiry failed, WhatsApp click, call click.

The Nallagandla Google Business Profile also matters for local search.

## Privacy

The form collects children's data, so India's Digital Personal Data Protection Act, 2023 is relevant. Have a qualified adviser review the consent wording, privacy policy and retention period.

- The website **does not store enquiries**. They pass through to the CRM.
- Logs contain the reference, time and result, never names, numbers or messages.
- Erasure requests are handled in the CRM, which already has "Erase family details".

## Quality targets

| Area | Target |
|---|---|
| Largest Contentful Paint | Under 2.5 s on a mid-range phone on 4G |
| Layout shift / interaction delay | Under 0.1 / under 200 ms |
| Accessibility | WCAG 2.2 AA |
| Devices | 360 px phones to desktop; current Chrome, Safari, Edge, Firefox, Samsung Internet |
