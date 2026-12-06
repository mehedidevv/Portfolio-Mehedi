// Packs the site into one self-contained HTML file that opens by double-click (no server needed).
// Run after `next build`: it reuses Next's compiled CSS and bundles the same React components.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';

const dataUri = (file, mime) => `data:${mime};base64,${readFileSync(file).toString('base64')}`;
const files = readdirSync('out/_next', { recursive: true }).map((f) => join('out/_next', f));

const fonts = new Map(files.filter((f) => f.endsWith('.woff2')).map((f) => [f.split(/[\\/]/).pop(), f]));
const css = files
  .filter((f) => f.endsWith('.css'))
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n')
  .replace(/url\(\s*["']?([^"')]+\.woff2)["']?\s*\)/g, (match, url) => {
    const file = fonts.get(url.split('/').pop());
    if (!file) throw new Error(`Missing font: ${url}`);
    return `url(${dataUri(file, 'font/woff2')})`;
  });

const images = Object.fromEntries(
  readdirSync('public/images').map((name) => [`/images/${name}`, dataUri(join('public/images', name), 'image/webp')]),
);

const bundle = await build({
  stdin: {
    contents: `import { createRoot } from 'react-dom/client';
import { Portfolio } from '@/features/Portfolio';
createRoot(document.getElementById('root')).render(<Portfolio />);`,
    resolveDir: '.',
    loader: 'jsx',
  },
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  jsx: 'automatic',
  tsconfig: 'tsconfig.json',
  define: { 'process.env.NODE_ENV': '"production"' },
});
const js = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0a0a0b">
<title>Mehedi Hasan | Flutter Developer</title>
<link rel="icon" href="${dataUri('src/app/icon.svg', 'image/svg+xml')}">
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>window.__ASSETS__=${JSON.stringify(images)}</script>
<script>${js}</script>
</body>
</html>
`;
writeFileSync('mehedi-portfolio.html', html);
console.log(`mehedi-portfolio.html: ${(html.length / 1024).toFixed(0)} KB`);
