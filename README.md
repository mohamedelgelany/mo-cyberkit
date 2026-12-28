# Mo CyberKit

A bilingual, mobile-first Progressive Web App for practical cybersecurity and privacy learning. Built with vanilla HTML, CSS and JavaScript; no frameworks, package installation, account or backend required for core tools.

**العربية | English** · **PWA** · **Local-first** · **GitHub Pages**

## الأدوات / Tools

| Tool | Function | Requirement / limits |
|---|---|---|
| PassGuard | Secure random password generator and rough strength assessment | Uses browser CSPRNG; no breach database or crack-time guarantee |
| PhishGuard | URL structure and phishing indicators | No requests to the target URL, no live reputation/ML; false positives and negatives possible |
| Secure Notes | Encrypt one local note, unlock, export and import encrypted backup | Browser storage; may be erased, no password recovery |
| QR Shield | Inspect pasted QR content; decode QR images on supported browsers | BarcodeDetector is optional; on iPhone Safari, copy QR text from native Camera preview where supported and paste into app |
| IP Intelligence | Public IP, network and approximate location | Optional explicit request to ipapi.co; IP is shared with that service; availability, accuracy and rate limits depend on provider |
| CryptoVault | Encrypt/decrypt files and download them | 20 MiB original file limit; original file not erased; original filename visible in authenticated header |
| Mo Authenticator | TOTP SHA-1, six-digit code, 30-second intervals | Manual Base32 input, temporary memory only; educational test accounts only |
| Privacy Cleaner | Re-encode selected photo to JPEG using canvas | Removes original embedded EXIF by re-encoding; maximum source file 25 MiB, output longest edge 4096 px; no promise of complete anonymization |
| Cyber Swiss Knife | SHA-256, Base64/Hex encode/decode, JWT inspection | Local only; encoding is not encryption, JWT signature not verified |
| Security Dashboard | Personal security self-assessment | Local checklist, not a device scan |

## النشر على GitHub Pages (بالعربي)

1. فك ضغط ملف المشروع.
2. أنشئ Repository جديد على GitHub باسم `mo-cyberkit` (يفضل Public إذا أردت استخدام GitHub Pages المجاني).
3. ارفع **محتويات** مجلد المشروع إلى جذر المستودع، بما فيها مجلد `icons` وملف `.nojekyll`، وليس ملف ZIP نفسه.
4. افتح Settings → Pages. تحت Build and deployment اختر Deploy from a branch، ثم `main` و `/ (root)` واحفظ.
5. بعد نجاح النشر استخدم الرابط الذي يعرضه GitHub Pages، مثل:
   `https://YOUR_USERNAME.github.io/mo-cyberkit/`
6. افتح الرابط في Safari على الآيفون → Share → Add to Home Screen → Add.
7. افتح التطبيق أول مرة بالإنترنت حتى يسجل Service Worker ويخزن ملفات الواجهة. جرّب بعدها وضع الطيران وافتح التطبيق ثانية.

لا توجد مفاتيح API سرية مطلوبة. لا تضع كلمات مرور أو أسراراً حقيقية في المستودع.

## Run locally / التشغيل على الكمبيوتر

From the project directory:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/` in your browser. Do not simply double-click index.html or use a plain HTTP LAN IP: Web Crypto and Service Workers require a secure context such as HTTPS or localhost.

## Architecture

```text
index.html             App shell and semantic layout
style.css              Responsive dark/purple UI, safe-area support, RTL/LTR
app.js                 Tool views, translations, local state, UI actions
crypto.js              Web Crypto primitives and TOTP implementation
manifest.webmanifest   PWA install metadata
sw.js                  Same-origin offline asset cache
icons/                 192 and 512 px PNG icons
tests/crypto.test.cjs  Automated crypto tests (Node 24+)
.nojekyll              Static GitHub Pages compatibility
```

## Security design & limitations

- AES-GCM 256-bit with a random 96-bit IV and random 128-bit salt for each encryption. PBKDF2-SHA256 (600,000 iterations) derives the encryption key; headers are authenticated as additional data. A password of at least 12 characters is required for encryption. Choose a long, unique passphrase. The encrypted file format is a versioned JSON container; the header, including file metadata, is not encrypted.
- Private file and note contents are processed on-device. Secure Notes stores ciphertext only, not passwords; decrypted text is visible while open. Notes and checklist are saved in localStorage. Browser storage can be purged; export a backup and verify you can decrypt it. Closing a tool clears its UI; this is not guaranteed memory erasure.
- TOTP keys are temporary and not saved. Password and OTP copies may remain in the system clipboard; clear it when appropriate.
- No ads, analytics, remote fonts, dependencies, or login. IP lookup is the only intentional external data request. GitHub Pages hosting itself receives ordinary web requests and remains a trusted code source. A compromised deployment, browser or device can access decrypted data.
- The service worker caches only app assets, not personal data or IP results. On updates, increment the cache version in sw.js; deploy all assets together. Offline operation depends on successful caching and operating-system storage policies.
- Phishing score is solely an indicator count weighted by URL patterns. It does not query DNS or navigate to the link. HTTPS does not prove legitimacy. To add actual threat reputation, use a backend proxy for an authorized security API, validate requests, rate limit and disclose transmitted URLs. Do not expose API secrets in static JS.
- QR Shield never automatically navigates. Native QR image decoding requires the optional browser BarcodeDetector API. A future version can vendor a vetted, licensed JS QR decoder to improve Safari support.
- Privacy Cleaner uses canvas JPEG encoding to avoid copying source metadata, but does not remove identifying visual content; some formats such as HEIC may fail if the browser cannot decode them. Verify output metadata for sensitive use.
- This is an educational prototype, not an audited security product or a substitute for trusted password managers, encrypted vaults or authenticator apps.

## Automated tests

Node.js 24+; no npm packages needed.

```bash
node --test tests/crypto.test.cjs
node --check app.js
node --check sw.js
```

The tests cover AES-GCM roundtrip, wrong-password rejection, header authentication, random salt/IV, RFC 6238 TOTP vector, password generation and Unicode encoding/SHA-256.

## iPhone manual smoke test

- Open on Safari over HTTPS; change Arabic/English and confirm layout direction.
- Add to Home Screen and launch from its icon.
- Generate a test password; use `https://example.com` and `http://example.com/login` in URL inspection.
- Save a test note with a long password, reopen it and export/import the encrypted backup.
- Encrypt a small sample file, decrypt it and compare contents.
- Test OTP with the example Base32 secret, not a real account.
- Convert a sample JPEG and check the downloaded copy.
- Toggle the security checklist, reload and verify that progress persists.
- Try offline after initial successful caching; IP lookup requires connectivity.
- Confirm the QR fallback on Safari and test direct decoding only if BarcodeDetector is supported.

Browser UI tests on physical iPhone are not included in this delivery. IP provider availability is not guaranteed. Do not rely on this example for high-value secrets without independent review.

## Ideas for extending the project

- Vetted offline QR decoder and optional camera scanning.
- Reputable threat intelligence through a private backend.
- Encrypted multi-note vault with safe export and versioned migration.
- Automated mobile-browser tests and a security threat model.
