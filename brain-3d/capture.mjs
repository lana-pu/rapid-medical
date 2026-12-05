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
    const modeButton = mode => page.getByRole('button', { name: mode, exact: true });
    const canvas = page.locator('#view');
    assert.equal(await modeButton('X-ray').getAttribute('aria-pressed'), 'true');
    const initialViewport = await canvas.boundingBox();
    const rotation = page.getByRole('button', { name: 'Auto-rotate' });
    assert.equal(await rotation.getAttribute('aria-pressed'), 'true');
    await rotation.evaluate(button => button.click());
    const beforeRotation = await page.screenshot({ clip: initialViewport, scale: 'css' });
    await rotation.evaluate(button => button.click());
    await page.waitForTimeout(1100);
    await rotation.evaluate(button => button.click());
    const afterRotation = await page.screenshot({ clip: initialViewport, scale: 'css' });
    assert.ok(!beforeRotation.equals(afterRotation), 'The camera should auto-rotate');
    assert.equal(await rotation.getAttribute('aria-pressed'), 'false');
    let pulse;
    for (const [index, mode] of modes.entries()) {
      const button = modeButton(mode);
      if (profile.hasTouch) await button.tap();
      else await button.click();
      assert.equal(await page.locator('#heading').textContent(), mode);
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('#controls button[aria-pressed="true"]').count(), 1);
      await page.waitForTimeout(1000);
      const viewport = await canvas.boundingBox();
      for (const axis of ['x', 'y', 'width', 'height']) {
        assert.ok(Math.abs(viewport[axis] - initialViewport[axis]) < .5,
          `Switching modes should preserve canvas ${axis}`);
      }
      pulse = await page.screenshot({ path: resolve(output, `${name}-${index + 1}.png`), scale: 'css' });
    }
    await page.waitForTimeout(550);
    const later = await page.screenshot({
      path: resolve(output, `${name}-pulse-later.png`), scale: 'css',
    });
    assert.ok(!pulse.equals(later), `${name} pulse should visibly animate`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), profile.viewport.width);

    if (name === 'desktop') {
      await modeButton(modes[1]).click();
      const bounds = await canvas.boundingBox();
      const center = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
      const clip = { x: center.x - 180, y: center.y - 140, width: 360, height: 280 };
      const originalPose = await page.screenshot({ clip });
      await page.mouse.move(center.x, center.y);
      await page.mouse.down();
      await page.mouse.move(center.x + 100, center.y + 35, { steps: 4 });
      await page.mouse.up();
      const draggedPose = await page.screenshot({ clip });
      assert.ok(!originalPose.equals(draggedPose), 'Dragging should rotate the brain');
      for (const index of [0, 2]) {
        await modeButton(modes[index]).click();
        await page.screenshot({ path: resolve(output, `desktop-turned-${index + 1}.png`) });
      }
      await modeButton(modes[1]).click();
      const restoredMode = await page.screenshot({ clip });
      assert.ok(draggedPose.equals(restoredMode), 'Mode switching should preserve the rotated pose');
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await engine.browser.close();
}
