const vm=require('vm'),fs=require('fs'),assert=require('assert')
const events={},cache=new Map()
cache.addAll=async paths=>paths.forEach(p=>cache.set(p,p))
cache.match=p=>cache.get(p)
vm.runInNewContext(fs.readFileSync('web/sw.js','utf8'),{URL,self:{addEventListener:(k,v)=>events[k]=v,skipWaiting(){}},location:{origin:'https://example.com'},caches:{open:async()=>cache},fetch:async()=>{throw Error('offline')}})
;(async()=>{let ready;events.install({waitUntil:p=>ready=p});await ready
for(let path of ['/','/style.css','/app.js','/api/backup']){
let response;events.fetch({request:{method:'GET',url:'https://example.com'+path},respondWith:p=>response=p})
assert.equal(await response,path==='/api/backup'?undefined:path)}
console.log('Offline fallback and backup cache exclusion passed')})()
