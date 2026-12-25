# AdmitFlow — admissions application prototype

A responsive applicant portal and admissions-office document review dashboard for Mercy Hills College of Nursing. This prototype focuses on the application/document-verification slice: applicant details, programme/quota, academic information, supporting files, and per-document verification or rejection with an applicant-visible reason.

## Run locally

1. Install Node.js 20.19+ or 22.12+.
2. From this folder, run `npm install`.
3. Run `npm run dev` and open the local address printed by Vite.
4. Use **Applicant view / Staff view** in the top bar to switch between the two demo workflows.

## Included

- Applicant form with personal/contact, course/quota, and academic fields.
- Document checklist with individual upload/replacement controls.
- Applicants must attach at least one actual file in the current browser session before submitting the form.
- Browser-side checks for PDF, JPG, JPEG, PNG, and a 2 MB per-file limit.
- Staff queue with search/status filters and per-document Verify / Reject actions.
- Rejection requires a reason; the applicant sees it and can upload a replacement, which returns to pending review.
- Browser-local demo state and fictional seeded profile/documents.
- Eligibility remains pending staff confirmation; no eligibility rules are inferred.

## Prototype limitations and production requirements

This is a front-end demonstration, not a connected admissions system. Selected file contents are not uploaded or shared with staff; only file names and statuses are held in browser local storage. Production use requires the approved Spring Boot API, PostgreSQL/Flyway persistence, authenticated role-based authorization, institution scoping, protected file storage, server-side MIME/size validation, and audit events. Medical records are intentionally absent from the Office review workflow and must remain restricted to authorized Medical Officer/Principal roles. Exact photo formats and current-year eligibility rules require client approval before go-live.

The project uses React + TypeScript with Vite. Run `npm run build` to type-check and create a production frontend bundle.
