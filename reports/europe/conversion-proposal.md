# Conversion optimisation proposal (not applied)

2026-12-10. The enquiry form is production-critical (it feeds the CRM relay at `api/lead.js`). **No form or tracking code was changed in this branch.** Everything below needs your approval and should ship on its own branch with a test lead.

## Current form vs your spec
| Your spec | Current (`EnquiryForm.astro`) | Gap |
|---|---|---|
| Parent name | yes | none |
| Email | optional | decision: keep optional (lower friction), WhatsApp is the primary channel |
| WhatsApp number | yes (dial-code aware) | none |
| Child's age | age group select | none |
| Country | **not visible**; inferred from page/phone/timezone | **add optional Country select pre-filled from the page** |
| Chess experience level | yes | none |
| Extra | child name, preferred slot, mode, course | Fine; consider hiding "Online/Offline" on Europe pages (online only) |

## Proposed changes (ranked)
1. **Fix Europe hub lead tagging**: `countryName: "Switzerland"` mis-tags every hub lead. Pass an empty country on the hub so the dial code decides.
2. **Visible Country select**, default from page, falling back to dial-code; writes the same `country` field already sent to the CRM notes. Improves country-wise reporting.
3. **WhatsApp CTA** beside the form on Europe pages, with a pre-filled message including the page's country (the `whatsapp_click` event already exists).
4. **Time-zone-friendly scheduling copy**: "Tell us your local time; we match a coach" under the slot field, using the existing time-zone table component.
5. **Next steps strip**: 1) free assessment 2) coach recommendation 3) choose a plan, directly under the form (3 lines).
6. **Proof**: testimonial block per country once written permission is on file.
7. Hide "Offline" for Europe pages.

## Measurement spec (once GA4 and CRM are connected)
| Metric | Where measured | Notes |
|---|---|---|
| Form submissions | GA4 `generate_lead` (exists), CRM | EEA/UK/CH analytics denied by default (Consent Mode v2): GA4 under-counts. Treat CRM as source of truth for volume. |
| Qualified enquiries | CRM status | Definition below |
| Demo bookings / attendance / enrolments | CRM | Needs stage fields; ask owner whether the CRM has them |
| Country-wise conversions | `country` + `country_source` in CRM notes | Add a numeric column or tag in the CRM if possible |
| Organic conversion rate | GSC clicks (denominator, by country) vs CRM leads with `utm_source`/landing URL organic | Attribute organic by landing URL + referrer; many EU users decline analytics |

### Qualified enquiry definition (proposed)
Counts if **all** hold: (1) valid WhatsApp number with plausible country code; (2) child age in range 4-18; (3) parent name not obviously spam; (4) not a duplicate of the same number/email within 30 days; (5) honeypot empty; (6) country in the target list or flagged "other". Spam and duplicates are logged but excluded from "qualified". The form already blocks rapid resubmits (`dlca_last_lead`); dedupe across days must happen in the CRM.

## About the "10 qualified enquiries per day" target
That is a long-term goal, not a forecast. Nothing in the data available today supports a time estimate. The weekly report tracks leading indicators (impressions, clicks, ranking pages, enquiries per 1,000 organic sessions) and only reports the gap to target, not a promised date.
