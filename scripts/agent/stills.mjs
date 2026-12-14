// QC stills: bundle once, open one browser, render a list of frames as small JPEGs, then tile them into sheets.
// Usage: node scripts/agent/stills.mjs <CompositionId> <frames.json> <outDir> [scale=0.25]
// frames.json: [{"frame": 1234, "label": "d01.2 rr"}, ...]. Writes <outDir>/sheet-<n>.jpg (5x4 per sheet, labelled).
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [id, framesFile, outDir, scaleArg] = process.argv.slice(2);
const scale = Number(scaleArg ?? 0.25);
const list = JSON.parse(fs.readFileSync(framesFile, 'utf8'));
fs.mkdirSync(outDir, {recursive: true});
// Bundle through the CLI so remotion.config.ts applies (the Node APIs ignore it).
execFileSync('npx', ['remotion', 'bundle', '--out-dir=out/stills-bundle', '--log=error'], {stdio: 'ignore'});
const serveUrl = path.resolve('out/stills-bundle');
const browserExecutable = [process.env.REMOTION_BROWSER_EXECUTABLE, '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell']
	.filter(Boolean).find((p) => fs.existsSync(p)) ?? null;
const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions: {gl: 'angle'}});
const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser, browserExecutable});
const files = [];
for (const [i, s] of list.entries()) {
	const f = path.join(outDir, `s${String(i).padStart(3, '0')}.jpg`);
	await renderStill({serveUrl, composition, frame: s.frame, output: f, scale, imageFormat: 'jpeg', jpegQuality: 80, puppeteerInstance: browser, browserExecutable, logLevel: 'error'});
	files.push({f, label: `${s.frame} ${s.label ?? ''}`});
}
await browser.close({silent: true});
const per = 20;
for (let p = 0; p * per < files.length; p++) {
	const chunk = files.slice(p * per, (p + 1) * per);
	const args = ['-v', 'error', '-y'];
	chunk.forEach((c) => args.push('-i', c.f));
	const lab = chunk.map((c, k) => `[${k}:v]drawtext=text='${c.label.replace(/[':]/g, ' ')}':x=6:y=6:fontsize=18:fontcolor=yellow:box=1:boxcolor=black[v${k}]`).join(';');
	const cols = 5;
	const lay = chunk.map((_, k) => `${(k % cols) ? Array.from({length: k % cols}, () => 'w0').join('+') : '0'}_${Math.floor(k / cols) ? Array.from({length: Math.floor(k / cols)}, () => 'h0').join('+') : '0'}`).join('|');
	const stack = chunk.length > 1 ? `;${chunk.map((_, k) => `[v${k}]`).join('')}xstack=inputs=${chunk.length}:layout=${lay}:fill=black` : '';
	args.push('-filter_complex', lab + stack, '-frames:v', '1', path.join(outDir, `sheet-${p}.jpg`));
	execFileSync('ffmpeg', args);
}
console.log(`${files.length} stills -> ${Math.ceil(files.length / per)} sheets in ${outDir}`);
