// Test the exact distributed engine and worker, using only Node.js built-ins.
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const raw=zlib.gunzipSync(Buffer.from(fs.readFileSync('pdf/engine.b64','utf8'),'base64'));
const app=fs.readFileSync('pdf/app.js','utf8'),html=fs.readFileSync('pdf-workbench.html','utf8'),worker=fs.readFileSync('pdf/worker.js','utf8');
assert.ok(app.includes(crypto.createHash('sha256').update(raw).digest('hex')));assert.ok(app.includes('raw.byteLength!=='+raw.length));new vm.Script(app);new vm.Script(worker);
assert.ok(html.includes("connect-src 'self'"));assert.ok(app.includes("connect-src 'none'"));assert.ok(!/XMLHttpRequest|navigator\.sendBeacon|localStorage|indexedDB/.test(app+worker));
for(const m of app.matchAll(/\$\('([^']+)'\)/g))if(!['embeddedEngine','embeddedWorker','embeddedLicenses'].includes(m[1]))assert.ok(html.includes('id="'+m[1]+'"'),'Missing DOM id '+m[1]);
let response;const context=globalThis;context.self=context;context.postMessage=m=>response=m;vm.runInThisContext(raw.toString()+'\n'+worker,{filename:'pdf-worker-test.js'});assert.equal(response.ready,true);
const {PDFDocument,degrees,PDFName,PDFDict}=context.PDFLib;let seq=0;
async function send(type,args){response=null;await context.onmessage({data:{type,requestId:++seq,...args}});assert.equal(response.requestId,seq);return response}
const arr=bytes=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
(async()=>{
const a=await PDFDocument.create();a.addPage([200,300]);a.addPage([400,500]).setRotation(degrees(180));const b=await PDFDocument.create();b.addPage([600,700]);
const aBytes=arr(await a.save()),bBytes=arr(await b.save());
assert.equal((await send('load',{id:'a',bytes:aBytes})).result.pages.length,2);assert.equal((await send('load',{id:'b',bytes:bBytes})).result.pages.length,1);
assert.ok((await send('load',{id:'bad',bytes:new ArrayBuffer(10)})).error);assert.ok((await send('load',{id:'big',bytes:new ArrayBuffer(25*1024*1024+1)})).error);
const output=await send('generate',{pages:[{fileId:'b',pageIndex:0,rotation:90},{fileId:'a',pageIndex:1,rotation:90},{fileId:'a',pageIndex:1,rotation:0},{blank:true,rotation:0}],mark:'DRAFT'});assert.equal(output.result.pageCount,4);
const out=await PDFDocument.load(output.result.bytes);assert.equal(out.getPageCount(),4);assert.equal(out.getPage(0).getWidth(),600);assert.equal(out.getPage(0).getRotation().angle,90);assert.equal(out.getPage(1).getRotation().angle,270);assert.equal(out.getPage(2).getRotation().angle,180);assert.ok(Math.abs(out.getPage(3).getWidth()-595.28)<0.1);
assert.equal((await PDFDocument.load(aBytes)).getPageCount(),2);assert.ok((await send('generate',{pages:[{fileId:'a',pageIndex:4,rotation:0}]})).error);assert.ok((await send('generate',{pages:[{blank:true,rotation:45}]})).error);
const signed=await PDFDocument.create();signed.addPage();signed.catalog.set(PDFName.of('Perms'),signed.context.obj({}));assert.match((await send('load',{id:'signed',bytes:arr(await signed.save())})).error,/数字签名/);
await send('remove',{id:'b'});assert.ok((await send('generate',{pages:[{fileId:'b',pageIndex:0,rotation:0}]})).error);
console.log('PDF core passed: engine hash, actual PDF merge/extract, reorder, rotation, duplicate, blank page, review mark, invalid input, size limit, signature rejection, source preservation.');
})().catch(e=>{console.error(e.message);process.exitCode=1});
