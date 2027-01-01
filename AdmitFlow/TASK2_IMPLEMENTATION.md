# AdmitFlow Task 2 — Merit list generation and Principal approval

## BRD rules implemented
- College-generated merit lists are for Management and NRI quotas only. State Merit is excluded because the state performs that allotment.
- Merit score = (PCB percentage × 0.70) + (average panel interview score × 0.30). Interview scores are 0–100.
- Tie-break order: higher PCB percentage, higher English score (English `Pass` is treated as 35), then older applicant (earlier date of birth). Application number is used only as a final deterministic ordering key when all stated criteria are equal.
- PCB totals greater than 100 are treated as marks out of 300 and divided by 3, following the client-confirmed decision. Values at or below 100 are treated as percentages. Ambiguous values are excluded from the list and need manual review.
- Only applicants whose eligibility status is explicitly `ELIGIBLE`, with valid PCB/English/DOB and at least one panel interview score, are considered.
- The list is generated as `DRAFT`. Staff can review it. Only a Principal account can approve it. Approval reserves the proposed seats and changes applicant allotment status to `ALLOTTED` or `WAITLISTED`.
- Approved lists can be retrieved from the publication endpoint. Drafts cannot be retrieved from that endpoint.

## API sequence
1. Staff records eligibility after the college's eligibility workflow has verified all mandatory rules: `POST /api/applicants/{id}/eligibility` body `{"status":"ELIGIBLE","reason":"Verified against approved rules"}`. Do not mark a record eligible based only on missing or assumed data.
2. Staff records each panel member's score: `POST /api/applicants/{id}/interview-scores` body `{"panelMember":"Panel A","score":82}`. One score per panel member per applicant.
3. Admin/Office generates a draft: `POST /api/merit-lists/generate` body `{"course":"B.Sc Nursing","quota":"Management","academicYear":2027}`.
4. Staff/Principal reviews the draft: `GET /api/merit-lists/{id}/review`.
5. Principal approves: `POST /api/merit-lists/{id}/approve`. The API rejects approval if the seat availability has changed and the draft would exceed the remaining capacity.
6. Authorized staff view the approved result: `GET /api/merit-lists/{id}`.

## Important boundaries
- The source BRD's GNM qualifying-exam calculation and Post Basic qualification/document rules require course-specific verification and client confirmation. This Task 2 implementation uses the common 70/30 formula for Management/NRI lists as stated in BRD rule 3, but it does not claim to complete the full course-wise eligibility engine.
- The 2027 seat matrix was not confirmed in the supplied project documents. Seat counts must be configured by authorized staff before generation.
- Applicant records must already have an authorized eligibility decision and panel scores. This feature does not fabricate either.
- The supplied 2026 source workbook was not available in this package, so no real student data is included.
- The project still uses development-only HTTP Basic accounts from the starter. Replace with persisted users, secure session/token handling, institution isolation, audit logging, secret management and deployment hardening before production.

## Test coverage added
JUnit tests cover PCB conversion, percentage preservation, English Pass tie-break value, 70/30 merit calculation and DOB parsing. A full Maven test run and browser build were not possible in the current environment because Maven and cached npm packages were unavailable. Run `mvn test` in `backend` and `npm ci && npm run build` in `frontend` before merging.
