// Build local, verified Chinese/Japanese tessdata_fast language packs.
const fs=require('node:fs'),z=require('node:zlib'),crypto=require('node:crypto');
const files={chi_sim:process.env.CHI_SIM_TRAINEDDATA||'/tmp/toolbox-ocr-chi_sim/chi_sim.traineddata',jpn:process.env.JPN_TRAINEDDATA||'/tmp/toolbox-ocr-jpn/jpn.traineddata'};
const expected={chi_sim:'388bac276d033d06e5ed5ba7a7ad14ae58f97dab',jpn:'c4178f89991bde90b7fdc647e3e1901868423bd0'};
const dir='pdf/advanced-assets';const manifest={version:1,models:{}};
for(const [lang,path] of Object.entries(files)){const data=fs.readFileSync(path);const sha=crypto.createHash('sha1').update(Buffer.concat([Buffer.from('blob '+data.length+'\0'),data])).digest('hex');if(sha!==expected[lang])throw Error('Unexpected upstream blob '+lang);const gz=z.gzipSync(data,{level:9}).toString('base64'),parts=[];for(let i=0;i<gz.length;i+=400000){const f=lang+'-'+String(parts.length+1).padStart(2,'0')+'.b64';fs.writeFileSync(dir+'/'+f,gz.slice(i,i+400000));parts.push(f)}manifest.models[lang]={parts,bytes:data.length,sha256:crypto.createHash('sha256').update(data).digest('hex'),upstreamGitBlob:sha};}
fs.writeFileSync(dir+'/languages.json',JSON.stringify(manifest));console.log(manifest)
