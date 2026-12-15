import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const html = `<!doctype html><meta charset="utf-8">
<form><input id="target"><div id="inline"></div></form>
<div id="editor" contenteditable="true"><b>보존</b></div><div id="editable-keys"></div>
<button id="open">새창</button>
<script type="module">
  import { OldHangulInput } from '/library.js';
  const input = document.querySelector('#target');
  const options = { target: input, onInsert: () => window.insertions++, onCopy: (text) => { window.copied = text; } };
  window.insertions = 0;
  window.submissions = 0;
  document.querySelector('form').onsubmit = (event) => { event.preventDefault(); window.submissions++; };
  window.inline = new OldHangulInput({ ...options, mode: 'inline', container: '#inline' });
  window.editable = new OldHangulInput({ mode: 'inline', target: '#editor', container: '#editable-keys' });
  window.modal = new OldHangulInput({ mode: 'modal' });
  window.externalModal = new OldHangulInput({ ...options, mode: 'modal' });
  window.popup = new OldHangulInput({ ...options, mode: 'popup' });
  document.querySelector('#open').onclick = () => window.popup.open();
</script>`;
const bundle = await readFile(new URL('../dist/index.esm.js', import.meta.url));
const server = createServer((req, res) => {
  const bundleRequest = req.url === '/library.js';
  res.setHeader('Content-Type', bundleRequest ? 'application/javascript' : 'text/html; charset=utf-8');
  res.end(bundleRequest ? bundle : html);
});
await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject));
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH,
    args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const url = `http://127.0.0.1:${server.address().port}`;
  const key = (scope, index, name) =>
    scope.locator('.old-hangul-section').nth(index).getByRole('button', { name, exact: true });
  const typeSyllable = async (scope, keys) => {
    for (let i = 0; i < keys.length; i++) await key(scope, i, keys[i]).click();
  };
  await page.goto(url);
  const input = page.locator('#target');
  const inline = page.locator('#inline');
  await input.fill('앞뒤');
  await input.evaluate(el => el.setSelectionRange(1, 1));

  // Keyboard activation on the first key, then mouse for medial/final; the form must not submit.
  await key(inline, 0, 'ㅎ').press('Enter');
  await key(inline, 1, 'ㆍ').click();
  await key(inline, 2, 'ㄴ').click();
  await typeSyllable(inline, ['ㄱ', 'ㅏ', 'ㄱ']);
  assert.equal(await input.inputValue(), '앞ᄒᆞᆫ각뒤');
  assert.equal(await page.evaluate(() => window.insertions), 6);
  assert.equal(await page.evaluate(() => window.submissions), 0);

  // Moving the caret invalidates a previous composition instead of deleting adjacent text.
  await key(inline, 0, 'ㄴ').click();
  await input.evaluate(el => el.setSelectionRange(0, 0));
  await key(inline, 1, 'ㅏ').click();
  assert.equal(await input.inputValue(), 'ㅏ앞ᄒᆞᆫ각ㄴ뒤');
  await key(inline, 0, 'ㅎ').click();
  await key(inline, 3, 'ᄒᆞᆫ').click();
  await key(inline, 1, 'ㅏ').click();
  assert.equal(await input.inputValue(), 'ㅏㅎᄒᆞᆫㅏ앞ᄒᆞᆫ각ㄴ뒤');

  // Opening/closing a targetless modal creates a fresh composition.
  await page.evaluate(() => window.modal.open());
  const modal = page.getByRole('dialog', { name: '옛한글 입력기' });
  await typeSyllable(modal, ['ㅎ', 'ㆍ', 'ㄴ']);
  assert.equal(await modal.locator('input').inputValue(), 'ᄒᆞᆫ');
  await page.keyboard.press('Escape');
  assert.equal(await modal.count(), 0);
  await page.evaluate(() => window.modal.open());
  await typeSyllable(modal, ['ㅎ', 'ㅏ', 'ㄴ']);
  assert.equal(await modal.locator('input').inputValue(), '한');
  await page.keyboard.press('Escape');

  // Rich-text insertion stays in the intended editor and keeps unrelated markup.
  await input.focus();
  await typeSyllable(page.locator('#editable-keys'), ['ㅎ', 'ㆍ', 'ㄴ']);
  assert.equal(await page.locator('#editor').textContent(), '보존ᄒᆞᆫ');
  assert.equal(await page.locator('#editor b').textContent(), '보존');

  await input.fill('');
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.locator('#open').click()]);
  await popup.waitForLoadState();
  await typeSyllable(popup, ['ㅎ', 'ㆍ', 'ㄴ']);
  await typeSyllable(popup, ['ㄱ', 'ㅏ']);
  assert.equal(await input.inputValue(), 'ᄒᆞᆫ가');
  await Promise.all([popup.waitForEvent('close'), page.evaluate(() => window.popup.close())]);
  assert.ok(popup.isClosed());

  await input.fill('앞가뒤');
  await input.evaluate(el => el.setSelectionRange(1, 2));
  await page.evaluate(() => window.externalModal.open());
  await typeSyllable(modal, ['ㅎ', 'ㆍ', 'ㄴ']);
  assert.equal(await input.inputValue(), '앞ᄒᆞᆫ뒤');
  assert.equal(await modal.locator('input').inputValue(), '앞ᄒᆞᆫ뒤');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async (text) => { window.clipboardText = text; }
    } });
  });
  await modal.getByRole('button', { name: '복사', exact: true }).click();
  assert.equal(await page.evaluate(() => window.clipboardText), '앞ᄒᆞᆫ뒤');
  assert.equal(await page.evaluate(() => window.copied), '앞ᄒᆞᆫ뒤');
  await page.keyboard.press('Escape');

  const mobile = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await mobile.goto(url);
  await key(mobile.locator('#inline'), 0, 'ㅎ').tap();
  await key(mobile.locator('#inline'), 1, 'ㆍ').tap();
  await key(mobile.locator('#inline'), 2, 'ㄴ').tap();
  assert.equal(await mobile.locator('#target').inputValue(), 'ᄒᆞᆫ');
  assert.deepEqual(errors, []);
  console.log('Chromium: inline, modal, popup, contenteditable, keyboard, and touch passed.');
} finally {
  await browser?.close();
  server.close();
}
