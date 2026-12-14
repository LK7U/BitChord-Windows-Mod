const files=require('fs'),path=require('path');
const p=path.join(process.env.APPDATA,'@bitchord','desktop','bitchord-profile.json');
let code=files.readFileSync('sound/profile-check.cjs','utf8');
code=code.slice(0,code.indexOf(' if(!/bitchord:'))+String.raw`
 const party='_app://bitchord\x00\x01bitchord:party';
 if(key!==party || seq<=latest.seq)continue;
 latest.seq=seq;latest.name=null;
 if(k.at(-8)===1)latest.name=JSON.parse(v.subarray(1).toString(v[0]===1?'latin1':'utf16le')).nickname;
 }
}
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.log'))){
 if(fs.statSync(dir+f).size>19)throw Error("Profile changed during update");
}
`;
const latest={seq:-1};Function('require','latest',code)(require,latest);
if(typeof latest.name!=='string'||latest.name.length>40)throw Error('Missing or invalid profile');
if(!files.existsSync(p))files.writeFileSync(p,JSON.stringify({schema:1,completed:true,nickname:latest.name}),{flag:'wx',mode:0o600});
const backup=JSON.parse(files.readFileSync(p,'utf8'));
console.log('Existing profile retained:',backup.completed===true&&backup.nickname===latest.name);
