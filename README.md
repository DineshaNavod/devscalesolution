# Contact form backend — setup

This folder handles the "Start a Project" contact form using PHP + PHPMailer,
sending through Brevo SMTP to your Gmail inbox. Built for InfinityFree hosting
(no Composer required — PHPMailer is included as plain files).

## 1. Upload

Upload this entire `mail/` folder (including `PHPMailer/`) into the same
directory as `index.html` on your InfinityFree hosting, so the form can POST
to the relative path `mail/send-mail.php`.

## 2. Configure your credentials

1. Copy `config.example.php` to `config.php` in this same folder.
2. Open `config.php` and fill in:
   - `smtp_username` / `smtp_password` — your Brevo SMTP login and SMTP key
     (Brevo dashboard → SMTP & API → SMTP tab).
   - `from_email` — a sender address verified in your Brevo account.
   - `to_email` — the Gmail address you want submissions delivered to.
3. **Never** commit `config.php` to a public repository and never reference
   it from any JavaScript — it is only read server-side by `send-mail.php`.

The included `.htaccess` blocks direct browser access to `config.php`.

## 3. How it works

```
Visitor → HTML contact form → mail/send-mail.php → PHPMailer → Brevo SMTP → Your Gmail inbox
```

- `send-mail.php` validates and sanitizes all fields server-side (name,
  email, phone, project type, budget, message), rejects invalid or missing
  data with a 422 response, and rate-limits repeat submissions.
- On success it returns `{"success": true}`; the frontend then shows the
  "your brief is in" message. On failure it returns
  `{"success": false, "error": "..."}` and the frontend shows the error
  message instead.

## 4. Testing

After uploading and configuring, submit the form on your live site once.
Check your Gmail inbox (and spam folder the first time). If nothing arrives,
check your hosting's PHP error log — send failures are logged there without
ever exposing SMTP details to the browser.
