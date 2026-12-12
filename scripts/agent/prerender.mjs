#!/usr/bin/env node
// Render cache builder (see src/glitchlab/render/Prerendered.tsx).
// Renders each job whose output file is missing, silent, through ONE bundle of the project.
// Usage: node scripts/agent/prerender.mjs <jobs.json> [--prune] [--dry]
// jobs.json: {"composition": "T3-Shot", "outDir": "public/tekken3/prerender",
//             "flags": ["--gl=angle", "--concurrency=2", "--crf=10"],
//             "jobs": [{"file": "b01-1-3fa9c2.mp4", "props": {"beat": "b01", "idx": 1}, "frames": 329}]}
// --prune deletes files in outDir that no job references (stale cache entries).
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync} from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const spec = JSON.parse(readFileSync(args[0], 'utf8'));
const prune = args.includes('--prune');
const dry = args.includes('--dry');
mkdirSync(spec.outDir, {recursive: true});
const todo = spec.jobs.filter((j) => !existsSync(path.join(spec.outDir, j.file)));
const frames = todo.reduce((n, j) => n + (j.frames || 0), 0);
console.log(`[prerender] ${spec.jobs.length} jobs, ${spec.jobs.length - todo.length} cached, ${todo.length} to render (${frames} frames)`);
if (prune) {
	const keep = new Set(spec.jobs.map((j) => j.file));
	for (const f of readdirSync(spec.outDir)) {
		if (!keep.has(f)) {
			console.log(`[prerender] prune ${f}`);
			if (!dry) rmSync(path.join(spec.outDir, f));
		}
	}
}
if (dry || todo.length === 0) process.exit(0);
const bundleDir = 'out/prerender-bundle';
execFileSync('npx', ['remotion', 'bundle', `--out-dir=${bundleDir}`, '--log=error'], {stdio: 'inherit'});
for (const [i, j] of todo.entries()) {
	const out = path.join(spec.outDir, j.file);
	const tmp = path.join('out', `prerender-tmp-${j.file}`);
	const t0 = Date.now();
	execFileSync('npx', ['remotion', 'render', bundleDir, spec.composition, tmp, `--props=${JSON.stringify(j.props)}`, '--muted', '--log=error', ...(spec.flags || [])], {stdio: 'inherit'});
	renameSync(tmp, out);
	const s = (Date.now() - t0) / 1000;
	console.log(`[prerender] ${i + 1}/${todo.length} ${j.file} ${j.frames ?? '?'} frames in ${s.toFixed(0)} s (${j.frames ? ((s * 1000) / j.frames).toFixed(0) : '?'} ms/frame)`);
}
