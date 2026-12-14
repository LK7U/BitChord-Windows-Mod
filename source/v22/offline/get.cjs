const fs=require('fs'),crypto=require('crypto'),reg=require('./registry.json');
async function get(code){
 const folder='models/'+code;fs.mkdirSync(folder,{recursive:true});
 for(const [k,meta] of Object.entries(reg[code])){
 const path=folder+'/'+k+'.bin';
 if(fs.existsSync(path)&&crypto.createHash('sha256').update(fs.readFileSync(path)).digest('hex')===meta.expectedSha256Hash)continue;
 const r=await fetch(meta.name,{signal:AbortSignal.timeout(65000)});
 if(!r.ok)throw Error(code+' '+k+' '+r.status);
 const b=Buffer.from(await r.arrayBuffer());const hash=crypto.createHash('sha256').update(b).digest('hex');
 if(hash!==meta.expectedSha256Hash)throw Error(code+' '+k+' sha256');
 fs.writeFileSync(path,b);console.log(code,k,b.length);
 }
}
Promise.all(['enpt','fren','esen'].map(get)).catch(console.error);
