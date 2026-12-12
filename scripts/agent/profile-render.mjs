#!/usr/bin/env node
// Render-cost profiler. Bundles once with the project config (remotion.config.ts), then renders short
// frame windows through the CLI and prints ms per frame, so you can see which scenes dominate render time.
// Usage: node scripts/agent/profile-render.mjs <CompositionId> <windows.json> [extra remotion flags...]
// windows.json: [{"label": "3d arcade", "from": 1200, "to": 1259}, ...]
// Example: node scripts/agent/profile-render.mjs Tekken3PS1 win.json --scale=0.6667 --concurrency=4
import {execFileSync} from 'node:child_process';
import {readFileSync, mkdirSync} from 'node:fs';

const [id, winFile, ...flags] = process.argv.slice(2);
const windows = JSON.parse(readFileSync(winFile, 'utf8'));
mkdirSync('out/profile', {recursive: true});
execFileSync('npx', ['remotion', 'bundle', '--out-dir=out/profile/bundle', '--log=error'], {stdio: 'ignore'});
let total = 0;
for (const w of windows) {
	const t0 = Date.now();
	execFileSync('npx', ['remotion', 'render', 'out/profile/bundle', id, 'out/profile/w.mp4', `--frames=${w.from}-${w.to}`, '--muted', '--log=error', ...flags], {stdio: 'ignore'});
	const n = w.to - w.from + 1;
	const ms = (Date.now() - t0) / n;
	total += ms;
	console.log(`${w.label.padEnd(28)} ${ms.toFixed(0).padStart(5)} ms/frame (${n} frames, includes ~CLI startup)`);
}
console.log(`mean ${(total / windows.length).toFixed(0)} ms/frame`);
