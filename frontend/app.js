const $=s=>document.querySelector(s),form=$('#edit')
let key='pinjam',db,current=null
async function api(route='',method='GET',data){
 const r=await fetch('/api'+route,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(r.status===401&&!route.startsWith('/auth/')) signedOut('Sesi berakhir. Silakan masuk kembali.')
 if(!r.headers.get('content-type')?.includes('application/json')) throw Error('Server PinjamKit belum terhubung.')
 const v=await r.json()
 if(!r.ok)throw Error(v.error)
 return v
}
function add(parent,tag,text,click){
 const e=document.createElement(tag);e.textContent=text
 if(click)e.onclick=click
 parent.append(e);return e
}
function render(item){
 current=item?.id;form.replaceChildren();$('#rows').replaceChildren();$('#msg').textContent=''
 const active=db.pinjam.filter(x=>x.status==='Dipinjam').length
 $('#cards').innerHTML='<div>Unit tersedia<strong>'+(db.barang.length-active)+'</strong></div><div>Sedang dipinjam<strong>'+active+'</strong></div><div>Peminjam terdaftar<strong>'+db.peminjam.length+'</strong></div>'
 document.querySelectorAll('nav button').forEach(b=>{b.className=b.dataset.k===key?'active':'';b.onclick=()=>{key=b.dataset.k;render()}})
 if(key==='pinjam'){
 for(const k of ['barang','peminjam','status']){
 const s=add(form,'select','');s.name=k;s.setAttribute('aria-label',k);s.required=true
 for(const o of k==='status'?['Dipinjam','Kembali']:db[k])add(s,'option',o.nama||o).value=o.id||o
 if(item)s.value=item[k]
 }
 }else{const input=add(form,'input','');input.name='nama';input.placeholder='Nama '+key;input.value=item?.nama||'';input.maxLength=60;input.required=true}
 add(form,'button',item?'Simpan':'+ Tambah')
 if(item)add(form,'button','Batal',()=>render()).type='button'
 if(!db[key].length)add($('#rows'),'p','Belum ada data.')
 for(const row of db[key]){
 const line=add($('#rows'),'div','');line.className='row'
 for(const field of key==='pinjam'?['barang','peminjam','status']:['nama'])add(line,'span',db[field]?.find(x=>x.id===row[field])?.nama??row[field])
 add(line,'button','Ubah',()=>render(row))
 add(line,'button','Hapus',()=>{if(confirm('Hapus catatan ini?'))save('DELETE',row.id)})
 }
}
async function save(method,id,data){
 try{if(!db)throw Error('API belum terhubung.')
 await api('/'+key+(id?'/'+id:''),method,data);db=await api();render()}
 catch(e){$('#msg').textContent=e.message}
}
form.onsubmit=e=>{e.preventDefault();save(current?'PUT':'POST',current,Object.fromEntries(new FormData(form)))}

const authForm=$('#auth'), password=$('#password'), repeat=$('#repeat')
let signup=false
function showPasswords(){
 password.type=repeat.type=$('#reveal').checked?'text':'password'
}
$('#reveal').onchange=showPasswords
function changeMode(register, message=''){
 signup=register
 authForm.hidden=$('#switch').hidden=false
 $('#retry').hidden=true
 $('#title').textContent=signup?'Daftar akun petugas':'Masuk ke PinjamKit'
 $('#intro').textContent=signup?'Gunakan kata sandi minimal 12 karakter.':'Kelola peminjaman alat laboratorium dari satu tempat.'
 $('#nameLabel').hidden=$('#confirmLabel').hidden=!signup
 for(const input of [$('#fullName'),repeat]){
   input.disabled=!signup
   input.required=signup
   input.value=''
 }
 password.value=''
 password.minLength=signup?12:1
 password.autocomplete=signup?'new-password':'current-password'
 $('#reveal').checked=false
 showPasswords()
 $('#submitAuth').textContent=signup?'Buat akun':'Masuk'
 $('#switch').textContent=signup?'Sudah punya akun? Masuk':'Belum punya akun? Daftar'
 $('#notice').textContent=message
}
$('#switch').onclick=()=>{
 changeMode(!signup)
 $(signup?'#fullName':'#email').focus()
}
function signedOut(message=''){
 db=null;current=null;key='pinjam'
 $('#dashboard').hidden=true
 for(const node of [form,$('#rows'),$('#identity'),$('#cards'),$('#msg')]) node.replaceChildren()
 $('#access').hidden=false
 authForm.reset()
 changeMode(false,message)
}
async function dashboard(user){
 db=await api()
 render()
 $('#identity').textContent='Petugas • '+user.nama
 $('#mode').textContent='Terhubung ke API • Data latihan direset saat server dimulai ulang.'
 authForm.reset()
 $('#access').hidden=true
 $('#dashboard').hidden=false
}
authForm.onsubmit=async e=>{
 e.preventDefault()
 if(signup&&password.value!==repeat.value){
   $('#notice').textContent='Kedua kata sandi belum sama.'
   repeat.focus()
   return
 }
 $('#switch').disabled=$('#submitAuth').disabled=true
 $('#notice').textContent='Sedang memproses…'
 try{
   const data=Object.fromEntries(new FormData(authForm))
   if(signup){
     const result=await api('/auth/register','POST',data)
     changeMode(false,'Akun berhasil dibuat. Silakan masuk.')
     $('#email').value=result.email
     password.focus()
   }else{
     const result=await api('/auth/login','POST',data)
     await dashboard(result.user)
   }
 }catch(err){
   $('#notice').textContent=err instanceof TypeError?'Koneksi gagal. Coba lagi.':err.message
 }finally{
   $('#switch').disabled=$('#submitAuth').disabled=false
 }
}
$('#logout').onclick=async()=>{
 try{
   await api('/auth/logout','POST',{})
   signedOut('Kamu sudah keluar.')
 }catch{
   $('#msg').textContent='Gagal mengakhiri sesi. Coba lagi.'
 }
}
async function restore(){
 $("#preview").hidden=true
 try{
   const {user}=await api('/auth/session')
   if(user)await dashboard(user)
   else signedOut()
 }catch{
   signedOut()
   authForm.hidden=$('#switch').hidden=true
   $('#retry').hidden=false
   $("#preview").hidden=false
   $('#notice').textContent='API belum tersedia. Jalankan npm start dari folder PinjamKit, lalu buka alamat server.'
 }
}
$('#retry').onclick=restore
window.addEventListener('pageshow',e=>{if(e.persisted)restore()})
window.addEventListener('focus',()=>{if(!$('#dashboard').hidden)api('/auth/session').then(({user})=>{
 if(!user)signedOut('Silakan masuk kembali.')
 else if($('#identity').textContent!=='Petugas • '+user.nama)location.reload()
}).catch(()=>{})})
restore()
