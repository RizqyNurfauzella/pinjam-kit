const { auth, session } = require('./auth')
const http=require('node:http'), fs=require('node:fs'),path=require('node:path')
const db={barang:[{id:1,nama:'Proyektor Epson'},{id:2,nama:'Kamera Sony'},{id:3,nama:'Tripod'}],peminjam:[{id:1,nama:'Dina'},{id:2,nama:'Arif'}],pinjam:[{id:1,barang:2,peminjam:1,status:'Dipinjam'}]}
let seq=10
const server=http.createServer(async(req,res)=>{
 const send=(code,x)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(x))}
 try{
 const url=req.url.split('?')[0], m=req.method
 console.log(m,url)
 if(['/','/index.html','/tim.html','/app.js','/style.css'].includes(url)){
 const file=url==='/'?'index.html':url.slice(1)
 res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html'})[file.split('.').pop()]+'; charset=utf-8')
 return res.end(fs.readFileSync(path.join(__dirname,'../frontend',file)))
 }
 res.setHeader('Cache-Control','no-store')
 if(m!=='GET'){
   if(req.headers['sec-fetch-site']==='cross-site' ||
      (req.headers.origin && new URL(req.headers.origin).host!==req.headers.host))
     return send(403,{error:'Asal permintaan tidak diizinkan.'})
   if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))
     return send(415,{error:'Gunakan JSON.'})
 }
 const isAuth=url.startsWith('/api/auth/')
 if(!isAuth&&!session(req).user)return send(401,{error:'Silakan masuk kembali.'})
 let raw='';req.setEncoding('utf8')
 for await(const part of req){raw+=part;if(raw.length>4096)return send(413,{error:'Data terlalu besar'})}
 const data=raw?JSON.parse(raw):{}
 if(isAuth)return await auth(req,res,url,data,send)
 if(url==='/api'&&m==='GET')return send(200,db)
 const match=url.match(/^\/api\/(barang|peminjam|pinjam)(?:\/(\d+))?$/)
 if(!match)return send(404,{error:'Alamat tidak ditemukan'})
 const [,key,n]=match, list=db[key],id=Number(n),i=list.findIndex(t=>t.id===id)
 if(n&&i<0)return send(404,{error:'Data tidak ditemukan'})
 if(m==='GET')return send(200,n?list[i]:list)
 if(n&&m==='DELETE'){
 if(key!=='pinjam'&&db.pinjam.some(t=>t[key]===id))return send(409,{error:'Masih tercatat dalam transaksi.'})
 return send(200,list.splice(i,1)[0])
 }
 if(!(n?m==='PUT':m==='POST'))return send(405,{error:'Metode tidak sesuai'})
 const row={id:n?id:seq++}
 if(key==='pinjam'){
 for(const k of ['barang','peminjam']){
 row[k]=Number(data[k])
 if(!db[k].some(t=>t.id===row[k]))return send(400,{error:'Pilih barang dan peminjam.'})
 }
 if(!['Dipinjam','Kembali'].includes(data.status))return send(400,{error:'Status salah'})
 row.status=data.status
 if(row.status==='Dipinjam'&&list.some(t=>t.barang===row.barang&&t.status===row.status&&t.id!==id))return send(409,{error:'Barang masih dipinjam.'})
 }else{
 if(typeof data.nama!=='string'||!data.nama.trim()||data.nama.length>60)return send(400,{error:'Nama wajib diisi, maksimal 60 karakter.'})
 row.nama=data.nama.trim()
 }
 if(n)list[i]=row;else list.push(row)
 send(n?200:201,row)
 }catch{send(400,{error:'Periksa format data.'})}
})
if(require.main===module)server.listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1')
module.exports=server
