const test=require('node:test'),assert=require('node:assert/strict'),server=require('./server')
test('Pendaftaran, login, cookie, sesi, dan logout',async t=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 t.after(()=>server.close())
 const url='http://127.0.0.1:'+server.address().port
 const account={nama:'Dina',email:'Dina@Example.com',password:'kata sandi uji coba'}
 async function request(path,code,body,cookie='',extra={}){
  const r=await fetch(url+'/api'+path,{method:body?'POST':'GET',
   headers:{'Content-Type':'application/json',cookie,...extra},body:body?JSON.stringify(body):undefined})
  assert.equal(r.status,code,path)
  const data=await r.json()
  assert.doesNotMatch(JSON.stringify(data),/password|salt|hash|kata sandi uji coba/)
  return {data,header:r.headers.get('set-cookie')}
 }
 const reg='/auth/register',login='/auth/login',sess='/auth/session'
 for(const path of ['','/barang','/pinjam','/peminjam/1'])await request(path,401)
 await request('/barang',401,{nama:'Tes'})
 await request(reg,400,{...account,email:'tidak-valid'})
 await request(reg,400,{...account,password:'pendek'})
 await request(reg,400,{...account,nama:'   '})
 await request(reg,403,account,'',{origin:'https://other.example'})
 await request(reg,201,account)
 await request(reg,409,{...account,email:'  dina@example.com '})
 await request(login,401,{...account,password:'salah'})
 await request(login,401,{...account,email:'lain@example.com'})
 const {header,data}=await request(login,200,{...account,email:'dina@example.com'})
 assert.match(header,/HttpOnly; SameSite=Strict/)
 const cookie=header.split(';')[0]
 assert.deepEqual(data.user,{nama:'Dina',email:'dina@example.com'})
 assert.deepEqual((await request(sess,200,null,cookie)).data,data)
 await request('/barang',200,null,cookie)
 await request('/barang',401,null,'pk_session=palsu')
 const rotated=(await request(login,200,account,cookie)).header.split(';')[0]
 assert.notEqual(rotated,cookie)
 await request('/barang',401,null,cookie)
 assert.match((await request('/auth/logout',200,{},rotated)).header,/Max-Age=0/)
 await request('',401,null,rotated)
 assert.equal((await request(sess,200,null,rotated)).data.user,null)
})
