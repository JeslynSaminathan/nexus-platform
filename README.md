# NEXUS V7.0 staging candidate — consolidated English-only release

**Upgrade from working V6.5.1.** Existing SQL 22+23, UI, account menu, intern template, employee point forms, username login, personal workspace, attendance, team calendar, VDI and lead-only leave approvals are preserved. No multilingual implementation.

## Deployment — one new migration
1. Use a staging Supabase database and fictional test accounts only. Verify SQL 01–21 and combined SQL 22/23 are already applied (optional employee registrations depend on confirmed Auth accounts). Back up the database and current deployment.
2. Run **24_NEXUS_Admin_Lifecycle_and_Reminders.sql** in Supabase. Do not rerun old leave migrations.
3. In your staging GitHub branch replace public/index.html, src/worker.mjs and wrangler.jsonc. Verify Cloudflare holds SUPABASE_SERVICE_ROLE_KEY as a **Secret** (never a public variable or checked-in key). The existing AI binding must remain. Cron is now defined in wrangler.jsonc, 09:15, 09:20 and 09:25 UTC Monday–Friday (17:15, 17:20, 17:25 MYT). Retries deduplicate by user and date. Monitor Cron trigger deployment and execution.
4. Test Jeslyn, Ms Aliza, Mr Hashim and fictional ordinary employee/intern accounts. Test authorization with direct API requests, not just visual button hiding.
5. Merge after all acceptance tests below pass. Do not deploy to production with company data until employer authorization, security review, AI-processing approval, privacy review and backup/recovery validation are complete.

## V7 candidate modules
- User directory: name/username search, active filter, last recorded Auth sign-in time; ordinary accounts can be activated/deactivated or password reset by Jeslyn.
- Password resets generate temporary unique credentials shown once. Existing passwords cannot be viewed. Reserved lead accounts and administrator use authorized Supabase dashboard recovery. Reset does not promise global session revocation or mandatory change at next login. Deactivation uses membership RLS, not Auth banning; a previously issued session might regain access after reactivation. Verify actual session policy before real use.
- Audit: most recent 100 creation, activation/deactivation, reset requests/completions, admin employment and manager changes. No password stored. Existing pre-migration actions are not backfilled. A failed or ambiguous reset may leave a requested-only event.
- Employment and leave manager settings remain separate. Only authorized leads review leave or grant RL credits.
- Team reports: administrator can generate the existing manual stand-up or AI executive summary using submitted source reports for the selected date. Individual report detail tables remain exact source data. AI gives draft only; verify facts, wording and client associations before copying. Source size capped; if too large or AI quota exhausted use manual. Individual drafting unchanged.
- Reminders: stored in-app daily report reminders at 5:15 PM MYT weekdays; approved leave and already submitted reports excluded at scheduling time. Duplicate retries suppressed. The user sees the saved reminder upon opening NEXUS or on polling while signed in; no email, SMS, Teams or browser push. Holidays not configured. If scheduling is delayed past 5:30 PM, no new reminder is created.
- English UI only.

## Mandatory staging acceptance checklist
- [ ] Admin can register, search, view sign-in timestamp, deactivate/reactivate ordinary test user.
- [ ] Ordinary users/leads denied direct RPC calls for creation, reset, status change and audit. Protected account modifications rejected. Check database grants and service secret exposure.
- [ ] Deactivated account denied access to all tables/RPCs including already-issued session; verify reactivation/session policy.
- [ ] Unique reset credential works, previous password fails; confirm reset requested/completed audit, verify no sensitive logging, test partial failure recovery.
- [ ] Verify management audit and no self approval; Hashim sees only assigned leave, Aliza default route, Jeslyn cannot review or grant.
- [ ] Check intern and employee report layouts, AI single-report drafting and AI team draft authorization/quota. Compare team report with submitted originals.
- [ ] Test cron in staging at MYT window with pending, submitted and approved-leave fictional users; verify one reminder per date, service-only scheduling and own-only reads. Close/reopen NEXUS to verify saved reminder.
- [ ] Verify responsive account menu, attendance, VDI reservations, calendar, working date rollover, backup and restoration.
- [ ] Confirm approved organization identity/recovery process, retention, logging, access review and external AI policy before real data.

## Validation already performed
JS syntax, HTML IDs, mocked Worker authorization, credential generation, duplicate handling, password reset audit/error paths, AI source preservation/authorization/quota, reminder scheduler secret, and static SQL transaction/cron configuration checks passed. No live database or production deployment tests performed; no production-readiness certification. Real-browser rendering unavailable locally.
