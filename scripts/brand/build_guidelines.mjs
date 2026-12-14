/**
 * Builds GLITCHLAB_BRAND_KIT/07_GUIDELINES/GLITCHLAB_Brand_Guidelines.pdf (16:9 pages) from the kit files.
 * The text mirrors BRAND_GUIDELINES.md in the same folder. Needs the kit renders (run build_kit.sh).
 * Usage: node scripts/brand/build_guidelines.mjs
 */
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';

// Playwright is pre-installed globally in cloud sessions (not a project dependency): load it via require.
const {chromium} = createRequire(import.meta.url)('playwright');

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const K = path.join(root, 'GLITCHLAB_BRAND_KIT');
const tmp = path.join(root, 'out', 'guidelines');
mkdirSync(tmp, {recursive: true});
const f = (p) => 'file://' + path.join(K, p);
const font = (fam, w) => 'file://' + path.join(root, 'public', 'fonts', 'google', fam, `normal-${w}-latin.woff2`);

// sting key frames as one strip
const strip = path.join(tmp, 'sting-strip.png');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(K, '06_ANIMATION', 'glitchlab-logo-sting-1080p.mp4'), '-vf', "select='eq(n,4)+eq(n,12)+eq(n,22)+eq(n,32)+eq(n,42)+eq(n,59)',scale=480:-1,tile=6x1", '-frames:v', '1', '-vsync', 'vfr', strip]);

const C = {black: '#060608', magenta: '#FF2E7E', cyan: '#00E0FF', white: '#F4F4F2', grey: '#8A8A93'};
const swatch = (name, hex, rgb, use, dark) => `
  <div class="sw"><div class="chip" style="background:${hex};${dark ? 'border:1px solid #2a2a33' : ''}"></div>
  <div class="swn">${name}</div><div class="mono">${hex}</div><div class="mono dim">RGB ${rgb}</div><div class="dim small">${use}</div></div>`;
const page = (n, title, body, kicker = '') => `
<section class="page">
  <header><span class="mono dim">GLITCHLAB · BRAND GUIDELINES v1.0</span><span class="mono dim">${String(n).padStart(2, '0')}</span></header>
  ${kicker ? `<div class="kicker mono">${kicker}</div>` : ''}<h1>${title}</h1>
  ${body}
</section>`;
const dont = (label, style, bg = C.black) => `<div class="dn"><div class="dnb" style="background:${bg}"><img src="${f('02_LOGO_SYMBOL/glitchlab-symbol-transparent-2048.png')}" style="${style}"></div><div class="small"><span class="x">✕</span> ${label}</div></div>`;

const pages = [
	`<section class="page cover">
    <img src="${f('03_LOGO_LOCKUPS/glitchlab-stacked-transparent.png')}" class="coverlogo">
    <div class="tag mono">GAMING. <span style="color:${C.cyan}">DECODED.</span></div>
    <div class="mono dim covermeta">BRAND GUIDELINES v1.0 · APPROVATO IL 13 DICEMBRE 2026</div>
  </section>`,
	page(2, 'Il simbolo', `
    <div class="cols"><div class="col" style="flex:0 0 520px"><img src="${f('02_LOGO_SYMBOL/glitchlab-symbol-black-2048.png')}" style="width:520px;border-radius:8px"></div>
    <div class="col"><table>
      <tr><td class="k">Fiaschetta</td><td>il laboratorio: sperimentare, analizzare, smontare i giochi</td></tr>
      <tr><td class="k" style="color:${C.magenta}">Liquido a pixel</td><td>la materia digitale dei videogiochi</td></tr>
      <tr><td class="k" style="color:${C.cyan}">Monogramma GL</td><td>l'identità, immersa nel contenuto</td></tr>
      <tr><td class="k">Split + taglio</td><td>il glitch, controllato: il segnale decodificato. Magenta a sinistra, ciano a destra</td></tr>
      <tr><td class="k">Bolle quadrate</td><td>l'esperimento in corso</td></tr></table>
      <p class="note">L'angolo della <b>G</b> è tagliato a <b>27,4°</b>, la stessa inclinazione della parete: lettere e vetro sono un unico disegno.<br>Il simbolo non si ridisegna, non si ricolora, non si riproporziona.</p></div></div>`),
	page(3, 'Versioni del logo', `
    <div class="grid2">
      <div class="card"><img src="${f('03_LOGO_LOCKUPS/glitchlab-horizontal-black.png')}" style="width:100%"><div class="small"><b>Orizzontale</b> · banner, intro, overlay, documenti. Base della scritta = base del monogramma.</div></div>
      <div class="card"><img src="${f('03_LOGO_LOCKUPS/glitchlab-stacked-black.png')}" style="height:300px;display:block;margin:0 auto"><div class="small"><b>Impilata</b> · formati quadrati e verticali, end screen, fine dello sting.</div></div>
      <div class="card row"><img src="${f('02_LOGO_SYMBOL/glitchlab-symbol-black-2048.png')}" style="height:200px"><div class="small"><b>Simbolo</b> · profilo, avatar, icona, angolo delle thumbnail.</div></div>
      <div class="card row" style="background:#2b2b33"><img src="${f('04_WATERMARK/glitchlab-watermark-white-512.png')}" style="height:200px"><div class="small"><b>Mono bianco</b> · watermark nei video, sopra immagini, un colore.</div></div>
    </div>`),
	page(4, 'Colori', `
    <div class="sws">${swatch('Void Black', C.black, '6, 6, 8', 'sfondo, sempre dominante', true)}${swatch('Signal Magenta', C.magenta, '255, 46, 126', 'liquido, "LAB", eco sinistra')}${swatch('Decode Cyan', C.cyan, '0, 224, 255', 'monogramma, "DECODED.", eco destra')}${swatch('Glass White', C.white, '244, 244, 242', 'vetro, "GLITCH", testi')}${swatch('Static Grey', C.grey, '138, 138, 147', 'solo testi secondari')}</div>
    <div class="bar"><div style="flex:70;background:${C.black};border:1px solid #2a2a33"></div><div style="flex:15;background:${C.white}"></div><div style="flex:10;background:${C.magenta}"></div><div style="flex:5;background:${C.cyan}"></div></div>
    <div class="mono dim small">PROPORZIONI · NERO 70 · BIANCO 15 · MAGENTA 10 · CIANO 5</div>`),
	page(5, 'Tipografia', `
    <div class="type"><div class="tl mono dim">LOGO · GL BLOCK BOLD (lettering su misura)</div><img src="${f('03_LOGO_LOCKUPS/glitchlab-horizontal-transparent.png')}" style="height:150px;margin-left:-40px"><div class="small dim">Solo per il logo. Non è un font: è geometria vettoriale. Asta 26% dell'altezza, C · G · A tagliate a 27,4°.</div></div>
    <div class="type"><div class="tl mono dim">TAGLINE · ETICHETTE · DATI — JETBRAINS MONO 700 / 400</div><div class="mono" style="font-size:54px;font-weight:700;letter-spacing:.3em">GAMING. <span style="color:${C.cyan}">DECODED.</span></div><div class="mono dim" style="font-size:22px;letter-spacing:.2em">STORIES · TRIVIA · RETRO GAMING · ANALYSIS</div></div>
    <div class="type"><div class="tl mono dim">TITOLI E TESTI IN VIDEO — SPACE GROTESK 700 / 500</div><div class="sg" style="font-size:58px;font-weight:700">La storia segreta del codice perduto</div><div class="sg" style="font-size:26px;font-weight:500;color:${C.grey}">Sottotitoli e testi di supporto in maiuscolo/minuscolo.</div></div>
    <div class="small dim">JetBrains Mono e Space Grotesk: SIL Open Font License 1.1, gratuiti.</div>`),
	page(6, 'Spazio di rispetto e dimensioni minime', `
    <div class="cols"><div class="col" style="flex:0 0 760px"><div class="clear"><img src="${f('03_LOGO_LOCKUPS/glitchlab-horizontal-black.png')}" style="width:740px;display:block"></div>
      <p class="note"><b>X</b> = altezza del monogramma GL (= altezza della scritta).<br>Spazio libero minimo: <b>½ X</b> su ogni lato. I file del kit includono già circa 0,8 X.</p></div>
    <div class="col"><table>
      <tr><td class="k">Simbolo</td><td>32 px · sotto i 48 px si riconoscono sagoma e colori, non le lettere</td></tr>
      <tr><td class="k">Orizzontale</td><td>200 px di larghezza</td></tr>
      <tr><td class="k">Impilata</td><td>140 px di larghezza</td></tr>
      <tr><td class="k">Watermark</td><td>file 512 × 512, YouTube lo mostra a circa 150 px</td></tr></table>
      <div class="sizes">${[98, 64, 48, 32].map((s) => `<div><img src="${f('01_PROFILE/glitchlab-profile-1024.png')}" style="width:${s}px;height:${s}px;border-radius:50%"><div class="mono dim small">${s}px</div></div>`).join('')}</div></div></div>`),
	page(7, 'Regole d’uso', `
    <div class="dos"><div class="do"><div class="dnb"><img src="${f('02_LOGO_SYMBOL/glitchlab-symbol-transparent-2048.png')}"></div><div class="small"><span class="ok">✓</span> Su nero o fondi scuri uniformi</div></div>
    <div class="do"><div class="dnb vid"><img src="${f('04_WATERMARK/glitchlab-watermark-white-512.png')}" class="wm"></div><div class="small"><span class="ok">✓</span> Watermark mono, 70–85%, in basso a destra</div></div></div>
    <div class="donts">
      ${dont('Non deformare', 'transform:scaleX(1.45)')}
      ${dont('Non ruotare', 'transform:rotate(-14deg)')}
      ${dont('Non ricolorare', 'filter:hue-rotate(110deg)')}
      ${dont('Non aggiungere effetti', `filter:drop-shadow(0 0 18px ${C.cyan}) drop-shadow(0 0 30px #ff0)`)}
      ${dont('Non usare a colori su fondi chiari', '', '#ECECEC')}
      ${dont('Non usare su immagini affollate', '', 'linear-gradient(120deg,#ff0,#f60,#0c6,#06f)')}
    </div>
    <p class="note small">Inoltre: non togliere split o taglio dalla versione a colori, non riscrivere GLITCHLAB con un font, non separare GL dalla fiaschetta, non animare il logo con effetti diversi dallo sting ufficiale.</p>`),
	page(8, 'Banner YouTube', `
    <div class="cols" style="gap:40px"><div class="col" style="flex:0 0 880px"><img src="${f('05_BANNER/glitchlab-banner-2560x1440.jpg')}" style="width:880px;border-radius:6px;display:block"></div>
    <div class="col small"><img src="${f('05_BANNER/glitchlab-banner-safe-zones.png')}" style="width:100%;border-radius:6px;display:block;margin-bottom:14px"><p>2560 × 1440 px. Logo, tagline e argomenti nella <b>zona sicura 1546 × 423</b>, visibile su ogni dispositivo.</p><p>Testi in inglese, come il canale. Fiaschetta fantasma, righelli e onda a pixel sono decorazione senza testo: si vedono su desktop e TV.</p><p class="dim">Estetica: cinematografica (letterbox, grana, luce morbida), retro-tech (righelli, onda a pixel), editoriale (gerarchia tipografica pulita). Niente stile eSport.</p><p class="dim">Il PNG pesa circa 5 MB (limite YouTube 6 MB); il JPG è l'alternativa leggera.</p></div></div>`),
	page(9, 'Motion e suono', `
    <img src="file://${strip}" style="width:100%;border-radius:6px">
    <div class="mono dim small" style="display:flex;justify-content:space-between;margin-top:6px"><span>F4 VETRO + GLITCH</span><span>F12 VETRO</span><span>F22 LIQUIDO DIGITALE</span><span>F32 PIXEL GL</span><span>F42 COLPO + SCRITTA</span><span>F59 LOGO UFFICIALE</span></div>
    <div class="cols" style="margin-top:28px"><div class="col"><table>
      <tr><td class="k">Sting</td><td>2,0 s · 30 fps · MP4 1080p e ProRes 4444 con canale alfa</td></tr>
      <tr><td class="k">Logo sonoro</td><td>il "ping" a due note <b>Mi5 → Si5</b>, in ogni momento di brand</td></tr>
      <tr><td class="k">Sync</td><td>raffiche glitch F3/F5/F7 · bolle F14–F32 · tick pixel F26–F40 · colpo e ping F40</td></tr>
      <tr><td class="k">Volume</td><td>circa −14 LUFS, picco −5 dBFS · suono sintetizzato da zero, senza campioni</td></tr></table></div>
    <div class="col small dim"><p>Il glitch in movimento: raffiche brevi (massimo 6 fotogrammi) solo nelle transizioni. Lo sdoppiamento è sempre magenta a sinistra e ciano a destra.</p></div></div>`),
	page(10, 'Tono e file del kit', `
    <div class="cols"><div class="col"><div class="tag mono" style="font-size:44px;margin:0 0 20px">GAMING. <span style="color:${C.cyan}">DECODED.</span></div>
      <p>Sempre in maiuscolo, JetBrains Mono Bold, "DECODED." in ciano. Non si traduce.</p>
      <p><b>Tono:</b> editoriale, curioso, preciso, cinematografico. Un laboratorio che analizza e racconta, non una squadra eSport: niente fiamme, lame, scudi, scritte inclinate aggressive o neon multicolore.</p></div>
    <div class="col"><pre class="mono tree">GLITCHLAB_BRAND_KIT/
  01_PROFILE/       profilo 1024 (YouTube, TikTok)
  02_LOGO_SYMBOL/   SVG · PNG 2048 trasp. e nero
  03_LOGO_LOCKUPS/  orizzontale e impilato
                    SVG · PNG trasp. · PNG nero · mono
  04_WATERMARK/     512 colori e bianco · SVG mono
  05_BANNER/        2560×1440 PNG/JPG · zone sicure
  06_ANIMATION/     sting MP4 · ProRes alfa · WAV
  07_GUIDELINES/    PDF · BRAND_GUIDELINES.md</pre></div></div>`),
];

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:JBM;src:url(${font('JetBrainsMono', 400)});font-weight:400}
@font-face{font-family:JBM;src:url(${font('JetBrainsMono', 700)});font-weight:700}
@font-face{font-family:SG;src:url(${font('SpaceGrotesk', 500)});font-weight:500}
@font-face{font-family:SG;src:url(${font('SpaceGrotesk', 700)});font-weight:700}
@font-face{font-family:SG;src:url(${font('SpaceGrotesk', 400)});font-weight:400}
@page{size:1600px 900px;margin:0}
*{box-sizing:border-box}
body{margin:0;background:${C.black};color:${C.white};font-family:SG;font-size:22px;line-height:1.45}
.page{width:1600px;height:900px;padding:56px 80px;position:relative;overflow:hidden;page-break-after:always;background:${C.black}}
.page:before{content:'';position:absolute;left:0;right:0;bottom:0;height:4px;background:linear-gradient(90deg,${C.magenta},${C.cyan})}
header{display:flex;justify-content:space-between;font-size:14px;letter-spacing:.2em;margin-bottom:26px}
.mono{font-family:JBM}.sg{font-family:SG}.dim{color:${C.grey}}.small{font-size:17px}
.kicker{color:${C.magenta};letter-spacing:.2em;font-size:16px}
h1{font-family:SG;font-weight:700;font-size:56px;margin:0 0 30px;letter-spacing:-.01em}
.cover{display:flex;flex-direction:column;align-items:center;justify-content:center}
.coverlogo{width:640px}.tag{font-size:40px;font-weight:700;letter-spacing:.3em;margin-top:44px}.covermeta{position:absolute;bottom:48px;font-size:15px;letter-spacing:.25em}
.cols{display:flex;gap:56px}.col{flex:1}
table{border-collapse:collapse;width:100%}td{padding:12px 0;border-bottom:1px solid #1d1d24;vertical-align:top}.k{font-family:JBM;font-weight:700;width:230px;font-size:18px;letter-spacing:.05em}
.note{color:#cfcfd4;margin-top:26px}
.grid2{display:grid;grid-template-columns:1.25fr 1fr;gap:22px}.card{background:#0d0d11;border:1px solid #1d1d24;border-radius:10px;padding:18px}.card.row{display:flex;align-items:center;gap:24px}
.sws{display:flex;gap:26px}.sw{flex:1}.chip{height:230px;border-radius:10px;margin-bottom:14px}.swn{font-weight:700;font-size:24px}
.bar{display:flex;height:34px;margin:40px 0 10px;border-radius:6px;overflow:hidden}
.type{border-bottom:1px solid #1d1d24;padding:14px 0 18px}.tl{font-size:14px;letter-spacing:.2em;margin-bottom:6px}
.clear{padding:0;border:1px dashed ${C.cyan}66;display:inline-block}
.sizes{display:flex;gap:30px;align-items:flex-end;margin-top:40px}.sizes>div{text-align:center}
.dos{display:flex;gap:22px;margin-bottom:22px}.do{flex:1}.donts{display:grid;grid-template-columns:repeat(6,1fr);gap:16px}
.dnb{height:190px;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-bottom:8px;background:${C.black};border:1px solid #1d1d24;position:relative}
.dnb img{height:150px}.dos .dnb{height:220px}.dos .dnb img{height:190px}
.vid{background:radial-gradient(circle at 30% 40%,#3a4a5a,#121820 70%)}.vid .wm{height:64px!important;position:absolute;right:18px;bottom:16px;opacity:.8}
.x{color:${C.magenta};font-weight:700}.ok{color:${C.cyan};font-weight:700}
.tree{font-size:19px;line-height:1.6;background:#0d0d11;border:1px solid #1d1d24;border-radius:10px;padding:22px;margin:0;color:#d9d9de}
</style></head><body>${pages.join('')}</body></html>`;

const htmlPath = path.join(tmp, 'guidelines.html');
writeFileSync(htmlPath, html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1600, height: 900}});
await p.goto('file://' + htmlPath, {waitUntil: 'load'});
await p.evaluate(() => document.fonts.ready);
const pdf = path.join(K, '07_GUIDELINES', 'GLITCHLAB_Brand_Guidelines.pdf');
await p.pdf({path: pdf, width: '1600px', height: '900px', printBackground: true, preferCSSPageSize: true});
// page previews for review
const n = await p.evaluate(() => document.querySelectorAll('.page').length);
for (let i = 0; i < n; i++) {
	await p.evaluate((y) => window.scrollTo(0, y), i * 900);
	await p.screenshot({path: path.join(tmp, `page-${String(i + 1).padStart(2, '0')}.png`), clip: {x: 0, y: i * 900, width: 1600, height: 900}, fullPage: true});
}
await b.close();
console.log(`guidelines: ${n} pages -> ${path.relative(root, pdf)}`);
