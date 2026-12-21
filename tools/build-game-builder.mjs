// Bundle local modules into the standalone static page to avoid stale/mixed
// module versions during deployments. Edit v2/*.js, then run this script.
import { readFile, writeFile } from 'node:fs/promises';
const root = new URL('../game-builder/', import.meta.url);
const sources = ['questions.js','engine.js','app.js'];
const parts = await Promise.all(sources.map(async file => {
  const script = await readFile(new URL('v2/'+file, root), 'utf8');
  return script.replace(/^import .*;\s*$/gm, '').replace(/^export (?=(?:const|function) )/gm, '');
}));
const content = '\n  <script type="module" id="questionnaire-bundle">\n' +
  parts.join('\n\n').replace(/<\/script/gi,'<\\/script') + '\n  </script>';
const index = new URL('index.html', root);
const html = await readFile(index, 'utf8');
const pattern = /\s*<script type="module" (?:src="\/game-builder\/v2\/app\.js"|id="questionnaire-bundle")>[\s\S]*?<\/script>/;
if (!pattern.test(html)) throw new Error('Could not locate questionnaire entry point');
await writeFile(index, html.replace(pattern, () => content));
console.log('Standalone questionnaire bundled.');
