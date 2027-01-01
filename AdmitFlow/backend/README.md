# AdmitFlow backend — first module

Java 21 / Spring Boot 3 / PostgreSQL / Flyway / Apache POI.

## Start
1. Install Java 21, Maven and PostgreSQL.
2. Create database and user: `admitflow`.
3. Update `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` environment variables if needed.
4. Run `mvn spring-boot:run`.

## Demo staff accounts (HTTP Basic)
| Role | Username | Password |
|---|---|---|
| Administrator | admin | Admin@123 |
| Office | office | Office@123 |
| Principal | principal | Principal@123 |
| Medical Officer | medical | Medical@123 |

Change these demo credentials before any deployment. These are in-memory demo identities; production must use persisted users, institution scoping, account lifecycle, password reset and audit controls.

## API
- `GET /api/health` — public health check.
- `GET /api/seats` — authenticated staff seat matrix.
- `POST /api/seats` — Admin/Office creates or updates a seat row (JSON).
- `POST /api/import` — Admin/Office uploads `.xlsx` using multipart field `file`.
- `POST /api/allotment/run` — Admin/Office/Principal runs allotment on records explicitly marked `ELIGIBLE`.

Expected first-sheet columns, in order: Application Number, Student Name, Course, Quota, PCB Total/Percentage, English, DOB, Medical Status. The importer preserves source strings, skips duplicate application numbers, normalizes agreed course/quota aliases, and flags incomplete records. It does not change legacy 2026 admission statuses.

## Important implementation boundary
This is an executable development foundation, not production-ready admissions software. The eligibility decision is deliberately not auto-promoted to ELIGIBLE during import: pending/failed rows need authorized verification. The current allotment endpoint is a starter algorithm and requires client-approved 2027 seat counts, course-specific rules and end-to-end acceptance testing. It uses PCB value / 3 when value >100 and English Pass=35 for ordering. Do not use it for real admissions until those assumptions and merit formula are verified against the approved BRD. Medical data access needs further endpoint-level separation before production.


## Task 2 — Merit list and Principal approval (development implementation)
- Office/Admin records an eligibility decision with `POST /api/applicants/{id}/eligibility` and `{ "status": "ELIGIBLE", "reason": "All required rules verified" }`; only verified ELIGIBLE applicants are considered. Office/Admin records one interview score per panel member using `POST /api/applicants/{id}/interview-scores` with `{ "panelMember": "Panel A", "score": 82 }`. Scores are 0–100; one score per applicant/panel member.
- Generate a draft Management or NRI list with `POST /api/merit-lists/generate` and `{ "course": "B.Sc Nursing", "quota": "Management", "academicYear": 2027 }`.
- Merit = 70% PCB percentage + 30% average interview score. Ties: PCB percentage descending, English score descending (Pass = 35), then older DOB. Application number is the final deterministic sort key.
- Only ELIGIBLE applicants with valid PCB/English/DOB and at least one panel score are included. State Merit is excluded because the state performs that allotment.
- Draft lists are available for staff review at `GET /api/merit-lists/{id}/review`; published results are hidden from the result endpoint until approval. Only Principal can approve via `POST /api/merit-lists/{id}/approve`; approved lists can be viewed with `GET /api/merit-lists/{id}`.
- Seat matrix must be configured before generation. Proposed allotment uses available seats; list generation does not decrement seat counts.
- This is a development implementation. Confirm course-specific GNM/Post Basic merit rules, academic year and official test cases with the college before production.
