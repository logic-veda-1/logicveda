# AdmitFlow workspace notes

- Frontend: React + TypeScript + Vite. Run `npm run dev`, `npm run build`, and `npm run lint` from the workspace root.
- Keep the implementation focused on applicant applications and per-document staff review; do not invent eligibility rules.
- Seeded applicant details are fictional demo data only. Do not add real applicant data or confidential files to source control.
- The current client is a browser-only prototype. Do not imply that uploads, role selection, or document decisions provide production authentication, server persistence, or secure storage.
- PDF/JPG/JPEG/PNG and 2 MB are prototype upload checks based on the design document; exact photo extensions require client confirmation.
- Medical records must not appear in the Office review UI. Medical information is restricted to Medical Officer/Principal permissions in the intended system.
