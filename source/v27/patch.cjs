const fs=require('fs'),f='v27/build.cjs';
let s=fs.readFileSync(f,'utf8');
function insert(a,b){if(!s.includes(a))throw Error(a);s=s.replace(a,()=>b+"\n "+a)}
insert("one('start>=15000'",'one("rec.start(1000);","rec.start(1000);draw();stream.getVideoTracks()[0]?.requestFrame?.();");\n one(\'const url=URL.createObjectURL(new Blob(chunks,{type:"video/mp4"}))\',\'const file=new Blob(chunks,{type:"video/mp4"});const header=new TextDecoder("latin1").decode(await file.slice(0,524288).arrayBuffer());if(!header.includes("ftyp")||!header.includes("vide")||!header.includes("soun"))throw Error("No complete audio and video tracks. Start earlier in the song and try again.");const url=URL.createObjectURL(file)\');');
insert("one('const show = V.",'one("n && (0, H.jsx)(tt, { videoId: t.videoId }),",\'H.jsx("span",{className:"truncate text-secondary",title:details,children:details}),n && (0, H.jsx)(tt, { videoId: t.videoId }),\');');
insert("one('left > 30",'one("bcNextDeck &&\\n    (entry?.entryId","bcNextDeck &&\\n    (!bc27.get().fast||entry?.entryId");');
fs.writeFileSync(f,s);
