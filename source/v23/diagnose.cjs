const fs2=require('fs');let src=fs2.readFileSync('sound/profile-check.cjs','utf8');src=src.slice(0,src.indexOf(' console.log(name,key'))+String.raw`
 const text=v.subarray(1).toString(v[0]===1?'latin1':'utf16le');
 console.log(key.replaceAll('\x00','|'),seq,v[0],v.length);
 if(key.endsWith('last-queue')){try{const t=JSON.parse(text);console.log(t.queue.length,t.index,'valid:',t.queue.every(e=>!!e&&typeof e.entryId==='string'&&['context','user','autoplay'].includes(e.tier)&&typeof e.track?.videoId==='string'&&Array.isArray(e.track.artists)))}catch{console.log('malformed')}}
 }
}
`;Function('require',src)(require);
