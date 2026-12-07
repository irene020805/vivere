// Stamps the shared pieces (icon sprite, navigation, footer) into every page.
// Each page marks where they go with <!-- @name --> … <!-- /@name -->.
// Run after editing anything in partials/:  node build.js
const fs = require('fs'), path = require('path');
const dir = __dirname;
const parts = {};
for (const f of fs.readdirSync(path.join(dir, 'partials')))
  parts[path.basename(f, '.html')] = fs.readFileSync(path.join(dir, 'partials', f), 'utf8').trimEnd();

let changed = 0;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.html'))) {
  const file = path.join(dir, f);
  const src = fs.readFileSync(file, 'utf8');
  const out = src.replace(/<!-- @(\w+) -->[\s\S]*?<!-- \/@\1 -->/g, (m, name) =>
    parts[name] ? `<!-- @${name} -->\n${parts[name]}\n<!-- /@${name} -->` : m);
  if (out !== src) { fs.writeFileSync(file, out); changed++; console.log('updated', f); }
}
console.log(changed ? `${changed} page(s) updated` : 'all pages up to date');
