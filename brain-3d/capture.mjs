import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, devices } from 'playwright';

const url = process.env.BRAIN_URL || 'http://localhost:3000/brain-3d/';
const output = resolve(process.env.CAPTURE_DIR || 'visual-captures');
const profiles = {
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { ...devices['Pixel 7'], deviceScaleFactor: 1 },
};
const modes = ['Anatomical surface', 'Vascular network', 'X-ray', 'Vascular pulse'];
const swiftShader = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

async function launch(args) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args,
  });
  const page = await browser.newPage();
  const renderer = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return null;
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    return gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  });
  await page.close();
  return { browser, renderer };
}

await mkdir(output, { recursive: true });
let engine = await launch([]);
if (!engine.renderer || /swiftshader|llvmpipe|software/i.test(engine.renderer)) {
  await engine.browser.close();
  engine = await launch(swiftShader);
}

try {
  assert.ok(engine.renderer, 'Chromium must provide WebGL 2');
  console.log(engine.renderer);
  for (const [name, profile] of Object.entries(profiles)) {
    const page = await engine.browser.newPage({ ...profile, ignoreHTTPSErrors: process.env.BRAIN_TEST_PROXY === '1' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => {
      const status = document.querySelector('#status');
      return status && (status.textContent === '' || /failed|No recognised/.test(status.textContent));
    }, null, { timeout: 90_000 });
    assert.equal(await page.locator('#status').textContent(), '', errors.join('\n'));
    for (const [index, mode] of modes.entries()) {
      await page.getByRole('button', { name: mode, exact: true }).click();
      assert.equal(await page.locator('#heading').textContent(), mode);
      await page.waitForTimeout(1000);
      await page.screenshot({ path: resolve(output, `${name}-${index + 1}.png`), scale: 'css' });
    }
    await page.waitForTimeout(350);
    await page.screenshot({ path: resolve(output, `${name}-pulse-later.png`), scale: 'css' });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), profile.viewport.width);
    assert.deepEqual(errors.filter(error => !error.includes('404')), []);
    await page.close();
  }
} finally {
  await engine.browser.close();
}
