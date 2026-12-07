// Review stills for "When Players Become the Apocalypse".
// Bundle first: npx remotion bundle --out-dir=build
// Usage: node scripts/apocalypse-stills.mjs <outDir> <spec> [spec...]
// spec: absolute frame ("1200"), scene offset ("U05+40"), or line offset ("U05:L2+10" = 10 frames after line 2 starts).
import {renderStill, selectComposition} from '@remotion/renderer';
import {readFileSync, mkdirSync} from 'node:fs';
import path from 'node:path';

const [out, ...specs] = process.argv.slice(2);
mkdirSync(out, {recursive: true});
const tl = JSON.parse(readFileSync('src/productions/apocalypse/timeline.json', 'utf8'));
const resolve = (s) => {
	if (/^\d+$/.test(s)) return Number(s);
	const m = s.match(/^(\w+)(?::L(-?\d+))?(?:([+-]\d+))?$/);
	const seg = tl.segs.find((x) => x.id === m[1]);
	let f = seg.from;
	if (m[2] !== undefined) {
		const i = Number(m[2]);
		f += seg.lines[i < 0 ? seg.lines.length + i : i].at;
	}
	return f + Number(m[3] ?? 0);
};
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = path.resolve('build');
const inputProps = {audio: false};
const composition = await selectComposition({serveUrl, id: 'WhenPlayersBecomeTheApocalypse', inputProps, browserExecutable, chromiumOptions: {gl: 'angle'}});
for (const s of specs) {
	const frame = resolve(s);
	await renderStill({
		serveUrl,
		composition,
		frame,
		output: `${out}/${s.replace(/[:+]/g, '_')}.jpg`,
		inputProps,
		imageFormat: 'jpeg',
		jpegQuality: 80,
		browserExecutable,
		chromiumOptions: {gl: 'angle'},
		scale: Number(process.env.SCALE ?? 0.5),
	});
	console.log(s, frame);
}
