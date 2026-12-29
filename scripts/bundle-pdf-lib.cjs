// Reproducible static CommonJS browser bundle from installed pdf-lib 1.17.1.
// No network or runtime dependencies; generated modules keep package license notices.
const fs = require('node:fs'), path = require('node:path');
const entry = require.resolve('pdf-lib');
const modules = new Map();
function collect(file) {
  if (modules.has(file)) return modules.get(file).id;
  const id = modules.size;
  const record = { id, file, deps: {}, src: '' };
  modules.set(file, record);
  if (file.endsWith('.json')) record.src = 'module.exports = ' + fs.readFileSync(file, 'utf8') + ';';
  else {
    record.src = fs.readFileSync(file,'utf8').replace(/^#!.*\n/, '').replace(/^\/\/# sourceMappingURL=.*$/gm,'');
    // All dependency imports in these pinned modules are literal CommonJS requires.
    for (const m of record.src.matchAll(/\brequire\(\s*(['"])([^'"\n]+)\1\s*\)/g)) {
      if (record.deps[m[2]] !== undefined) continue;
      const resolved = require.resolve(m[2], {paths:[path.dirname(file)]});
      if (!path.isAbsolute(resolved) || !/\.(?:js|json)$/.test(resolved)) throw Error('Unsupported dependency: '+m[2]);
      record.deps[m[2]] = collect(resolved);
    }
  }
  return id;
}
const start = collect(entry);
const records = [...modules.values()].map(r => `${JSON.stringify(r.id)}:[function(require,module,exports){\n${r.src}\n},${JSON.stringify(r.deps)}]`);
const code = `/* Generated from pdf-lib 1.17.1 and bundled dependencies. License notices in pdf-licenses.txt. */\n(function(global){'use strict';const modules={${records.join(',\n')}};const cache=Object.create(null);function load(id){if(cache[id])return cache[id].exports;const m={exports:{}};cache[id]=m;const r=modules[id];function require(spec){if(!Object.prototype.hasOwnProperty.call(r[1],spec))throw Error('Unknown bundled module '+spec);return load(r[1][spec])}r[0](require,m,m.exports);return m.exports}global.PDFLib=load(${start});})(typeof globalThis!=='undefined'?globalThis:window);\n`;
const raw=Buffer.from(code);fs.mkdirSync('pdf',{recursive:true});fs.writeFileSync('pdf/engine.b64',require('node:zlib').gzipSync(raw,{level:9}).toString('base64'));console.log('Modules:',modules.size,'bytes:',raw.length,'SHA-256:',require('node:crypto').createHash('sha256').update(raw).digest('hex'));
const names = ['pdf-lib','@pdf-lib/standard-fonts','@pdf-lib/upng','pako','tslib'];
const licenses=names.map(n=>{let dir=path.dirname(require.resolve(n));while(!fs.existsSync(path.join(dir,'package.json'))||JSON.parse(fs.readFileSync(path.join(dir,'package.json'),'utf8')).name!==n){const parent=path.dirname(dir);if(parent===dir)throw Error('Missing package '+n);dir=parent;}const pkg=JSON.parse(fs.readFileSync(path.join(dir,'package.json'),'utf8'));const l=fs.readdirSync(dir).find(x=>/^license(?:\.|$)/i.test(x));if(!l)throw Error('Missing license: '+n);return `${n} ${pkg.version}\n${fs.readFileSync(path.join(dir,l),'utf8')}`});fs.writeFileSync('pdf/pdf-licenses.txt',licenses.join('\n\n---\n\n'));
