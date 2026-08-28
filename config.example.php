<?php
/**
 * SMTP / mail configuration for DevScale Solutions contact form.
 *
 * 1. Copy this file to "config.php" (same folder).
 * 2. Fill in your real Brevo SMTP credentials below.
 * 3. Never commit config.php to a public repo, and never reference it
 *    from any JavaScript file — it is only ever read by send-mail.php
 *    on the server.
 *
 * Where to find your Brevo SMTP credentials:
 *   Brevo dashboard -> SMTP & API -> SMTP tab
 *   (Login is usually your Brevo account email; the SMTP key is
 *    generated separately from your account password.)
 */

return [
    // Brevo SMTP connection
    'smtp_host'       => 'smtp-relay.brevo.com',
    'smtp_port'        => 587,                 // 587 = STARTTLS (recommended)
    'smtp_secure'      => 'tls',                // 'tls' for port 587, 'ssl' for port 465
    'smtp_username'    => 'your-brevo-login@example.com',
    'smtp_password'    => 'your-brevo-smtp-key',

    // The "From" address MUST be a sender verified in your Brevo account.
    'from_email'       => 'no-reply@yourdomain.com',
    'from_name'        => 'DevScale Solutions Website',

    // Where the contact form submissions should land — your Gmail inbox.
    'to_email'         => 'your-gmail-address@gmail.com',
    'to_name'          => 'DevScale Solutions',

    // Optional: comma-separated list of allowed origins for CORS.
    // Leave empty to allow only same-origin requests (recommended).
    'allowed_origin'   => '',
];
