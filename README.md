# NEXUS V6.1 — Employment profiles and original intern report

Development staging only. Use fictional information until company approval and live account, data and AI testing are complete.

1. If SQL 14 was not already applied, run 14_NEXUS_Report_Classification.sql once. If the table exists, confirm the previous migration completed; do not drop or recreate it.
2. Run 15_NEXUS_Job_Designations.sql in Supabase. It adds designation, department and reporting manager to the existing employment classification. It does not change authentication or admin access.
3. Replace the three files at their existing GitHub staging paths: public/index.html, src/worker.mjs, wrangler.jsonc. Keep SQL files outside the public folder.
4. Check the Cloudflare preview. Open Settings & profile as the approved test administrator. Edit any test account's employment details using the per-user Save button. Free-text designation permits custom roles without code changes. Unclassified users default to employee point form; designate interns explicitly.
5. Sign in as each test account. Check the profile and generate test notes using TESSERACT. Interns receive the original table style (800px, columns 208/592px, original colour values, Arial 11pt and 1.5 spacing); regular employees receive numbered points. The template is rendered by the app, never the language model. The reporting manager is not sent to the AI.
6. Review and copy both reports, confirm the saved format and verify that ordinary members cannot modify employment details or access roles. Verify the Outlook paste with Keep Source Formatting. Merge only after testing.

Validation: JavaScript syntax, original report style-token comparison, point-form renderer and mocked AI Worker context passed. No live database migrations, real model calls, complete browser UI test, or Outlook rendering test were performed. Employees' actual profiles are not prefilled.
