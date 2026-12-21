const fs = require('fs');
const path = require('path');
const root = 'src';
const results = [];

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(js|vue|ts)$/.test(e.name)) checkFile(p);
  }
}

function checkFile(file) {
  const code = fs.readFileSync(file, 'utf8');
  const re = /(?:import\s+(?:[^"'\n]*?\s+from\s+)?['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\))/g;
  let m;
  while ((m = re.exec(code))) {
    const spec = m[1] || m[2];
    if (!spec) continue;
    let target = null;
    if (spec.startsWith('@/')) target = path.join('src', spec.slice(2));
    else if (spec.startsWith('.')) target = path.resolve(path.dirname(file), spec);
    else continue;
    const candidates = [target, target + '.vue', target + '.js', target + '.ts', path.join(target, 'index.js'), path.join(target, 'index.vue'), path.join(target, 'index.ts')];
    const found = candidates.some(c => fs.existsSync(c));
    if (!found) results.push({ file, spec });
  }
}

walk(root);
console.log(JSON.stringify(results, null, 2));
console.log('TOTAL MISSING:', results.length);
