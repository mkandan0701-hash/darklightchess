# 07 Conversion funnel audit
Visit (GA4, consent-gated, needs ID) > CTA (`#contact`, WhatsApp) > form (`EnquiryForm.astro`) > delivery by FormSubmit email **and** CRM relay `/api/lead/` (delivered if either succeeds) > `generate_lead` GA4 event > WhatsApp reply > demo > enrolment.
Where data is lost / blind:
1. GA4 inactive until `PUBLIC_GA4_ID` is set, so visitor-to-enquiry rate is unknown.
2. Demo booked / enrolled outcomes are not fed back from the CRM; only form submissions are visible.
3. Attribution (landing_url, UTM, gclid) captured, but organic source is not stored (only referrer-less sessions).
4. Before this pass the form lacked city and class format; neither lead tier existed.
Redundancy is good: duplicate-submit guard, honeypot, WhatsApp fallback on failure, and (new) full lead payload logged on CRM failure.
