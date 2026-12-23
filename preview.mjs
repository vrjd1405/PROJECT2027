import http from 'node:http'
import app from './dist/server/index.js'
http.createServer(async(req,res)=>{
if(req.url==='/mobile-test'){res.setHeader('Content-Type','text/html');res.end('<iframe width="375" height="820" src="/"></iframe>');return}
const result=await app.fetch(new Request('http://localhost'+req.url),{})
res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()))
}).listen(Number(process.argv[process.argv.indexOf('--port')+1])||3000,'127.0.0.1')
