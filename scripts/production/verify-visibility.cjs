/* Proves with pixels that something is hidden (or visible) when the narration says so.
 *   NODE_PATH=$(npm root -g) node scripts/production/verify-visibility.cjs src/productions/<slug>/scene/checks.ts
 * The module exports `checks`: [{name, from, to, step?, expect: 'hidden' | 'visible', draw: (canvas, frame) => void}].
 * `draw` paints a 1920x1080 mask with the film's own scene code: the subject #ff00ff, everything else #000
 * (makePainter(..., true) and ident() in src/glitchlab/explainer do this). Exit 1 if any frame disagrees. */
const {chromium} = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const root = path.resolve(__dirname, '../..');
(async () => {
	if (!process.argv[2]) throw new Error('usage: verify-visibility.cjs <checks.ts>');
	const js = path.join(os.tmpdir(), `visibility-${process.pid}.js`);
	cp.execFileSync(path.join(root, 'node_modules/.bin/esbuild'), [path.resolve(process.argv[2]), '--bundle', '--format=iife', '--global-name=M', '--jsx=automatic', `--outfile=${js}`, '--log-level=error']);
	const browser = await chromium.launch();
	try {
		const page = await browser.newPage();
		await page.setContent('<canvas id="c" width="1920" height="1080"></canvas>');
		await page.addScriptTag({content: fs.readFileSync(js, 'utf8')});
		const results = await page.evaluate(() => {
			const c = document.getElementById('c'), g = c.getContext('2d', {willReadFrequently: true});
			return M.checks.map((k) => {
				const bad = [];
				let tested = 0;
				for (let f = k.from; f <= k.to; f += k.step ?? 1) {
					g.setTransform(1, 0, 0, 1, 0, 0);
					g.clearRect(0, 0, 1920, 1080);
					k.draw(c, f);
					const d = g.getImageData(0, 0, 1920, 1080).data;
					let n = 0;
					for (let i = 0; i < d.length; i += 4) if (d[i] > 40 && d[i + 2] > 40 && d[i + 1] < 40) n++;
					tested++;
					if (n > 0 !== (k.expect === 'visible')) bad.push(`${f} (${n} px)`);
				}
				return {name: k.name, expect: k.expect, tested, bad};
			});
		});
		if (!results.length) throw new Error('no checks exported');
		for (const r of results) console.log(`${r.bad.length ? 'FAIL' : 'ok  '} ${r.name}: ${r.expect} in ${r.tested - r.bad.length}/${r.tested} frames${r.bad.length ? `, wrong at ${r.bad.slice(0, 8).join(', ')}` : ''}`);
		process.exitCode = results.some((r) => r.bad.length) ? 1 : 0;
	} finally {
		await browser.close();
		fs.unlinkSync(js);
	}
})().catch((e) => {
	console.error(e.message);
	process.exit(1);
});
