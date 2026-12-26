const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webmanifest:'application/manifest+json',webp:'image/webp',png:'image/png'}
const port=Number(process.env.PORT||8080)
http.createServer((req,res)=>{
 const url=req.url.split('?')[0],file=url==='/'?'index.html':url.slice(1)
 const type=types[file.split('.').pop()]
 if(!/^[\w-]+\.[a-z]+$/.test(file)||!type)return res.writeHead(404).end()
 fs.readFile(path.join(__dirname,'web',file),(err,bytes)=>{
 if(err)return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}).end(bytes)
 })
}).listen(port,'127.0.0.1',()=>console.log('Nightwatch http://127.0.0.1:'+port))
