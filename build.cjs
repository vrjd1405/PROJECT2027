const fs=require('fs'),assets={}
for(const file of fs.readdirSync('web')) assets['/'+file]=fs.readFileSync('web/'+file,'utf8')
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('worker.mjs','utf8'))
