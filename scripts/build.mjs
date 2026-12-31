import { createHash } from 'node:crypto';
import { cpSync, lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, parse, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, transform } from 'esbuild';
import { minify } from 'html-minifier-terser';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const output = 'dist';
const pages = ['index', 'projects', 'case-studies', 'skills', 'experience'];
const demos = ['Heartstone Banking', 'Picturehouse', 'Netflix', 'Veloce', 'Altitude', 'ClearCare'];
const read = file => readFileSync(file, 'utf8');
const options = {
  minify: true,
  sourcemap: false,
  legalComments: 'none',
  charset: 'utf8',
  target: 'es2022',
  drop: ['console', 'debugger']
};

function write(file, content) {
  const path = join(output, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

// Keep assets next to their original dependencies (CSS URLs and import.meta.url).
function asset(file, code) {
  const { dir, name, ext } = parse(file);
  const hash = createHash('sha256').update(code).digest('hex').slice(0, 12);
  const path = join(dir, `${name}.${hash}${ext}`);
  write(path, code);
  return path;
}

async function compile(file, source = read(file)) {
  const css = file.endsWith('.css');
  const result = await transform(source, {
    ...options, sourcefile: file, loader: css ? 'css' : 'js',
    ...(!css && { format: 'iife' })
  });
  return asset(file, result.code);
}

async function html(file, source) {
  write(file, await minify(source, {
    collapseWhitespace: true,
    conservativeCollapse: true,
    removeComments: true,
    ignoreCustomComments: [],
    caseSensitive: true
  }));
}

async function portfolio() {
  // The navigation listener must run before paint. Keep site.js deferred.
  const files = [
    'js/navigation.js', 'js/site.js', 'js/credentials.js', 'css/site.css', 'css/home.css', 'css/skills.css',
    'css/workflow.css', 'js/workflow.js', 'css/simulation.css', 'js/simulation.js'
  ];
  const assets = new Map();
  for (const file of files) {
    const path = 'portfolio-assets/' + file;
    assets.set(path, await compile(path));
  }
  for (const name of pages) {
    const file = name + '.html';
    let source = read(file);
    for (const [path, built] of assets) source = source.replaceAll(path, built);
    await html(file, source);
  }
}

async function demo(folder) {
  const file = folder + '/index.html';
  let source = read(file);
  if (folder === 'Veloce') {
    // Resolve the supplied Three.js version at build time, including the loader.
    const result = await build({
      ...options, entryPoints: [folder + '/js/ui.js'], bundle: true, format: 'esm',
      alias: { three: resolve(folder, 'vendor/build/three.module.min.js') }, write: false
    });
    const bundle = asset(folder + '/js/ui.js', result.outputFiles[0].text);
    source = source.replace(/<script type="importmap">[\s\S]*?<\/script>/, '')
      .replace('./js/ui.js', './js/' + basename(bundle));
  } else {
    // These classic scripts share declarations. Preserve their order and defer
    // behaviour, including the QR library loaded before Picturehouse.
    const scripts = [...source.matchAll(/<script( defer)? src="([^"]+)"><\/script>/g)];
    if (!scripts.length || scripts.some(tag => tag[1] !== scripts[0][1])) {
      throw new Error('Review script loading order in ' + file);
    }
    const code = scripts.map(tag => read(join(folder, tag[2]))).join('\n;\n');
    const bundle = await compile(folder + '/app.js', code);
    for (const [i, tag] of scripts.entries()) {
      source = source.replace(tag[0], i ? '' : tag[0].replace(tag[2], './' + basename(bundle)));
    }
  }
  // Each demo keeps all its stylesheets in one directory.
  const styles = [...source.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)];
  const first = styles[0][1];
  if (styles.some(tag => dirname(tag[1]) !== dirname(first))) throw new Error('Check CSS URLs in ' + file);
  const css = styles.map(tag => read(join(folder, tag[1]))).join('\n');
  const sheet = await compile(join(folder, first), css);
  for (const [i, tag] of styles.entries()) {
    source = source.replace(tag[0], i ? '' : tag[0].replace(basename(first), basename(sheet)));
  }
  await html(file, source);
}

if (read('CNAME').trim() !== 'harrybuilds.online') throw new Error('Unexpected Pages domain');
rmSync(output, { recursive: true, force: true });
write('.nojekyll', '');
// Publish only runtime media, the CV and required licence/attribution files.
for (const file of ['CNAME', 'Veloce/vendor/LICENSE', 'Veloce/LICENCES.md', 'Altitude/CREDITS.md']) {
  write(file, read(file));
}
for (const dir of ['portfolio-assets', ...demos.map(name => name + '/assets')]) {
  cpSync(dir, join(output, dir), {
    recursive: true,
    filter: path => {
      const name = basename(path);
      if (name.startsWith('.') || name === 'renders') return false;
      if (path === join('portfolio-assets', 'scenes')) return false;
      const entry = lstatSync(path);
      return entry.isDirectory() || (entry.isFile() &&
        /(?:\.(?:webp|jpe?g|svg|png|woff2?|ttf|pdf|glb|mp4)|-license\.txt)$/i.test(name));
    }
  });
}
await portfolio();
for (const folder of demos) await demo(folder);
console.log(`Built ${pages.length} portfolio pages and ${demos.length} demos in ${output}/`);
