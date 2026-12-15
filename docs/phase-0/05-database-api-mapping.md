# 5. Database and API mapping

## Field mapping

| Website field | CRM `Enquiry` field | Notes |
|---|---|---|
| Parent name | `parentName` | |
| Mobile | `parentPhone` | Sent as `+91XXXXXXXXXX`; the CRM compares the last 10 digits |
| Email | `parentEmail` | Null when empty |
| Child first name | `childFirstName` | |
| Child last name | `childLastName` | Empty allowed |
| Date of birth | `childDateOfBirth` | |
| *Not shown* | `branchId` | The website server always sends `NLG`; the CRM looks up the id |
| Programme | `programme` | See below |
| Source | `source` | Fixed by the endpoint as `WEBSITE` |
| Consent | `contactConsent`, `consentAt` | Time set by the CRM |
| Message | `notes` | |
| Academic year | `notes` | See below |
| Preferred visit date | `notes` | See below |
| Gender | *none* | Recommend not collecting |
| Website reference | `Activity.summary` | Shown on the enquiry timeline |

**Academic year.** `Enquiry.academicYear` exists, but the schema describes it as an admission detail "filled in once the family says yes". It is also a waitlist filter. Using notes avoids changing that meaning.

**Visit date.** The CRM represents a visit as a booked follow-up at an exact time, which counts as a clash for nearby visits. A website request is only a preference. The counsellor calls, then books it, which follows the CRM's New > Contacted > Visit scheduled rule.

Example note:

```
Preferred academic year: 2027-28
Preferred visit date: 12 Jan 2027 (to be confirmed)
Message: We live nearby and need daycare until evening.
```

## Programme mapping

| Website | CRM value | |
|---|---|---|
| Playgroup | `PLAYGROUP` | |
| Nursery | `NURSERY` | |
| PP1 (LKG) | `LKG` | |
| PP2 (UKG) | `UKG` | |
| Grade 1 | `GRADE_1` | |
| Grade 2 | `GRADE_2` | |
| Daycare | `DAYCARE` | |
| Enrichment | *none* | No CRM value exists |

The CRM screens will show LKG and UKG. For enrichment, I recommend a WhatsApp enquiry rather than a form option. Adding a CRM programme would change its schema and needs separate approval.

Labels, order and visibility are edited in the content system. The CRM value is chosen from a fixed list, so an edit cannot break the integration.

## Endpoint (proposed)

`POST /api/integrations/website/enquiries`

```http
Authorization: Bearer <secret>
Content-Type: application/json
```

```json
{
  "submissionId": "6b0c2f0e-6f0a-4a55-9f0e-0d4b7a3c1e11",
  "reference": "WEB-7K3M9QXT",
  "branchCode": "NLG",
  "programme": "NURSERY",
  "parentName": "Sample Parent",
  "parentPhone": "+919000000001",
  "parentEmail": null,
  "childFirstName": "Sample",
  "childLastName": "Child",
  "childDateOfBirth": "2023-06-15",
  "preferredAcademicYear": "2027-28",
  "preferredVisitDate": "2027-01-12",
  "message": "Sample message",
  "consent": true
}
```

| Reply | Meaning | Website action |
|---|---|---|
| `201 {"ok":true}` | Accepted | Thank-you page |
| `200 {"ok":true}` | Already received | Thank-you page |
| `400` | Invalid data | Show field errors; do not retry |
| `401` | Wrong key | Failure message; alert |
| `409` | Branch inactive or CRM not live | Failure message; alert |
| `5xx`, timeout, no connection | Temporary | Retry, then failure message |

## Duplicates

| Case | Handling |
|---|---|
| Double click | Button disabled; same `submissionId` |
| Automatic retry | CRM recognises `submissionId`, returns 200, creates nothing |
| Same phone and child's first name, same branch, enquiry still open | Adds a note to the existing enquiry instead of creating another |
| Same phone, different child | New enquiry with a "same phone number" note, as the public form does today |
| Earlier enquiry admitted or lost | New enquiry, with a note naming the earlier one |

**Remembering `submissionId` without a schema change:** the CRM's audit log is indexed by type and id. The endpoint writes an entry of type `WebsiteSubmission` with the `submissionId` and enquiry id, and no personal data. That entry and the enquiry must be saved in one transaction, so `createEnquiry` needs a small refactor to accept an existing transaction. Requests with the same id are handled one at a time, which works because the CRM runs as a single process.

## Sequence

```
Parent           Website server               CRM
  | submit            |                        |
  |------------------>| validate, spam checks  |
  |                   |----------------------->| check key, validate
  |                   |                        | seen this submission?
  |                   |                        | create or add note
  |                   |<-----------------------| 201 or 200
  |<------------------| thank-you + reference  |
```

**Retries:** up to 3 attempts, 4 seconds each, pausing 0.5 then 1.5 seconds. The worst case is 14 seconds, shown as "Sending...". Only temporary failures are retried.

**When all attempts fail:** the parent is told the enquiry could not be confirmed and asked to try again, call or message. Trying again reuses the same `submissionId`, so it cannot create a second enquiry. The website logs the reference, time and error type, and alerts the team. It does not keep the parent's details, so a parent who leaves at that point may be lost.

*Alternative:* hold failed enquiries encrypted for up to 72 hours and send them later. This could save a few leads but stores children's data in a second place. I recommend starting without it.

## Website data

No enquiry data. A small content database holds pages, programmes, contact details, media details, articles and content-team accounts. It is needed because the brief requires staff to edit content without code. It is a separate SQLite file and never touches the CRM database.
