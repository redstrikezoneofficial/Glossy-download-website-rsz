import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveApkDownloadUrl, renderDownloadUnavailableHtml } from './download.js';

test('returns 503 not_configured when GLOSSY_APK_URL is missing or empty', () => {
  const empty = resolveApkDownloadUrl(undefined);
  assert.equal(empty.ok, false);
  if (!empty.ok) {
    assert.equal(empty.status, 503);
    assert.equal(empty.reason, 'not_configured');
  }

  const whitespace = resolveApkDownloadUrl('   ');
  assert.equal(whitespace.ok, false);
  if (!whitespace.ok) {
    assert.equal(whitespace.status, 503);
    assert.equal(whitespace.reason, 'not_configured');
  }
});

test('rejects unsafe protocols and malformed URLs', () => {
  const jsUrl = resolveApkDownloadUrl('javascript:alert(1)');
  assert.equal(jsUrl.ok, false);
  if (!jsUrl.ok) {
    assert.equal(jsUrl.status, 500);
    assert.equal(jsUrl.reason, 'invalid_url');
  }

  const dataUrl = resolveApkDownloadUrl('data:text/html,<script>alert(1)</script>');
  assert.equal(dataUrl.ok, false);
  if (!dataUrl.ok) {
    assert.equal(dataUrl.reason, 'invalid_url');
  }

  const malformed = resolveApkDownloadUrl('not-a-valid-url');
  assert.equal(malformed.ok, false);
  if (!malformed.ok) {
    assert.equal(malformed.reason, 'invalid_url');
  }
});

test('accepts valid HTTPS and HTTP APK release URLs', () => {
  const validHttps = resolveApkDownloadUrl('  https://cdn.example.org/releases/glossy-v1.0.apk  ');
  assert.equal(validHttps.ok, true);
  if (validHttps.ok) {
    assert.equal(validHttps.url, 'https://cdn.example.org/releases/glossy-v1.0.apk');
  }
});

test('renders escaped HTML without unsafe script injection', () => {
  const html = renderDownloadUnavailableHtml({
    title: 'Unavailable <script>',
    message: 'Missing "GLOSSY_APK_URL"',
    reason: 'not_configured',
  });
  assert.equal(html.includes('<script>'), false);
  assert.equal(html.includes('&lt;script&gt;'), true);
  assert.equal(html.includes('href="/"'), true);
});
