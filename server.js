import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveApkDownloadUrl, renderDownloadUnavailableHtml } from './lib/download.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number.parseInt(process.env.PORT || '3000', 10) || 3000;
const HOST = '0.0.0.0';

app.disable('x-powered-by');
app.set('trust proxy', 1);

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  );
  next();
});

// Serve Three.js local ES module assets without external CDN dependencies
const threeDir = path.join(__dirname, 'node_modules', 'three');
app.use(
  '/vendor/three/build',
  express.static(path.join(threeDir, 'build'), {
    maxAge: '7d',
  }),
);
app.use(
  '/vendor/three/addons',
  express.static(path.join(threeDir, 'examples', 'jsm'), {
    maxAge: '7d',
  }),
);

// Serve static website files from /public with no-cache on HTML/CSS/JS so updates appear immediately
const publicDir = path.join(__dirname, 'public');
app.use(
  express.static(publicDir, {
    extensions: ['html'],
    etag: false,
    lastModified: false,
    setHeaders: (res, filePath) => {
      if (/\.(html|css|js|mjs)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=300');
      }
    },
  }),
);

// Configurable single APK download endpoint
app.get('/download', (req, res) => {
  const resolution = resolveApkDownloadUrl(process.env.GLOSSY_APK_URL);

  if (!resolution.ok) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(resolution.status);

    if (req.accepts(['html', 'json']) === 'json') {
      return res.json({
        error: resolution.reason,
        title: resolution.title,
        message: resolution.message,
      });
    }

    return res.type('html').send(renderDownloadUnavailableHtml(resolution));
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.redirect(302, resolution.url);
});

// Health endpoint for diagnostics
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'GLOSSY' });
});

// 404 handler
app.use((req, res) => {
  if (req.accepts(['html', 'json']) === 'json') {
    return res.status(404).json({ error: 'not_found', message: 'Resource not found.' });
  }
  return res.status(404).sendFile(path.join(publicDir, 'index.html'));
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Server error:', err instanceof Error ? err.message : err);
  if (res.headersSent) {
    return;
  }
  res.status(500).type('html').send(
    renderDownloadUnavailableHtml({
      title: 'Unexpected Server Error',
      message: 'Something went wrong while processing your request. Please try again shortly.',
      reason: 'server_error',
    }),
  );
});

app.listen(PORT, HOST, () => {
  console.log(`GLOSSY server listening on http://${HOST}:${PORT}`);
});
