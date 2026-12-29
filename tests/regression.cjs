// Run: node tests/regression.cjs
const fs=require('node:fs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(script);
const catalog=JSON.parse(html.match(/const toolItems=(\[.*\]);/)[1]);
assert.equal(catalog.length,24);
assert.equal(new Set(catalog.map(t=>t[4]||t[0])).size,catalog.length);
assert.equal(new Set(catalog.map(t=>t[5])).size,5);
for(const t of catalog)assert.ok(t[0]==='pdf'||html.includes('id="'+(t[4]||t[0])+'"'),t[1]);
const basicPage=fs.readFileSync('pdf-workbench.html','utf8');
for(const section of ['layout','text','compress','convert','ocr'])assert.ok(basicPage.includes('pdf-advanced.html#'+section));
const ids=[...html.slice(0,html.indexOf('<script>')).matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
assert.equal(new Set(ids).size,ids.length,'Unique element ids');
for(const m of script.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(m[1]),'Missing element '+m[1]);
function cut(a,b){const i=script.indexOf(a),j=script.indexOf(b,i);assert.ok(i>=0&&j>i,'Missing test section '+a);return script.slice(i,j)}
const core=cut('function parseIPv4','function publicDomain')+cut('function qrMatrix','const toolItems')+cut('const PREF_SCHEMA','const knownToolKeys')+cut('function monitorDate','let monitorReport=null');
const p=new Function(core+';return {cidrData,parseCSV,makeCSV,lineDiff,qrMatrix,cleanPrefs,cleanBackup,cleanMonitor,safeLink};')();
assert.equal(p.cidrData('192.168.1.10/24').network,'192.168.1.0');
assert.equal(p.cidrData('0.0.0.0/0').total,4294967296);
assert.equal(p.cidrData('192.0.2.0/31').usable,2);
assert.equal(p.cidrData('192.0.2.1/32').usable,1);
assert.throws(()=>p.cidrData('256.0.0.1/24'));
assert.equal(p.parseCSV('a,b\r\n"one,two","x""y"\r\n')[0].b,'x"y');
assert.equal(p.parseCSV('a,b\n"one\ntwo",x')[0].a,'one\ntwo');
assert.throws(()=>p.parseCSV('a,a\nx,y'));
assert.ok(p.makeCSV('[{"a":"=1+1"}]').includes("'=1+1"));
assert.equal(p.lineDiff('a\nb','a\nc').map(x=>x.join('')).join('|'),' a|-b|+c');
for(const n of [1,20,105]){const m=p.qrMatrix(new Uint8Array(n).fill(65));assert.equal(m.length,37);assert.ok(m.every(r=>r.length===37&&r.every(x=>typeof x==='boolean')))}
assert.throws(()=>p.qrMatrix(new Uint8Array(106)));
assert.equal(p.cleanPrefs({track:false,recent:['bill']},['bill']).recent.length,0);
const b=p.cleanBackup({schema:'personal-toolbox-settings',version:1,data:{theme:'dark',favorites:['bill','bad'],resources:{},preferences:{},token:'secret'}},['bill'],[]);
assert.equal(b.favorites.length,1);assert.ok(!JSON.stringify(b).includes('secret'));
assert.throws(()=>p.cleanBackup({schema:'personal-toolbox-settings',version:99,data:{}},[],[]));
assert.equal(p.safeLink('https://example.com'),'https://example.com/');
for(const u of ['javascript:alert(1)','https://user:pass@example.com','https://example.com/?key=x','https://example.com/#token'])assert.throws(()=>p.safeLink(u));
const dt='2026-12-09T00:00:00Z',report={schema:1,checkedAt:dt,entries:{a:{source:'https://example.com/',status:'changed',checkedAt:dt,review:true}},history:[]};
assert.ok(p.cleanMonitor(report,[{id:'a',source:'https://example.com/'}]).entries.a.review);
assert.equal(Object.keys(p.cleanMonitor(report,[{id:'a',source:'https://other.example/'}]).entries).length,0);
for(const marker of ['SAMPLE / 模拟计算实验','example.invalid','NOT FOR VERIFICATION'])assert.ok(html.includes(marker));
console.log('Core regression checks passed. Browser integration and real QR decoding require separate tests.');


require("./pdf-core.cjs");

require("./pdf-advanced.cjs");
