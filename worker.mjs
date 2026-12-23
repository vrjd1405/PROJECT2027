export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname==='/'?'/index.html':url.pathname
 if(path!=='/api/backup'){
 if(!Object.hasOwn(assets,path))return new Response('Missing',{status:404})
 return new Response(assets[path],{headers:{'Content-Type':({css:'text/css',html:'text/html',js:'application/javascript',svg:'image/svg+xml',webmanifest:'application/manifest+json'})[path.split('.').pop()]+'; charset=utf-8','Cache-Control':'private, no-cache'}})
 }
 const user=req.headers.get('oai-authenticated-user-id'),reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}})
 if(!user)return reply({},401)
 const key='reports/'+encodeURIComponent(user)+'.json'
 if(req.method==='GET'){
 const file=await env.BUCKET.get(key)
 return reply(file?{revision:file.etag,data:await file.json()}:{revision:null,data:null})
 }
 if(req.method!=='PUT'||req.headers.get('Origin')!==url.origin||req.headers.get('content-type')!=='application/json')return reply({},403)
 const {revision,data}=await req.json()
 if(!data?.days||!data.weeks||!Array.isArray(data.habits)||!Array.isArray(data.goals))return reply({},400)
 const body=JSON.stringify(data)
 if(body.length>5000000)return reply({},413)
 const file=await env.BUCKET.put(key,body,{onlyIf:revision?{etagMatches:revision}:{etagDoesNotMatch:'*'}})
 return file?reply({revision:file.etag}):reply({},409)
}}
