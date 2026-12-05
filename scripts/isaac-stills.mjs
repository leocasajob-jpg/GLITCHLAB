// Render review stills: node src/productions/isaac/tools/stills.mjs <outDir> <frame> [frame...]
// Frames may be "segId+offset" (e.g. c1c+300) or absolute numbers.
import {renderStill, selectComposition} from '@remotion/renderer';
import {readFileSync, mkdirSync} from 'node:fs';
import path from 'node:path';

const [out, ...frames] = process.argv.slice(2);
mkdirSync(out, {recursive: true});
const tl = JSON.parse(readFileSync('src/productions/isaac/timeline.json', 'utf8'));
const resolve = (s) => {
	if (/^\d+$/.test(s)) return Number(s);
	const [id, off] = s.split('+');
	const seg = tl.segs.find((x) => x.id === id);
	return seg.from + Number(off ?? 0);
};
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
// Bundle first with the CLI so remotion.config.ts (self-hosted font aliases) applies: npx remotion bundle --out-dir=build
const serveUrl = path.resolve('build');
const inputProps = {audio: false};
const composition = await selectComposition({serveUrl, id: process.env.COMP ?? 'IsaacDarkestSecrets', inputProps, browserExecutable, chromiumOptions: {gl: 'angle'}});
for (const s of frames) {
	const frame = resolve(s);
	const t0 = Date.now();
	await renderStill({serveUrl, composition, frame, output: `${out}/${s.replace('+', '_')}.jpg`, inputProps, imageFormat: 'jpeg', jpegQuality: 80, browserExecutable, chromiumOptions: {gl: 'angle'}, scale: 0.5});
	console.log(s, frame, Date.now() - t0, 'ms');
}
