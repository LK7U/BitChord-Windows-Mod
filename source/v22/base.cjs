const fs=require('fs'),b=fs.readFileSync('../outputs/BitChord-antes-da-v2.2.asar'),h=JSON.parse(b.subarray(16,16+b.readUInt32LE(12))),base=8+b.readUInt32LE(4),assets=h.files.renderer.files.assets.files;
const hash=x=>require("crypto").createHash("sha256").update(x).digest("hex");module.exports={fs,b,h,base,assets,hash}



