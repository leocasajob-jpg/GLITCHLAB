// QA stills of the vertical Shorts (one bundle, many frames), tiled into a contact sheet per Short.
// Usage: node scripts/tekken3-shorts/stills.mjs <outdir> <s1|s2|s3|s4|all> [auto|<frame> ...]
// "auto" = the middle of every shot. Stills are rendered at half size (540x960).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const [outDir, which = 'all', ...args] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const tl = JSON.parse(fs.readFileSync('src/productions/tekken3-shorts/timeline.json', 'utf8'));
const ids = which === 'all' ? Object.keys(tl.shorts) : [which];
const fontsDir = path.resolve('src/fonts/google');
const alias = Object.fromEntries(fs.readdirSync(fontsDir).filter((f) => f.endsWith('.ts')).map((f) => [`@remotion/google-fonts/${f.replace(/\.ts$/, '')}$`, path.join(fontsDir, f)]));
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public'), webpackOverride: (c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), ...alias}}})});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
for (const sid of ids) {
	const n = Object.keys(tl.shorts).indexOf(sid) + 1;
	const composition = await selectComposition({serveUrl, id: `T3-Short${n}`, chromiumOptions: {gl: 'angle'}, browserExecutable});
	const sh = tl.shorts[sid];
	const frames = !args.length || args[0] === 'auto' ? sh.beats.flatMap((b) => b.shots.map((s) => s.from + Math.floor(s.dur * 0.6))) : args.map(Number);
	const files = [];
	for (const f of frames) {
		const out = path.join(outDir, `${sid}-f${String(f).padStart(5, '0')}.png`);
		await renderStill({serveUrl, composition, frame: f, output: out, chromiumOptions: {gl: 'angle'}, scale: 0.5, browserExecutable});
		files.push(out);
		process.stdout.write('.');
	}
	const cols = Math.min(6, files.length);
	const inputs = files.flatMap((f) => ['-i', f]);
	const grid = files.map((_, i) => `[${i}:v]`).join('') + `xstack=inputs=${files.length}:layout=` + files.map((_, i) => `${(i % cols) * 540}_${Math.floor(i / cols) * 960}`).join('|') + ':fill=black,scale=iw/2:-1';
	if (files.length > 1) execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', grid, path.join(outDir, `${sid}-sheet.png`)]);
	console.log(`\n${sid}: ${files.length} stills`);
}
