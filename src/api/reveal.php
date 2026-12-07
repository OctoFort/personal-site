<?php
/**
 * POST /api/reveal.php   body: {"key": "<email>"}   (JSON or form field "key")
 *
 * Returns the owner's full name and student ID only when the key matches.
 * The key itself is never stored in this repository: only its SHA-256 hash, in
 * config.php (not committed) or in the REVEAL_KEY_SHA256 environment variable.
 *
 * Responses (JSON):
 *   200 {"ok":true,"name":"…","studentId":"…","email":"…"}
 *   400 {"ok":false,"error":"invalid"}       missing or malformed key
 *   401 {"ok":false,"error":"wrong"}         key does not match
 *   405 {"ok":false,"error":"method"}        not a POST
 *   429 {"ok":false,"error":"rate_limited"}  too many failed tries
 *   500 {"ok":false,"error":"server"}        not configured
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');

const MAX_FAILS = 5;          // failed tries allowed ...
const WINDOW_SECONDS = 900;   // ... per 15 minutes per client

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function config(): array
{
    $file = __DIR__ . '/config.php';
    $cfg = is_file($file) ? (array) require $file : [];
    $env = static fn (string $k): string => (string) (getenv($k) ?: '');
    return [
        'key_sha256' => strtolower(trim($cfg['key_sha256'] ?? $env('REVEAL_KEY_SHA256'))),
        'name'       => trim($cfg['name'] ?? $env('REVEAL_NAME')),
        'student_id' => trim($cfg['student_id'] ?? $env('REVEAL_STUDENT_ID')),
        'email'      => trim($cfg['email'] ?? $env('REVEAL_EMAIL')),
        'salt'       => (string) ($cfg['salt'] ?? $env('REVEAL_SALT')),
        'data_dir'   => (string) ($cfg['data_dir'] ?? ($env('REVEAL_DATA_DIR') ?: __DIR__ . '/.data')),
        // Docker + Caddy only: host name of the reverse proxy whose X-Forwarded-For is trusted.
        'proxy_host' => trim((string) ($cfg['trusted_proxy_host'] ?? $env('REVEAL_TRUSTED_PROXY_HOST'))),
    ];
}

/**
 * The visitor's IP. Behind the Caddy proxy (Docker) every request comes from Caddy's
 * address, so all visitors would share one rate-limit bucket. X-Forwarded-For is used
 * only when the request really comes from the configured proxy host; anyone else
 * could forge that header.
 */
function clientIp(array $cfg): string
{
    $remote = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    $proxy = $cfg['proxy_host'];
    if ($proxy !== '' && $remote !== '' && in_array($remote, (array) @gethostbynamel($proxy), true)) {
        $hops = array_map('trim', explode(',', (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '')));
        $last = end($hops);
        if (is_string($last) && filter_var($last, FILTER_VALIDATE_IP)) {
            return $last; // the address Caddy itself saw
        }
    }
    return $remote;
}

/** Path of the rate-limit file for this client (IP is hashed, never stored in clear). */
function attemptsFile(array $cfg): ?string
{
    $dir = $cfg['data_dir'];
    if (!is_dir($dir) && !@mkdir($dir, 0700, true)) {
        // Fail open (the name stays reachable) but tell the owner: no rate limit right now.
        error_log('reveal.php: rate-limit folder not writable: ' . $dir);
        return null;
    }
    if (!is_writable($dir)) {
        error_log('reveal.php: rate-limit folder not writable: ' . $dir);
        return null;
    }
    $ip = clientIp($cfg);
    return $dir . '/' . hash('sha256', $cfg['salt'] . '|' . $ip) . '.json';
}

/** @return int[] timestamps of recent failures */
function recentFailures(?string $file): array
{
    if ($file === null || !is_file($file)) {
        return [];
    }
    $list = json_decode((string) @file_get_contents($file), true);
    $now = time();
    return array_values(array_filter(is_array($list) ? $list : [], static fn ($t) => is_int($t) && $t > $now - WINDOW_SECONDS));
}

function cleanupOldFiles(string $dir): void
{
    // Occasionally delete stale rate-limit files so nothing personal piles up.
    if (random_int(1, 20) !== 1) {
        return;
    }
    foreach (glob($dir . '/*.json') ?: [] as $f) {
        if (filemtime($f) < time() - WINDOW_SECONDS) {
            @unlink($f);
        }
    }
}

// ---------- request ----------
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'error' => 'method']);
}

$cfg = config();
if (!preg_match('/^[0-9a-f]{64}$/', $cfg['key_sha256']) || $cfg['name'] === '') {
    error_log('reveal.php: not configured (key hash or name missing)');
    respond(500, ['ok' => false, 'error' => 'server']);
}

$raw = file_get_contents('php://input', false, null, 0, 2048);
$data = json_decode((string) $raw, true);
$key = is_array($data) ? ($data['key'] ?? '') : ($_POST['key'] ?? '');
$key = is_string($key) ? strtolower(trim($key)) : '';

if ($key === '' || strlen($key) > 254 || !filter_var($key, FILTER_VALIDATE_EMAIL)) {
    respond(400, ['ok' => false, 'error' => 'invalid']);
}

$file = attemptsFile($cfg);
$fails = recentFailures($file);
if (count($fails) >= MAX_FAILS) {
    header('Retry-After: ' . WINDOW_SECONDS);
    respond(429, ['ok' => false, 'error' => 'rate_limited']);
}

if (hash_equals($cfg['key_sha256'], hash('sha256', $key))) {
    if ($file !== null && is_file($file)) {
        @unlink($file);
    }
    respond(200, ['ok' => true, 'name' => $cfg['name'], 'studentId' => $cfg['student_id'], 'email' => $cfg['email']]);
}

// Wrong key: remember the failure and slow the client down a little.
$fails[] = time();
if ($file !== null) {
    @file_put_contents($file, json_encode($fails), LOCK_EX);
    cleanupOldFiles(dirname($file));
}
usleep(400000);
respond(401, ['ok' => false, 'error' => 'wrong']);
