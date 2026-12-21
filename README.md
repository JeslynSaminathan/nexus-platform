# NEXUS V6.5.1 — Compact account menu + combined SQL 22 and 23

## Upgrade
- Verify SQL 20 was applied, and the authorized lead accounts are configured (SQL 17 and optional 21). 
- Run **22_23_NEXUS_Leave_and_User_Management.sql** once instead of running separate SQL 22 and 23. If SQL 22 or SQL 23 has already been run, the combined migration is written to rerun safely with the same identities; apply in staging and review existing manager assignments first. It preserves the two original SQL bodies in one transaction. Do not run SQL 16 or 20 again after this migration, as those overwrite approval permissions.
- Configure the server-only SUPABASE_SERVICE_ROLE_KEY secret in Cloudflare if user creation has not already been configured. Do not expose it in the repository or HTML.
- Replace public/index.html and src/worker.mjs in staging. The Worker is identical to V6.5; if V6.5 was successfully deployed, only the HTML needs replacing. Existing wrangler configuration is unchanged.
- Click the profile card to open the menu. All accounts see settings, current notifications, password change, appearance and sign out. Jeslyn sees user management; only assigned authorized leave leads see Leave approvals. Notification preferences and additional language translations are not implemented in this release; the menu links to the existing notifications function.
- Validate desktop/mobile placement and server permissions using fictional staging accounts. Confirm the menu closes on escape, clicking outside, changing page or signing out. Verify each action and perform live tests before merging.

Validation: JS syntax and unique HTML IDs; simulated account menu role and focus behavior; prior mocked account provisioning tests; SQL body integrity and single transaction checked. Real-browser rendering could not be tested locally because the browser executable was unavailable, and live database/deployment tests are pending.

## V6.5 setup details (reference only; use the combined migration)

# NEXUS V6.5 — Administrator user provisioning

## Upgrade from V6.4.1
1. Complete the previous staging deployment and verify SQL 22 and the registered Jeslyn administrator (SQL 17).
2. Execute the combined SQL 22 + 23 in the Supabase SQL Editor. It adds a read-only authorization check/username roster and service-role-only account registration RPC. It does not change the leave approver roles.
3. In Cloudflare Workers & Pages > nexus-platform > Settings > Variables and Secrets, add a **Secret** named SUPABASE_SERVICE_ROLE_KEY using the Supabase project's legacy service_role key. Obtain it privately in the authorized Supabase dashboard. NEVER put it inside index.html, wrangler.jsonc, GitHub, this chat or a regular public variable. Use a separate staging Supabase project with fictional accounts for testing. The secret grants broad project access, so deploy only with employer authorization and restrict Cloudflare secret/deploy access. If no authorized server key is available, continue using the existing manual account setup; do not bypass authorization.
4. Replace public/index.html and src/worker.mjs in the staging branch. The existing wrangler.jsonc is unchanged. Check the Worker secret is available for the deployment you are testing.
5. Sign in as jeslyn and go to Settings & profile > User management. Enter a username, name and employment type, and click Create user & generate credentials. A unique random temporary password is displayed only after Auth and membership creation succeed. Copy privately to the intended user, then dismiss. Passwords are not stored in application tables, logs or browser storage. Users can change their password under Account security (not forced by this release). They complete designation and department on login.
6. Verify the new account can sign in, complete profile and access only normal employee features. Apply manager assignment in the existing admin Settings panel. Reserved privileged usernames jeslyn, aliza and hashim still use the previously approved setup scripts, not generic creation. No existing accounts/passwords are changed; no admin or lead roles can be granted through this form. Existing-user password recovery remains an authorized dashboard task because the test aliases are not real mailboxes.
7. Test ordinary employee, Aliza, Hashim and signed-out requests against the creation endpoint. Confirm duplicate usernames are refused and no privileged account is created. If creation is unconfirmed, inspect Authentication and membership in the dashboard before retrying; Auth creation and SQL registration are separate operations, so an unapproved Auth identity may remain after failure. Do not blindly delete or reset existing accounts. Review live RLS and auth checks before deployment with real data.
8. Merge only after staging tests pass.

Validation: JavaScript syntax, HTML ID uniqueness and mocked Worker requests passed. No actual accounts created, no secret supplied, no live Supabase/Cloudflare tests. Username-only login, report formats, AI drafting and V6.4.1 leave approval separation retained.

## Previous release reference

# NEXUS V6.4.1 – Separate leave approvals from administration

Development staging only. Use fictional records and employer-approved accounts until live security testing is complete.

## Upgrade from V6.4
1. Finish the current merge. Verify SQL 16–17, 19 and 20 were successfully applied in the staging database.
2. If Mr Hashim does not yet have an active approved employee membership, create his confirmed test Auth account using hashim@nexus.example and a unique temporary password, then run SQL 21. Verify Ms Aliza already has an active employee membership using aliza@nexus.example (SQL 17).
3. Run the combined SQL 22 + 23. It binds the approved lead accounts to their Auth UUIDs. It requires Ms Aliza to be active; if Hashim is missing, he remains unavailable as an approver until registered and SQL 22 is run again. Reruns do not silently replace existing lead identities.
4. Replace public/index.html with the file in this release, using staging. The worker and wrangler configuration have not changed. Do not rerun SQL 16 or 20 after SQL 22, because those migrations overwrite leave authorization rules.
5. Sign in as Jeslyn, open Settings & profile > Leave approval managers and assign verified direct reports to Mr Hashim or Ms Aliza. No names have been inferred. Default is Ms Aliza for all unassigned employees; Ms Aliza's own requests default to Mr Hashim, and Mr Hashim's default to Ms Aliza. If an assigned lead is inactive or unavailable, new requests are blocked instead of silently rerouted. Existing assignments to non-leads are removed during SQL 22 and return to default routing; all remaining explicit assignments now include replacement leave.
6. Test all three accounts and a fictional regular employee. Jeslyn must not see the approval panel, grant credits or read other users' leave notes or credit details. Test direct RPC calls as Jeslyn and as an ordinary employee; they must be rejected. The two leads may only review or grant credits for employees routed to them. Ensure approved replacement leave deducts credits once, and insufficient credits prevent approval. Test both leads' own requests, unavailable lead behavior and reassignment of pending requests. Historical reviewed requests retain the actual reviewer.
7. Merge only after staging tests pass. This release does not add notifications or change username sign-in, profile, report templates, AI drafting, attendance or calendar.

## Role separation
System admin manages memberships, profiles and reporting assignments. Only the designated lead accounts can approve/reject leave and grant replacement credit, and only for their routed staff. Neither may approve their own leave or grant their own credits. Assignment of a lead's own leave to the other lead is allowed. These are leave-specific assignments, not a general HR reporting hierarchy.

Validation: HTML ID uniqueness and JavaScript syntax; isolated approval gating tests; SQL policy and RPC review. No live Supabase migrations, direct API or concurrency tests performed. Reconfirm the official business leave policy with authorized staff before production use.
