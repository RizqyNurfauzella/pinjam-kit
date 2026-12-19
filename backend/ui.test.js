// Simulasi elemen yang digunakan app.js. HTTP menuju server asli di loopback.
const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const server=require('./server')
test('Alur formulir dengan API lokal',async t=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 t.after(()=>server.close())
 const src=f=>fs.readFileSync(path.join(__dirname,'../frontend',f),'utf8')
 const el={}
 function element(){return {value:'',hidden:false,children:[],focus(){},setAttribute(){},reset(){},
 append(x){this.children.push(x)},replaceChildren(){this.children=[]}}}
 for(const [,id] of src('index.html').matchAll(/id="([^"]+)"/g))el[id]=element()
 let cookie=''
 const context={
  document:{querySelector:s=>el[s.slice(1)],querySelectorAll:()=>[],createElement:element},
  window:{addEventListener(){}},
  FormData:class{constructor(){return [['email',el.email.value],['nama',el.fullName.value],['password',el.password.value]]}},
  fetch:async(url,opts)=>{
   opts.headers.cookie=cookie
   const r=await fetch('http://127.0.0.1:'+server.address().port+url,opts)
   if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
   return r
  }
 }
 await vm.runInNewContext(src('app.js'),{...context})
 assert.equal(el.dashboard.hidden,true)
 el.switch.onclick()
 assert.equal(el.fullName.disabled,false)
 const submit=()=>el.auth.onsubmit({preventDefault(){}})
 el.fullName.value='Petugas';el.email.value='abc@example.com'
 el.password.value='latihan lokal saja'
 await submit()
 assert.match(el.notice.textContent,/belum sama/)
 el.repeat.value=el.password.value
 await submit()
 assert.match(el.notice.textContent,/berhasil/)
 el.password.value='latihan lokal saja'
 await submit()
 assert.equal(el.dashboard.hidden,false)
 assert.match(el.identity.textContent,/Petugas/)
 await vm.runInNewContext(src('app.js'),{...context})
 assert.equal(el.dashboard.hidden,false)
 await el.logout.onclick()
 assert.equal(el.dashboard.hidden,true)
 assert.equal(el.rows.children.length,0)
})
