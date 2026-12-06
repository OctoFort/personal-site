<?php
// Copy to  htdocs/api/config.php  on InfinityFree (File Manager), fill in, and NEVER commit it.
// In Docker use the .env file instead (see .env.example); this file is not needed there.
return [
    // SHA-256 of the lowercased key email. Generate with:
    //   php -r 'echo hash("sha256", strtolower(trim("teacher@example.com")));'
    'key_sha256' => '3ebed07f16ff87d21fdafaa13bd32fdbbf17886bbc9693481075f69d09bd2e12',
    'name'       => 'First Last',
    'student_id' => 'XXBXXXXXX',
    'email'      => 'you@kbtu.kz',
    // Any long random string; used to hash visitor IPs for the rate limit.
    'salt'       => 'change-me-to-a-long-random-string',
];
