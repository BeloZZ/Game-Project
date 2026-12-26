const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync('web/'+file)
const manifest=JSON.parse(read('manifest.webmanifest'))
for(const icon of manifest.icons){
 const file=read(icon.src)
 assert.equal(file.readUInt32BE(16)+'x'+file.readUInt32BE(20),icon.sizes)
}
const weeks=require('../content/liveops.json')
assert.equal(weeks.length,52)
assert.equal(weeks.filter(w=>w.mega).length,4)
const ids=new Set()
for(const [i,w] of weeks.entries()){
 assert.equal(w.week,i+1)
 for(const sku of [w.bundle,w.newSku]){
 assert.ok(sku.id&&!ids.has(sku.id));ids.add(sku.id)
 assert.ok(Number.isInteger(sku.agorot)&&sku.agorot>=0)
 }
}
const scope='https://example.test/nightwatch/',events={},files=new Map()
const cache={addAll:async urls=>urls.forEach(url=>files.set(url,read(url.slice(scope.length)))),match:async url=>files.get(url)}
const caches={open:async()=>cache,keys:async()=>['foreign-cache'],delete:async()=>assert.fail('unrelated cache removed')}
vm.runInNewContext(read('sw.js').toString(),{URL,self:{registration:{scope},addEventListener:(k,v)=>events[k]=v},caches})
async function test(){
 for(const name of ['install','activate']){
 let job
 events[name]({waitUntil:p=>job=p})
 await job
 }
 const get=(path,method='GET')=>{
 let out
 events.fetch({request:{url:scope+path,method},respondWith:r=>out=r})
 return out
 }
 assert.deepEqual(await get(''),read('index.html'))
 for(const f of fs.readdirSync('web').filter(f=>!['sw.js','faces.webp'].includes(f)))assert.deepEqual(await get(f),read(f))
 assert.equal(get('api/account'),undefined)
 assert.equal(get('app.js','POST'),undefined)
 console.log('PWA assets, offline handler simulation and 52 weeks OK')
}
test().catch(err=>{console.error(err);process.exitCode=1})
