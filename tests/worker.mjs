import handler from '../worker.mjs'
import assert from 'node:assert/strict'
const db=new Map(),env={BUCKET:{get:k=>db.get(k),put(k,s,{onlyIf:c}){if(db.has(k)?db.get(k).etag!==c.etagMatches:!c.etagDoesNotMatch)return null
const obj={etag:String(db.size+1),json:()=>JSON.parse(s)};db.set(k,obj);return obj}}}
const call=(user,body)=>handler.fetch(new Request('https://demo.test/api/backup',{headers:{Origin:'https://demo.test','Content-Type':'application/json',...(user?{'oai-authenticated-user-id':user}:{})},method:body?'PUT':'GET',body:body?JSON.stringify(body):undefined}),env)
const payload={revision:null,data:{days:{},weeks:{},habits:[],goals:[]}}
assert.equal((await call()).status,401)
assert.equal((await call('A',payload)).status,200)
assert.equal((await call('A',payload)).status,409)
assert.equal((await(await call('B')).json()).data,null)
assert.deepEqual((await(await call('A')).json()).data,payload.data)
console.log('User isolation, stale write and read tests passed')
