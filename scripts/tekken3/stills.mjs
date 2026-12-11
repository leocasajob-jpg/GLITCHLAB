// Render QA stills of the documentary (one bundle, many frames) and tile them into contact sheets.
// Usage: node scripts/tekken3/stills.mjs <outdir> <frame> [<frame> ...]   (or "auto" for every non-gameplay shot midpoint)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const [outDir, ...args] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const tl = JSON.parse(fs.readFileSync('src/productions/tekken3-ps1/timeline.json', 'utf8'));
let frames = args.map(Number);
if (args[0] === '3d') {
	frames = tl.beats.flatMap((b) => b.shots.filter((s) => ['s3d', 'hw'].includes(s.k) && s.v !== 'specs').flatMap((s) => [0.08, 0.5, 0.92].map((p) => s.from + Math.floor(s.dur * p))));
} else if (args[0] === 'auto') {
	frames = tl.beats.flatMap((b) => b.shots.filter((s) => !['g', 'vs'].includes(s.k) || args[1] === 'all').map((s) => s.from + Math.floor(s.dur * 0.6)));
}
// same font aliases as remotion.config.ts (self-hosted Google Fonts)
const fontsDir = path.resolve('src/fonts/google');
const alias = Object.fromEntries(fs.readdirSync(fontsDir).filter((f) => f.endsWith('.ts')).map((f) => [`@remotion/google-fonts/${f.replace(/\.ts$/, '')}$`, path.join(fontsDir, f)]));
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public'), webpackOverride: (c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), ...alias}}})});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id: 'Tekken3PS1', chromiumOptions: {gl: 'angle'}, browserExecutable});
for (const f of frames) {
	const out = path.join(outDir, `f${String(f).padStart(5, '0')}.png`);
	await renderStill({serveUrl, composition, frame: f, output: out, chromiumOptions: {gl: 'angle'}, scale: 0.5, browserExecutable});
	process.stdout.write('.');
}
console.log(`\n${frames.length} stills -> ${outDir}`);
