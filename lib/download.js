const PLACEHOLDER_VALUES = new Set([
  'MY_APK_URL',
  'YOUR_APK_URL',
  'YOUR_APK_URL_HERE',
  'https://example.com/glossy.apk',
]);

/**
 * Validates and resolves the configured GLOSSY_APK_URL environment variable.
 * Never invents a fallback APK URL.
 *
 * @param {string | undefined | null} rawValue
 * @returns {{ ok: true, url: string } | { ok: false, status: number, reason: 'not_configured' | 'invalid_url', title: string, message: string }}
 */
export function resolveApkDownloadUrl(rawValue) {
  const trimmed = typeof rawValue === 'string' ? rawValue.trim() : '';

  if (!trimmed || PLACEHOLDER_VALUES.has(trimmed)) {
    return {
      ok: false,
      status: 503,
      reason: 'not_configured',
      title: 'Download Link Not Configured Yet',
      message:
        'The GLOSSY APK download link is currently unavailable because GLOSSY_APK_URL has not been set on the server.',
    };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      status: 500,
      reason: 'invalid_url',
      title: 'Download Configuration Invalid',
      message:
        'The server APK download address is not a valid web URL. Please contact the site administrator.',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      ok: false,
      status: 500,
      reason: 'invalid_url',
      title: 'Download Protocol Unsupported',
      message:
        'The configured APK download URL must use http:// or https://.',
    };
  }

  if (!parsed.hostname) {
    return {
      ok: false,
      status: 500,
      reason: 'invalid_url',
      title: 'Download Configuration Invalid',
      message: 'The configured APK download URL is missing a valid host.',
    };
  }

  return {
    ok: true,
    url: parsed.toString(),
  };
}

/**
 * Renders a branded, safe HTML error page when /download cannot redirect.
 * Contains no untrusted user-controlled interpolation.
 *
 * @param {{ title: string, message: string, reason: string }} errorInfo
 * @returns {string}
 */
export function renderDownloadUnavailableHtml(errorInfo) {
  const safeTitle = escapeHtml(errorInfo.title);
  const safeMessage = escapeHtml(errorInfo.message);
  const hint =
    errorInfo.reason === 'not_configured'
      ? 'Set the <code>GLOSSY_APK_URL</code> environment variable to your direct APK release link and restart the server.'
      : 'Verify that <code>GLOSSY_APK_URL</code> is a valid <code>https://</code> APK URL and restart the server.';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GLOSSY — ${safeTitle}</title>
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background:
        radial-gradient(60% 50% at 50% 15%, rgba(255, 23, 61, 0.18), transparent 70%),
        radial-gradient(50% 50% at 80% 85%, rgba(53, 16, 68, 0.35), transparent 70%),
        #050407;
      color: #f4eff2;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      line-height: 1.6;
    }
    .card {
      width: 100%;
      max-width: 520px;
      padding: 36px 32px;
      border-radius: 20px;
      background: rgba(24, 10, 16, 0.78);
      border: 1px solid rgba(255, 23, 61, 0.28);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
      text-align: center;
    }
    .logo {
      width: 64px;
      height: 64px;
      border-radius: 16px;
      object-fit: cover;
      margin-bottom: 18px;
      border: 1px solid rgba(255, 255, 255, 0.12);
    }
    h1 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 12px;
      letter-spacing: -0.02em;
    }
    p {
      color: #b8aab2;
      font-size: 0.96rem;
      margin-bottom: 14px;
    }
    .hint {
      padding: 12px 14px;
      border-radius: 12px;
      background: rgba(5, 4, 7, 0.65);
      border: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 0.86rem;
      color: #d6cbd1;
      margin-bottom: 24px;
    }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: #ff6b81;
    }
    .back-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 24px;
      border-radius: 12px;
      background: #ff173d;
      color: #ffffff;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.95rem;
      transition: transform 180ms ease, background 180ms ease;
    }
    .back-btn:hover {
      background: #e01234;
      transform: translateY(-1px);
    }
  </style>
</head>
<body>
  <main class="card">
    <img class="logo" src="/assets/glossy-logo.png" alt="GLOSSY logo" />
    <h1>${safeTitle}</h1>
    <p>${safeMessage}</p>
    <p class="hint">${hint}</p>
    <a class="back-btn" href="/">Back to GLOSSY</a>
  </main>
</body>
</html>`;
}

/**
 * @param {string} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
