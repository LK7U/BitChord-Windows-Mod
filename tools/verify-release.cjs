// Run with Node.js against an extracted Windows release. Does not launch the app.
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');
const dir = process.argv[2];
assert(dir, 'Usage: node tools/verify-release.cjs <extracted-directory>');
const read = name => fs.readFileSync(path.join(dir,name));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const asar = read('resources/app.asar');
const header = asar.subarray(16,16+asar.readUInt32LE(12));
const expected = JSON.stringify([{file:'resources\\app.asar',alg:'SHA256',value:sha(header)}]);
assert(read('BitChord.exe').includes(Buffer.from(expected)), 'ASAR header integrity mismatch');
const start = 8+asar.readUInt32LE(4);
function check(tree) {
  for (const [name,item] of Object.entries(tree.files)) {
    if (item.files) check(item);
    else if (item.integrity && !item.unpacked) {
      const pos = start+Number(item.offset);
      assert.equal(sha(asar.subarray(pos,pos+item.size)),item.integrity.hash,name);
    }
  }
}
check(JSON.parse(header));
const local = file => read('resources/bc-lyrics-v25/'+file);
const registry = JSON.parse(local('registry.json'));
for (const lang of ['enpt','fren','esen']) {
  for (const key of ['lex','model','vocab']) {
    const file = 'models/'+lang+'/'+key+'.bin';
    assert.equal(sha(local(file)),registry[lang][key].expectedSha256Hash,file);
  }
}
for (const file of ['engine.cjs','runtime.cjs','bergamot-translator-worker.wasm','NOTICE.txt']) assert(local(file).length);
console.log('ASAR integrity and offline model checks passed.');
