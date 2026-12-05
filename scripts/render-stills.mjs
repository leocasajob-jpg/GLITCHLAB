#!/usr/bin/env node
/**
 * Render inspection stills (half size) for any composition from a pre-built bundle.
 *   npx remotion bundle --out-dir build
 *   node scripts/render-stills.mjs PlayStationOrigins 30 160 400 640 840
 * Writes out/stills/<id>-f<frame>.jpg. Uses the bundle so remotion.config.ts (fonts, Chromium) applies.
 */
import {renderStill, selectComposition} from '@remotion/renderer';
import {existsSync, mkdirSync} from 'node:fs';

const [id, ...frames] = process.argv.slice(2);
const serveUrl = process.env.BUNDLE ?? 'build';
const browserExecutable = [
	process.env.REMOTION_BROWSER_EXECUTABLE,
	'/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
].find((p) => p && existsSync(p));
const chromiumOptions = {gl: 'angle'};
mkdirSync('out/stills', {recursive: true});
const composition = await selectComposition({serveUrl, id, browserExecutable, chromiumOptions});
for (const f of frames.map(Number)) {
	const output = `out/stills/${id}-f${String(f).padStart(4, '0')}.jpg`;
	await renderStill({serveUrl, composition, frame: f, output, imageFormat: 'jpeg', scale: 0.5, browserExecutable, chromiumOptions});
	console.log(output);
}
