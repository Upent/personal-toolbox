/* Original Personal Toolbox PDF worker. PDF data stays in this worker's memory. */
'use strict';
const { PDFDocument, PDFName, PDFSignature, StandardFonts, degrees, rgb } = globalThis.PDFLib;
const docs = new Map();
const MAX_BYTES = 25*1024*1024, TOTAL_BYTES=80*1024*1024, MAX_PAGES=300;
let totalBytes=0,totalPages=0;
function fail(s){throw new Error(s)}
function isSignatureDoc(d){
  // A PDF rewrite cannot preserve a valid digital signature.
  if (d.catalog.get(PDFName.of('Perms'))) return true;
  const acro=d.catalog.get(PDFName.of('AcroForm'));
  if(!acro) return false;
  return d.getForm().getFields().some(f=>f instanceof PDFSignature || f.constructor.name==='PDFSignature');
}
async function load(m){
  if(typeof m.id!=='string'||docs.has(m.id)||!(m.bytes instanceof ArrayBuffer)||m.bytes.byteLength>MAX_BYTES||m.bytes.byteLength<5) fail('文件无效或超过 25 MiB。');
  const b=new Uint8Array(m.bytes);
  if(totalBytes+b.byteLength>TOTAL_BYTES)fail('累计文件不得超过 80 MiB。');
  if(new TextDecoder().decode(b.subarray(0,Math.min(1024,b.length))).indexOf('%PDF-')<0)fail('文件不是有效 PDF。');
  let doc;
  try{doc=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true})}catch(e){if(e?.name==='EncryptedPDFError'||/encrypted/i.test(e?.message||''))fail('不支持加密或需密码的 PDF。');fail('无法解析 PDF，文件可能损坏或格式不受支持。')}
  if(isSignatureDoc(doc))fail('检测到数字签名或签名字段。为保护签名有效性，不处理此文件。');
  const pages=doc.getPages().map(p=>{const {width,height}=p.getSize();if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0||width>20000||height>20000)fail('页面尺寸异常。');return {width,height,rotation:p.getRotation().angle}});
  if(!pages.length||totalPages+pages.length>MAX_PAGES)fail('累计最多 300 页。');
  docs.set(m.id,{doc,bytes:b.byteLength});totalBytes+=b.byteLength;totalPages+=pages.length;
  return {pages};
}
function remove(m){const d=docs.get(m.id);if(d){totalBytes-=d.bytes;totalPages-=d.doc.getPageCount();docs.delete(m.id)}return {}}
async function generate(m){
  if(!Array.isArray(m.pages)||!m.pages.length||m.pages.length>MAX_PAGES)fail('请选择 1–300 页。');
  const out=await PDFDocument.create();
  const groups=new Map();
  for(const [position,p] of m.pages.entries()){
    if(![0,90,180,270].includes(p.rotation))fail('旋转角度无效。');
    if(p.blank===true)continue;
    const d=docs.get(p.fileId);if(!d||!Number.isInteger(p.pageIndex)||p.pageIndex<0||p.pageIndex>=d.doc.getPageCount())fail('页面引用无效。');
    if(!groups.has(p.fileId))groups.set(p.fileId,[]);groups.get(p.fileId).push({position,index:p.pageIndex});
  }
  const copied=new Map();
  for(const [id,rows] of groups){const pages=await out.copyPages(docs.get(id).doc,rows.map(r=>r.index));rows.forEach((r,i)=>copied.set(r.position,pages[i]))}
  const mark=['DRAFT','REVIEW COPY','SAMPLE'].includes(m.mark)?m.mark:'';
  const font=mark?await out.embedFont(StandardFonts.HelveticaBold):null;
  for(const [position,p] of m.pages.entries()){
    const page=p.blank===true?out.addPage([595.28,841.89]):out.addPage(copied.get(position));
    const old=page.getRotation().angle,rotation=((old+p.rotation)%360+360)%360;page.setRotation(degrees(rotation));
    if(mark){const {width,height}=page.getSize(),size=Math.max(8,Math.min(28,width/11)),w=font.widthOfTextAtSize(mark,size);page.drawText(mark,{x:Math.max(2,(width-w)/2),y:Math.max(2,height-1.6*size),size,font,color:rgb(.65,.12,.12),opacity:.72})}
  }
  out.setProducer('Personal Toolbox PDF Workbench');out.setCreator('Personal Toolbox');
  const result=await out.save({useObjectStreams:true});
  if(result.length>120*1024*1024)fail('输出文件超过 120 MiB。');
  return {bytes:result.buffer,pageCount:out.getPageCount()};
}
let busy=false;
self.onmessage=async e=>{
  const m=e.data;if(!m||!Number.isInteger(m.requestId))return;
  if(busy){self.postMessage({requestId:m.requestId,error:'工作台正忙。'});return}
  busy=true;
  try{let result;if(m.type==='load')result=await load(m);else if(m.type==='remove')result=remove(m);else if(m.type==='generate')result=await generate(m);else fail('未知操作。');self.postMessage({requestId:m.requestId,result},result.bytes?[result.bytes]:[])}catch(error){self.postMessage({requestId:m.requestId,error:String(error?.message||'PDF 处理失败。').slice(0,250)})}finally{busy=false}
};
self.postMessage({ready:true});
