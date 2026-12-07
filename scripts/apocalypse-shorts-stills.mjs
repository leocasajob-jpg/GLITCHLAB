// Review stills for the Apocalypse Shorts. Bundle first: npx remotion bundle --out-dir=build
// Usage: node scripts/apocalypse-shorts-stills.mjs <outDir> <S1..S5> [spec...]
// spec: absolute frame ("300") or sentence offset ("s3+40"). No spec: one still per shot, 60% into it.
import {renderStill, selectComposition} from '@remotion/renderer';
import {readFileSync, mkdirSync} from 'node:fs';
import path from 'node:path';

const [out, id, ...specs] = process.argv.slice(2);
mkdirSync(out, {recursive: true});
const tl = JSON.parse(readFileSync('src/productions/apocalypse/shorts/timeline.json', 'utf8')).shorts.find((s) => s.id === id);
const shots = JSON.parse(readFileSync('src/productions/apocalypse/shorts/shots.json', 'utf8'))[id].shots;
const st = shots.map((s, i) => (i === 0 ? 0 : tl.sentences[s.s].at + (s.off ?? 0)));
const frames = specs.length
	? specs.map((s) => {
			if (/^\d+$/.test(s)) return [s, Number(s)];
			const m = s.match(/^s(\d+)([+-]\d+)?$/);
			return [s, tl.sentences[Number(m[1])].at + Number(m[2] ?? 0)];
		})
	: st.map((f, i) => [`shot${String(i).padStart(2, '0')}`, Math.round(f + ((st[i + 1] ?? tl.total) - f) * 0.6)]);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = path.resolve('build');
const inputProps = {id, audio: false};
const composition = await selectComposition({serveUrl, id: `ApocalypseShort-${tl.id}-${tl.slug}`, inputProps, browserExecutable, chromiumOptions: {gl: 'angle'}});
for (const [name, frame] of frames) {
	await renderStill({serveUrl, composition, frame, output: `${out}/${id}_${name}.jpg`, inputProps, imageFormat: 'jpeg', jpegQuality: 80, browserExecutable, chromiumOptions: {gl: 'angle'}, scale: Number(process.env.SCALE ?? 0.4)});
	console.log(name, frame);
}
