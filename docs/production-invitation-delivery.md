# PointPilot pilot delivery

Run only from a trusted private worker. The production command sends one approved queue row. No scheduler or public HTTP endpoint is enabled.

1. Verify the approved recipient against the existing confirmed account, active pilot membership and queued campaign. Provision access separately before delivery. The command never creates an account or grants access.
2. Inject RESEND_API_KEY (sending only, limited to pointpilot.in) and POINTPILOT_ADMIN_SECRET (production Supabase server secret) through private runtime secrets. Keep both out of client builds, shell arguments, chat and logs. The Supabase SMTP configuration does not populate these variables.
3. Run node scripts/test-resend-invitations.mjs without credentials. Confirm the intended sender no-reply@pointpilot.in and reply address arvinduppal@me.com before any real send.
4. For an approved test recipient only, set POINTPILOT_INVITATIONS_ENABLED=true for the single process and run node scripts/send-pilot-invitation.mjs QUEUE_UUID --send-approved. Leave the flag unset at all other times.
5. Match the accepted receipt in pilot_invitation_queue to Resend's delivered event. Check the test inbox and complete the OTP flow before authorizing a cohort. Provider acceptance alone does not prove delivery.
6. If processing stalls or the row enters review, inspect provider history before reconciliation. Never create a second campaign to retry an uncertain delivery. Disable further sends by removing the flag.
