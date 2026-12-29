// Build reproducible, local-only runtime packs. Run from repository root with pinned dependencies installed.
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),crypto=require('node:crypto');
const root=n=>{let p=path.dirname(require.resolve(n));while(!fs.existsSync(path.join(p,'package.json'))||JSON.parse(fs.readFileSync(path.join(p,'package.json'))).name!==n)p=path.dirname(p);return p};
const p=root('pdfjs-dist'),t=root('tesseract.js-core');
for(const [r,v] of [[p,'5.6.205'],[t,'7.0.0']])if(JSON.parse(fs.readFileSync(path.join(r,'package.json'))).version!==v)throw Error('Unexpected dependency version '+r);
const packs={};function add(n,f){packs[n]=fs.readFileSync(f).toString('base64')}
add('pdf.mjs',path.join(p,'legacy/build/pdf.min.mjs'));add('pdf.worker.mjs',path.join(p,'legacy/build/pdf.worker.min.mjs'));
for(const d of ['cmaps','standard_fonts','wasm','iccs'])for(const f of fs.readdirSync(path.join(p,d)))if(!/^LICENSE/i.test(f))add(d+'/'+f,path.join(p,d,f));
add('ocr.js',path.join(t,'tesseract-core-lstm.js'));add('ocr.wasm',path.join(t,'tesseract-core-lstm.wasm'));add('eng.traineddata',process.env.ENG_TRAINEDDATA||'/usr/share/tesseract-ocr/5/tessdata/eng.traineddata');
let notice='PDF.js 5.6.205 (Apache-2.0)\n'+fs.readFileSync(path.join(p,'LICENSE'),'utf8')+'\nTesseract.js-core 7.0.0\n'+fs.readFileSync(path.join(t,'LICENSE'),'utf8')+'\nEnglish tessdata_fast (Apache-2.0, Hewlett Packard and Google Inc.; Debian packaged)\n'+fs.readFileSync('/usr/share/doc/tesseract-ocr-eng/copyright','utf8');
for(const d of ['cmaps','standard_fonts','wasm','iccs'])for(const f of fs.readdirSync(path.join(p,d)))if(/^LICENSE/i.test(f))notice+='\n'+d+'/'+f+'\n'+fs.readFileSync(path.join(p,d,f),'utf8');
fs.mkdirSync('pdf/advanced-assets',{recursive:true});for(const f of fs.readdirSync('pdf/advanced-assets'))if(/^pack-\d+\.b64$/.test(f))fs.unlinkSync('pdf/advanced-assets/'+f);
const data=Buffer.from(JSON.stringify(packs));const gz=z.gzipSync(data,{level:9}),b64=gz.toString('base64');let parts=[];for(let i=0;i<b64.length;i+=400000){const f='pack-'+String(parts.length+1).padStart(2,'0')+'.b64';fs.writeFileSync('pdf/advanced-assets/'+f,b64.slice(i,i+400000));parts.push(f)}
const manifest={version:1,parts,bytes:data.length,sha256:crypto.createHash('sha256').update(data).digest('hex'),compressedBytes:gz.length};fs.writeFileSync('pdf/advanced-assets/manifest.json',JSON.stringify(manifest));fs.writeFileSync('pdf/advanced-assets/licenses.txt',notice);console.log(manifest);
