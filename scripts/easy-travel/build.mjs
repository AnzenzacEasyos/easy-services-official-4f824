import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const src = p => fileURLToPath(new URL(p, import.meta.url));
const options = { bundle: true, jsx: 'automatic', legalComments: 'eof', define: { 'process.env.NODE_ENV': '"production"' } };
const ssr = await build({ ...options, entryPoints: [src('render.tsx')], platform: 'node', format: 'cjs', write: false });
const { default: compiled } = await import('data:text/javascript;base64,' + Buffer.from(
  'import { createRequire } from "node:module"; const require=createRequire(' + JSON.stringify(import.meta.url) +
  ');const module={exports:{}};let exports=module.exports;\n' + ssr.outputFiles[0].text + '\nexport default module.exports;'
).toString('base64'));
await build({ ...options, entryPoints: [src('client.tsx')], minify: true, outfile: src('../../travel/catalogue.js') });
await writeFile(src('../../travel/index.html'), `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Easy Travel Agency | Visas, études et voyages</title>
<meta name="description" content="Accompagnement pour les démarches de visa, les billets d’avion et les projets de voyage depuis Dubaï, Kinshasa et partout dans le monde.">
<link rel="canonical" href="https://easybusinessos.com/travel/">
<link rel="icon" href="/travel/assets/logo.png"><link rel="stylesheet" href="/travel/travel.css"><script src="/travel/catalogue.js" defer></script></head>
<body><div id="catalogue-root">${compiled.default()}</div><noscript>Pour consulter les fiches et préparer une demande, activez JavaScript. <a href="https://wa.me/243818403779">Contacter Easy Travel Agency</a>.</noscript></body></html>
`);
