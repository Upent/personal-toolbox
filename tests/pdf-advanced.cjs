// Dependency-free pack, syntax, offline package, and ZIP checks for CI.
const fs=require('node:fs'),z=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict'),vm=require('node:vm');
const manifest=JSON.parse(fs.readFileSync('pdf/advanced-assets/manifest.json','utf8'));
const packed=z.gunzipSync(Buffer.from(manifest.parts.map(p=>fs.readFileSync('pdf/advanced-assets/'+p,'utf8')).join(''),'base64'));
const a=JSON.parse(packed),app=fs.readFileSync('pdf/advanced.js','utf8'),html=fs.readFileSync('pdf-advanced.html','utf8');
assert.equal(packed.length,manifest.bytes);assert.equal(crypto.createHash('sha256').update(packed).digest('hex'),manifest.sha256);assert.ok(app.includes(manifest.sha256));assert.ok(app.includes('PACK_SIZE='+manifest.bytes));assert.ok(app.includes('PACK_PARTS='+manifest.parts.length));new vm.Script(app);
for(const n of ['pdf.mjs','pdf.worker.mjs','ocr.js','ocr.wasm','eng.traineddata','wasm/openjpeg.wasm','cmaps/Adobe-Japan1-UCS2.bcmap','standard_fonts/LiberationSans-Regular.ttf'])assert.ok(a[n],n);
assert.equal(Buffer.from(a['ocr.wasm'],'base64').subarray(0,4).toString('hex'),'0061736d');assert.ok(Buffer.from(a['eng.traineddata'],'base64').length>1000000);
assert.ok(html.includes("connect-src 'self'"));assert.ok(app.includes("connect-src 'none'"));assert.ok(!/XMLHttpRequest|navigator\.sendBeacon|localStorage|indexedDB/.test(app));
for(const m of app.matchAll(/\$\('([^']+)'\)/g))if(!m[1].startsWith('embedded'))assert.ok(html.includes('id="'+m[1]+'"'),'Missing DOM '+m[1]);
const langs=JSON.parse(fs.readFileSync('pdf/advanced-assets/languages.json','utf8')).models;
for(const [name,info] of Object.entries(langs)){const raw=z.gunzipSync(Buffer.from(info.parts.map(p=>fs.readFileSync('pdf/advanced-assets/'+p,'utf8')).join(''),'base64'));assert.equal(raw.length,info.bytes);assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),info.sha256);assert.ok(app.includes(info.sha256));assert.ok(html.includes('value="'+name+'"'))}
assert.ok(app.includes('REVISION'));assert.ok(app.includes('convertToPdfPoint'));assert.ok(app.includes('drawImage(im,{x,y,width:image.w,height:image.h,rotate:lib.degrees(v.rotation)})'));
const start=app.indexOf('function crc32('),end=app.indexOf('async function pdfImages(');const zip=new Function('encoder',app.slice(start,end)+';return zipStore')(new TextEncoder());
(async()=>{const b=new Uint8Array(await zip([{name:'page-001.png',bytes:new Uint8Array([1,2,3])}]).arrayBuffer());assert.equal(new DataView(b.buffer).getUint32(0,true),0x04034b50);assert.equal(new DataView(b.buffer).getUint32(b.length-22,true),0x06054b50);console.log('Advanced PDF pack, local assets, CSP, DOM references, ZIP structure passed.')})().catch(e=>{console.error(e);process.exitCode=1});
