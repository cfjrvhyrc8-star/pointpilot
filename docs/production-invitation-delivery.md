# Private pilot delivery

The production Edge Function pilot-invitation-worker verifies JWTs. It checks the designated owner's verified identity, active membership and staff role. The deployment binds __APPROVED_OWNER_UUID__ to the confirmed operator ID. The placeholder denies all users if left unchanged. The private POINTPILOT_INVITATION_RESEND_KEY stays in Supabase. Never copy it into the browser app or an operator command.

1. Validate the private list and review account state before making changes. Obtain explicit approval for each intended recipient. Skip existing active users and investigate previous invitations. Do not restore revoked access automatically.
2. Provision only approved identities and membership. Queue one unique pilot campaign per user. Verify identity, recipient, campaign, queue UUID and absence of previous deliveries.
3. Keep POINTPILOT_INVITATIONS_ENABLED unset while staging. Store POINTPILOT_APPROVED_INVITATIONS privately as JSON with campaign (pilot- followed by lowercase letters, numbers or hyphens), expiresAt (Unix milliseconds, at most 24 hours ahead), and entries (1–100 objects containing queueId, userId and lowercase email). Never commit a populated list.
4. After approval only, set POINTPILOT_INVITATIONS_ENABLED to true. In /assist/operator open Invitation delivery and check status. This check sends no email. There is no automatic dispatch.
5. Use a trusted private operator process with a short-lived POINTPILOT_OPERATOR_TOKEN and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Run node scripts/send-pilot-invitation.mjs QUEUE_UUID --send-approved once per approved recipient. Never pass credentials on the command line or in chat.
6. Match the accepted receipt against Resend. Check first delivery before proceeding. Hold any uncertain row for manual reconciliation. Never change campaigns to retry. Turn delivery off after the approved window, clear the manifest and verify the status again.
