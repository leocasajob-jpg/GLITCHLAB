/**
 * Writes the official GLITCHLAB logo files as true vector SVG, from the same React components the renders use.
 * Usage: node scripts/brand/export_svg.mjs <outDir>
 * Bundles a tiny entry with esbuild (fonts and media stubbed: the logo artwork is pure geometry, no text).
 */
import {build} from 'esbuild';
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const out = path.resolve(process.argv[2] ?? 'out/kit/svg');
mkdirSync(out, {recursive: true});
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const entry = `
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {FinalMark} from './src/glitchlab/branding/LogoFinal';
import {MonoMark, Lockup, OFFICIAL} from './src/glitchlab/branding/Official';
const svg = (el) => '<?xml version="1.0" encoding="UTF-8"?>\\n' + renderToStaticMarkup(el).replace(' style="display:block"', '');
export const files = {
  'glitchlab-symbol.svg': svg(<FinalMark variant="bold" id="gls" />),
  'glitchlab-symbol-black.svg': svg(<FinalMark variant="bold" id="glsb" bg={OFFICIAL.black} />),
  'glitchlab-symbol-white-mono.svg': svg(<MonoMark id="glm" />),
  'glitchlab-horizontal.svg': svg(<Lockup orientation="horizontal" pad={120} id="glh" />),
  'glitchlab-horizontal-black.svg': svg(<Lockup orientation="horizontal" pad={120} bg={OFFICIAL.black} id="glhb" />),
  'glitchlab-stacked.svg': svg(<Lockup orientation="stacked" pad={110} id="glv" />),
  'glitchlab-stacked-black.svg': svg(<Lockup orientation="stacked" pad={110} bg={OFFICIAL.black} id="glvb" />),
  'glitchlab-horizontal-white-mono.svg': svg(<Lockup orientation="horizontal" pad={120} mono={OFFICIAL.white} id="glhm" />),
};
`;
const stub = {
	name: 'stub',
	setup(b) {
		b.onResolve({filter: /^@remotion\/(google-fonts|media)(\/.*)?$/}, (a) => ({path: a.path, namespace: 'stub'}));
		b.onLoad({filter: /.*/, namespace: 'stub'}, () => ({contents: 'export const loadFont = () => ({fontFamily: "monospace"}); export const Audio = () => null;', loader: 'js'}));
	},
};
const tmp = path.join(root, 'out', '.svg-export.mjs');
await build({stdin: {contents: entry, resolveDir: root, loader: 'tsx'}, bundle: true, platform: 'node', format: 'esm', jsx: 'automatic', outfile: tmp, plugins: [stub], logLevel: 'error', external: ['react', 'react-dom']});
const {files} = await import(pathToFileURL(tmp).href);
for (const [name, content] of Object.entries(files)) writeFileSync(path.join(out, name), content);
console.log(`svg: ${Object.keys(files).length} files -> ${path.relative(process.cwd(), out)}`);
