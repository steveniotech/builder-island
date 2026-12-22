// Deterministic single-file student edition. No build-time network requests.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
const read = file => fs.readFileSync(file, 'utf8');
const code = ['src/model.js', 'src/storage.js', 'src/app.js'].map(file => read(file)
  .replace(/^import\s+[\s\S]*?\s+from\s+['"][^'"]+['"];\s*/gm, '')
  .replace(/\bexport\s+/g, '')).join('\n');
const logo='data:image/png;base64,'+fs.readFileSync('assets/io-tech-center-logo.png').toString('base64');
const bundle = read('index.html')
  .replaceAll('./assets/io-tech-center-logo.png',logo)
  .replace('href="./index.html"','href="./Builder-Island-Student.html"')
  .replace('href="../io-tech-learning-hub/"','href="https://steveniotech.github.io/io-tech-learning-hub/"')
  .replace(/<link rel="stylesheet" href="\.\/([a-z0-9./-]+\.css)" \/>/g,(_,file)=>`<style>\n${read(file)}\n</style>`)
  .replace('<script src="./design-system/arcadia-course-mode.js"></script>',()=>`<script>\n${read('design-system/arcadia-course-mode.js')}\n</script>`)
  .replace('<script type="module" src="./src/app.js"></script>', () => `<script>\n(()=>{\n${code}\n})();\n</script>`);
assert.doesNotMatch(bundle,/<script[^>]*\bsrc=|<link rel="stylesheet"|<img[^>]*src="(?!data:)/i);
const scripts = [...bundle.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,2);
for(const match of scripts) new Script(match[1]);
if (process.argv.includes('--check')) {
  if (read('Builder-Island-Student.html') !== bundle) throw Error('Offline bundle is out of sync');
  console.log('Offline bundle matches source, logo, mode controller and styles. Both scripts parse.');
} else fs.writeFileSync('Builder-Island-Student.html', bundle);
