<?php
/**
 * DevScale Solutions — Contact form handler
 *
 * Flow: Visitor -> HTML form -> this file (PHP on InfinityFree) ->
 *       PHPMailer -> Brevo SMTP -> your Gmail inbox
 *
 * Security notes:
 *  - SMTP credentials live only in config.php on the server, never in JS.
 *  - All input is sanitized and validated server-side before use.
 *  - A honeypot field ("website") silently rejects most bots.
 *  - Basic rate limiting via session to reduce spam/abuse.
 */

declare(strict_types=1);

// ---- Always respond as JSON ------------------------------------------------
header('Content-Type: application/json; charset=UTF-8');

// ---- CORS (same-origin by default; see config.php to allow others) --------
$configPath = __DIR__ . '/config.php';
if (!file_exists($configPath)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server is not configured yet.']);
    exit;
}
$config = require $configPath;

if (!empty($config['allowed_origin'])) {
    $origins = array_map('trim', explode(',', $config['allowed_origin']));
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (in_array($origin, $origins, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Accept');
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed.']);
    exit;
}

// ---- Very light rate limiting (1 submission per 20 seconds per session) ---
session_start();
$now = time();
if (!empty($_SESSION['last_submit']) && ($now - $_SESSION['last_submit']) < 20) {
    http_response_code(429);
    echo json_encode(['success' => false, 'error' => 'Please wait a moment before sending another message.']);
    exit;
}

// ---- Honeypot (add a hidden "website" field to the HTML form if desired) --
if (!empty($_POST['website'])) {
    // Silently pretend success so bots don't learn anything.
    echo json_encode(['success' => true]);
    exit;
}

// ---- Collect + sanitize input ----------------------------------------------
function clean_text(string $value): string {
    $value = trim($value);
    $value = strip_tags($value);
    return $value;
}

$name    = clean_text($_POST['name'] ?? '');
$email   = trim($_POST['email'] ?? '');
$phone   = clean_text($_POST['phone'] ?? '');
$type    = clean_text($_POST['type'] ?? '');
$budget  = clean_text($_POST['budget'] ?? '');
$message = clean_text($_POST['message'] ?? '');

$errors = [];

if ($name === '' || mb_strlen($name) > 120) {
    $errors[] = 'A valid name is required.';
}
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'A valid email address is required.';
}
if ($type === '') {
    $errors[] = 'Please select a project type.';
}
if ($budget === '') {
    $errors[] = 'Please select a budget range.';
}
if ($message === '' || mb_strlen($message) > 5000) {
    $errors[] = 'Please include a project message (under 5000 characters).';
}
if ($phone !== '' && !preg_match('/^[0-9+\-\s()]{6,20}$/', $phone)) {
    $errors[] = 'Phone number looks invalid.';
}

if (!empty($errors)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'error' => implode(' ', $errors)]);
    exit;
}

// ---- Load PHPMailer (manual install — no Composer needed on InfinityFree) -
require __DIR__ . '/PHPMailer/src/Exception.php';
require __DIR__ . '/PHPMailer/src/PHPMailer.php';
require __DIR__ . '/PHPMailer/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as PHPMailerException;

$mail = new PHPMailer(true);

try {
    // Server / SMTP settings (Brevo)
    $mail->isSMTP();
    $mail->Host       = $config['smtp_host'];
    $mail->SMTPAuth   = true;
    $mail->Username   = $config['smtp_username'];
    $mail->Password   = $config['smtp_password'];
    $mail->SMTPSecure = $config['smtp_secure'] === 'ssl'
        ? PHPMailer::ENCRYPTION_SMTPS
        : PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = (int) $config['smtp_port'];

    // Sender / recipient
    $mail->setFrom($config['from_email'], $config['from_name']);
    $mail->addAddress($config['to_email'], $config['to_name']);
    $mail->addReplyTo($email, $name);

    // Content
    $mail->isHTML(true);
    $mail->Subject = 'New project brief — ' . $name . ' (' . $type . ')';

    $safeName    = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
    $safeEmail   = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');
    $safePhone   = htmlspecialchars($phone !== '' ? $phone : '—', ENT_QUOTES, 'UTF-8');
    $safeType    = htmlspecialchars($type, ENT_QUOTES, 'UTF-8');
    $safeBudget  = htmlspecialchars($budget, ENT_QUOTES, 'UTF-8');
    $safeMessage = nl2br(htmlspecialchars($message, ENT_QUOTES, 'UTF-8'));

    $mail->Body = "
        <h2>New project brief from the DevScale Solutions website</h2>
        <p><strong>Name:</strong> {$safeName}</p>
        <p><strong>Email:</strong> {$safeEmail}</p>
        <p><strong>Phone:</strong> {$safePhone}</p>
        <p><strong>Project type:</strong> {$safeType}</p>
        <p><strong>Budget range:</strong> {$safeBudget}</p>
        <p><strong>Message:</strong><br>{$safeMessage}</p>
    ";
    $mail->AltBody = "New project brief\n\n"
        . "Name: {$name}\nEmail: {$email}\nPhone: {$phone}\n"
        . "Project type: {$type}\nBudget: {$budget}\n\nMessage:\n{$message}";

    $mail->send();

    $_SESSION['last_submit'] = $now;
    echo json_encode(['success' => true]);
} catch (PHPMailerException $e) {
    http_response_code(500);
    // Log the real error server-side; never expose SMTP details to the client.
    error_log('DevScale contact form mail error: ' . $mail->ErrorInfo);
    echo json_encode(['success' => false, 'error' => 'We could not send your message right now. Please try again shortly.']);
}
