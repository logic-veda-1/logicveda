# AdmitFlow — First Module: Roles, Seat Allotment & Data Load

This project extends the uploaded React prototype with a first-module dashboard and a Spring Boot API.

## Requirements
- Java 21
- Maven 3.9+
- Node.js 20.19+ (or compatible newer LTS)
- PostgreSQL 15+

## Start PostgreSQL
Create a database and user named `admitflow`, or set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` environment variables. Example:
```sql
CREATE USER admitflow WITH PASSWORD 'admitflow';
CREATE DATABASE admitflow OWNER admitflow;
```

## Run database and backend
```bash
docker compose up -d postgres
cd backend
mvn spring-boot:run
```
API: `http://localhost:8080/api`

## Run frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL printed in the terminal.

## Demo roles
- Administrator: `admin` / `Admin@123`
- Office: `office` / `Office@123`
- Principal: `principal` / `Principal@123`
- Medical Officer: `medical` / `Medical@123`

These are development-only accounts. Change them and implement persisted user management before deployment.

## Excel import format
The first worksheet must have a header row and these columns in this order:
1. Application Number
2. Student Name
3. Course
4. Quota
5. PCB Total/Percentage
6. English
7. DOB
8. Medical Status

The importer normalizes B.Sc Nursing spelling variants, Mgmt -> Management, N.R.I -> NRI, and Govt merit -> Merit. It skips duplicate application numbers and reports missing application number, PCB, English or DOB for manual review. Existing 2026 admission status is not changed.

## Task 2 implementation
See `TASK2_IMPLEMENTATION.md` for the merit-list formula, interview-score entry, draft review, Principal approval, API sequence and test notes. The UI includes applicant verification, panel-score entry and the merit-list approval workflow.

## Scope and important caveats
- Seat counts are seeded as zero because the confirmed 2027 seat matrix has not yet been supplied. Configure the correct counts before allotment.
- The client has not yet confirmed all GNM, Post Basic and NRI document assumptions. Do not convert pending records to eligible based on assumptions.
- Imported records start as PENDING. Eligibility verification and approval workflow are not fully implemented in this first module.
- The allotment endpoint processes only records already marked ELIGIBLE; this foundation does not provide a UI for authorizing that status yet.
- Demo role selection is backed by HTTP Basic demo users, not a production login screen or persisted user accounts. Replace before real deployment.
- The importer expects the simple eight-column template above. Map the original college workbook's exact headers/columns after confirming them; do not upload the original 2026 workbook blindly if its columns differ.
- Allotment merit formula needs to be confirmed against the final BRD rules before production use. The current starter ordering is PCB descending, English descending (Pass=35), then older DOB.
- This is a development foundation and has not been certified for production, security or regulatory use.


## Task 2 — Merit list and Principal approval (development implementation)
- Office/Admin records an eligibility decision with `POST /api/applicants/{id}/eligibility` and `{ "status": "ELIGIBLE", "reason": "All required rules verified" }`; only verified ELIGIBLE applicants are considered. Office/Admin records one interview score per panel member using `POST /api/applicants/{id}/interview-scores` with `{ "panelMember": "Panel A", "score": 82 }`. Scores are 0–100; one score per applicant/panel member.
- Generate a draft Management or NRI list with `POST /api/merit-lists/generate` and `{ "course": "B.Sc Nursing", "quota": "Management", "academicYear": 2027 }`.
- Merit = 70% PCB percentage + 30% average interview score. Ties: PCB percentage descending, English score descending (Pass = 35), then older DOB. Application number is the final deterministic sort key.
- Only ELIGIBLE applicants with valid PCB/English/DOB and at least one panel score are included. State Merit is excluded because the state performs that allotment.
- Draft lists are available for staff review at `GET /api/merit-lists/{id}/review`; published results are hidden from the result endpoint until approval. Only Principal can approve via `POST /api/merit-lists/{id}/approve`; approved lists can be viewed with `GET /api/merit-lists/{id}`.
- Seat matrix must be configured before generation. Proposed allotment uses available seats; list generation does not decrement seat counts.
- This is a development implementation. Confirm course-specific GNM/Post Basic merit rules, academic year and official test cases with the college before production.
