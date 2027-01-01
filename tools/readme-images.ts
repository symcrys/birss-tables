// Produce the pictures of the README: the screenshot of the app (docs/screenshot.png) and small pictures of its
// functions (docs/readme/). Every picture is a view of the built app through its address, optionally another view of the
// tensor (not in the address) and a crop.
//
//   npm run readme-images
//
// Needs Playwright with Chromium; with CHROMIUM_PATH=<path> another Chromium.

import { mkdirSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { server } from '@symcrys/app-kit/tools/server.js';

import type { View } from '../src/state.ts';

/** hash: what the app shows; view: button above the tensor; window: its width; crop: selector, at most this height. */
type Figure = { file: string, hash: string, view?: View, window?: number, crop?: string, height?: number };

const IMAGES: Figure[] = [
  { file: 'docs/screenshot.png', hash: '#tensors/3m/effect/piezo', view: 'dots' },
  // crystal classes and magnetic groups
  { file: 'docs/readme/class.png', hash: '#classes/-42m/3.0', crop: '.sheet', height: 600 },
  { file: 'docs/readme/magnetic.png', hash: '#magnetic/-3%27m%27/2.3', crop: '.sheet', height: 600 },
  // one tensor in three views
  { file: 'docs/readme/matrix.png', hash: '#tensors/3m/effect/el', view: 'matrix', window: 640, crop: '#result' },
  { file: 'docs/readme/dots.png', hash: '#tensors/3m/effect/el', view: 'dots', window: 640, crop: '#result' },
  { file: 'docs/readme/equation.png', hash: '#tensors/3m/effect/el', view: 'eq', window: 640, crop: '#result' },
  // groups that allow a tensor, help
  { file: 'docs/readme/groups.png', hash: '#tensors/-3%27m%27/effect/me', crop: '.sheet > .card:last-child', height: 600 },
  { file: 'docs/readme/help.png', hash: '#help' },
];

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WIDTH = 1440, HEIGHT = 860;

const srv = await server(join(ROOT, 'dist'));
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
try {
  for (const f of IMAGES) {
    const page = await browser.newPage({ colorScheme: 'light', viewport: { width: f.window ?? WIDTH, height: HEIGHT }, deviceScaleFactor: 1.5, serviceWorkers: 'block', reducedMotion: 'reduce' });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${(srv.address() as AddressInfo).port}/index.html?lang=en${f.hash}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    if (f.view) await page.click(`[data-view="${f.view}"]`);
    await page.mouse.move(0, 0);
    await page.waitForTimeout(400);
    const path = join(ROOT, f.file);
    mkdirSync(dirname(path), { recursive: true });
    const box = f.crop ? await page.locator(f.crop).first().boundingBox() : { x: 0, y: 0, width: WIDTH, height: HEIGHT };
    if (!box) errors.push(`${f.crop} not visible`);
    else {
      const clip = { x: box.x, y: box.y, width: box.width, height: Math.min(box.height, f.height ?? box.height) };
      await page.screenshot({ path, clip, fullPage: true, animations: 'disabled' });
    }
    await page.close();
    if (errors.length) throw new Error(`${f.file}: ${errors.join('; ')}`);
    console.log(f.file);
  }
} finally {
  await browser.close();
  srv.close();
}
