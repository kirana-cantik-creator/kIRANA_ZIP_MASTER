const $=s=>document.querySelector(s),V=$('#v');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},keep=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const S=load('set',{dark:false,color:'#e6127a',mb:500,count:2000}),H=load('hist',[]),fav=new Set(load('fav',[]));
let picked=[],arc=[],arcName='',last=null,page='home',cwd='',q='',sort='name';
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const size=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
const icon=n=>/\.(png|jpe?g|gif|webp)$/i.test(n)?'🖼️':/\.(mp4|mkv|mov)$/i.test(n)?'🎬':/\.(mp3|wav|m4a|ogg)$/i.test(n)?'🎵':/\.pdf$/i.test(n)?'📕':/\.(docx?|txt)$/i.test(n)?'📄':/\.(zip|tar|gz|tgz|rar|7z)$/i.test(n)?'🗜️':'📦';
function toast(m){const t=$('#t');t.textContent=m;t.style.display='block';clearTimeout(toast.i);toast.i=setTimeout(()=>t.style.display='none',4000)}
function theme(){document.body.classList.toggle('dark',S.dark);document.documentElement.style.setProperty('--p',S.color)}
function log(type,name){H.unshift({type,name,date:Date.now()});H.length=Math.min(H.length,100);keep('hist',H)}
const btn=(a,t,i='',c='')=>`<button class="${c}" data-a="${a}" data-i="${esc(i)}">${t}</button>`;
const row=(n,sub,extra,i)=>`<div class="row">${i!=null?`<input type="checkbox" class="sel" value="${esc(i)}" aria-label="Pilih ${esc(n)}">`:''}<b>${icon(n)}</b><span>${esc(n)}<small>${sub}</small></span>${extra}</div>`;
const sel=()=>[...document.querySelectorAll('.sel:checked')].map(x=>x.value);
const menu=[['home','🏠','Beranda'],['make','➕','Buat ZIP'],['ext','📤','Ekstrak ZIP'],['ext','📂','Buka Arsip'],['all','🗂️','Semua File'],['files','📁','Folder'],['phone','📱','Penyimpanan HP'],['hist','🕘','Riwayat'],['fav','⭐','Favorit'],['set','⚙️','Pengaturan'],['about','ℹ️','Tentang']];
async function show(p=page){page=p;let h='';
 if(p==='home'||p==='more')h=`<div class="hero"><img src="icons/icon-512.png" alt="Maskot Kirana"><p>Selamat datang di KIRANA ZIP MASTER</p></div><div class="grid">${menu.slice(1).map(m=>`<button class="tile" data-a="go" data-i="${m[0]}"><b>${m[1]}</b>${m[2]}</button>`).join('')}</div>`;
 if(p==='make')h=`<h2>Buat ZIP</h2><div class="card">Pilih file<br><input type="file" id="in" multiple><br>Pilih folder (jika didukung)<br><input type="file" id="dir" webkitdirectory></div>${picked.map((f,i)=>row(f.path,size(f.blob.size),btn('drop','Hapus',i))).join('')}
  <div class="card">Format<br><select id="fmt"><option value="zip">ZIP</option><option value="tar.gz">TAR.GZ</option><option value="7z">7Z</option></select><br>Nama arsip<br><input id="name" value="Kirana.zip"><br>Kompresi<br><select id="lv"><option value="0">STORE</option><option value="1">FAST</option><option value="6" selected>NORMAL</option><option value="9">MAXIMUM</option></select>Password (opsional, AES-256)<br><input id="pw" type="password"><div class="bar">${btn('pause','Jeda / Lanjut')}${btn('make','Mulai membuat ZIP','','go')}</div><progress id="pg" value="0"></progress><p id="res"></p><div id="after" class="bar"></div></div>`;
 if(p==='ext')h=`<h2>Ekstrak dan buka arsip</h2><div class="card">ZIP, RAR, 7Z, TAR, GZ, TGZ.<br><input type="file" id="arc"></div>${arc.length?`<div class="bar">${btn('allsel','Pilih semua')}</div>`:''}${arc.map((f,i)=>row(f.name,size(f.size),'',i)).join('')}
  ${arc.length?`<div class="card">Tujuan<br><select id="to"><option value="app">Folder di aplikasi</option><option value="dev">${FM.native()?'Folder HP: /'+esc(dest??'Download'):window.showDirectoryPicker?'Folder perangkat':'Unduhan (tanpa struktur folder)'}</option></select> <input id="sub" value="${esc(arcName.replace(/\..*$/,''))}" aria-label="Nama folder"><div class="bar">${btn('pause','Jeda / Lanjut')}${btn('exsel','Ekstrak pilihan')}${btn('exall','Ekstrak semua','','go')}</div><progress id="pg" value="0"></progress></div>`:''}`;
 if(['files','all','fav'].includes(p)){let l=await FM.all();
  if(p==='fav')l=l.filter(f=>fav.has(f.path));
  l=l.filter(f=>f.path.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>sort==='size'?b.blob.size-a.blob.size:sort==='date'?b.date-a.date:a.path.localeCompare(b.path));
  const dirs=new Set;if(p==='files'&&!q){l=l.filter(f=>{if(!f.path.startsWith(cwd))return false;const r=f.path.slice(cwd.length);if(r.includes('/')){dirs.add(r.split('/')[0]);return false}return true})}
  h=`<h2>${p==='fav'?'Favorit':p==='all'?'Semua file':'Folder /'+esc(cwd)}</h2><div class="bar"><input id="q" placeholder="Cari file, lalu Enter" value="${esc(q)}"><select id="sort">${[['name','Nama'],['size','Ukuran'],['date','Tanggal']].map(o=>`<option value="${o[0]}" ${sort===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div>
  <div class="card">Impor file ke penyimpanan aplikasi<br><input type="file" id="imp" multiple></div><div class="bar">${p==='files'?btn('mkdir','Folder baru')+(cwd?btn('up','Naik'):''):''}${btn('zip','Jadikan ZIP')}${btn('copy','Salin')}${btn('move','Pindah')}${btn('del','Hapus')}</div>
  ${[...dirs].map(d=>`<div class="row"><b>📁</b><span>${esc(d)}</span>${btn('cd','Buka',d)}</div>`).join('')}${l.filter(f=>!f.path.endsWith('/.folder')).map(f=>row(f.path.slice(p==='files'&&!q?cwd.length:0),size(f.blob.size)+', '+new Date(f.date).toLocaleDateString('id'),btn('act','⋮',f.path)+btn('star',fav.has(f.path)?'★':'☆',f.path),f.path)).join('')||(dirs.size?'':'<p>Belum ada file. Impor file di atas.</p>')}`}
 if(p==='phone'){if(!FM.native())h='<h2>Penyimpanan HP</h2><p>Hanya tersedia di APK. Browser tidak bisa membaca seluruh isi HP.</p>';else{try{items=(await P().list({path:hp})).items}catch(e){items=[];toast(e.message)}
  items.sort((a,b)=>b.dir-a.dir||a.name.localeCompare(b.name));
  h=`<h2>/${esc(hp)}</h2><div class="bar">${btn('access','Izinkan akses')}${hp?btn('hpup','Naik'):''}${btn('dest','Jadikan folder tujuan')}${btn('hpzip','ZIP pilihan','','go')}</div>${items.map((x,i)=>x.dir?`<div class="row"><b>📁</b><span>${esc(x.name)}</span>${btn('hpcd','Buka',i)}</div>`:row(x.name,size(x.size),btn('hpopen','Buka arsip',i),i)).join('')}`}}
 if(p==='hist')h=`<h2>Riwayat</h2>${btn('clear','Hapus riwayat')}${H.map(x=>row(x.name,x.type+', '+new Date(x.date).toLocaleString('id'),'')).join('')||'<p>Belum ada riwayat.</p>'}`;
 if(p==='set')h=`<h2>Pengaturan</h2><div class="card"><label><input type="checkbox" data-s="dark" ${S.dark?'checked':''}> Mode gelap</label><p>Warna tema <input type="color" data-s="color" value="${S.color}"></p><p>Batas ukuran ekstraksi (MB) <input type="number" min="1" data-s="mb" value="${S.mb}"></p><p>Batas jumlah file <input type="number" min="1" data-s="count" value="${S.count}"></p></div>`;
 if(p==='about')h=`<h2>Tentang</h2><div class="card"><img src="icons/icon-192.png" width="120" alt="Logo"><p><b>KIRANA ZIP MASTER</b> 1.0<br>Developer: KIRANA CANTIK<br>© KIRANA CANTIK</p><p>Panduan: pilih Buat ZIP untuk mengompres, atau Ekstrak ZIP untuk membuka arsip. File diproses di perangkat Anda dan tidak diunggah. Browser hanya bisa mengakses file yang Anda pilih. </p></div>`;
 V.innerHTML=h;$('#n').innerHTML=[['home','🏠 Beranda'],['files','📁 File'],['hist','🕘 Riwayat'],['fav','⭐ Favorit'],['more','☰ Lainnya']].map(x=>btn('go',x[1],x[0],x[0]===page?'on':'')).join('')}
let hp='',dest=null,items=[];
const P=()=>{const p=FM.native()?.Penyimpanan;if(!p)throw Error('Hanya tersedia di APK.');return p};
async function hpRead(path,len){const parts=[];for(let o=0;o<len;){await Z.wait();const{data}=await P().read({path,offset:o});if(!data)break;const u=Uint8Array.from(atob(data),c=>c.charCodeAt(0));o+=u.length;parts.push(new Blob([u]))}return new Blob(parts)}
async function hpWrite(path,blob){const m=path.match(/^(.*?)(\.[^./]*)?$/);let p=path,k=1,o=0;while((await P().exists({path:p})).ok)p=`${m[1]} (${k++})${m[2]||''}`;
 do{const data=await new Promise(ok=>{const r=new FileReader;r.onload=()=>ok(r.result.split(',')[1]||'');r.readAsDataURL(blob.slice(o,o+786432))});await P().write({path:p,data,append:o>0});o+=786432}while(o<blob.size)}
async function extract(ids){if(!ids.length)throw Error('Pilih file dulu.');const to=$('#to').value,sub=Z.safe($('#sub').value)||'Ekstrak',seen=new Set;
 const root=to==='dev'&&!FM.native()&&window.showDirectoryPicker?await showDirectoryPicker({mode:'readwrite'}):null;let n=0;
 for(const i of ids){await Z.wait();const f=arc[i],path=Z.unique(sub+'/'+Z.safe(f.name),seen),blob=new Blob([await f.get()]);
  if(to==='app')await FM.add(path,blob);
  else if(FM.native())await hpWrite((dest??'Download')+'/'+path,blob);
  else if(root){const a=path.split('/');let name=a.pop(),d=root;for(const x of a)d=await d.getDirectoryHandle(x,{create:true});const m=name.match(/^(.*?)(\.[^.]*)?$/);let k=1;while(await d.getFileHandle(name).then(()=>1,e=>e.name!=='NotFoundError'))name=`${m[1]} (${k++})${m[2]||''}`;const w=await(await d.getFileHandle(name,{create:true})).createWritable();await w.write(blob);await w.close()}
  else await FM.save(path.split('/').pop(),blob);
  $('#pg').value=++n/ids.length;await new Promise(r=>setTimeout(r))}
 log('Ekstrak',arcName);toast(n+' file selesai diproses.')}
const A={
access:async()=>{await P().access();await show()},hpcd:async i=>{hp+=items[i].name+'/';await show()},hpup:async()=>{hp=hp.replace(/[^/]+\/$/,'');await show()},
dest:()=>{dest=hp.replace(/\/$/,'');toast('Folder tujuan: /'+dest)},
hpopen:async i=>{const x=items[i];await openArc(new File([await hpRead(hp+x.name,x.size)],x.name))},
hpzip:async()=>{const s=sel();if(!s.length)throw Error('Pilih file dulu.');picked=[];for(const i of s){const x=items[i];picked.push({path:x.name,blob:await hpRead(hp+x.name,x.size)})}await show('make')},
go:async i=>{q='';await show(i)},drop:async i=>{picked.splice(i,1);await show()},
make:async()=>{if(!picked.length)throw Error('Pilih file dulu.');let name=$('#name').value.trim().replace(/[\/\\]/g,'_')||'Kirana';const fmt=$('#fmt').value;name=name.replace(/\.(zip|tar\.gz|7z)$/i,'')+'.'+fmt;if(fmt==='tar.gz'&&$('#pw').value)throw Error('TAR.GZ tidak mendukung password.');
 const before=picked.reduce((s,f)=>s+f.blob.size,0),blob=await Z[{zip:'create','tar.gz':'tgz','7z':'sevenZ'}[fmt]](picked,+$('#lv').value,v=>$('#pg').value=v,$('#pw').value);last={name,blob};log('Kompresi',name);
 $('#res').textContent=`Arsip siap. Sebelum ${size(before)}, sesudah ${size(blob.size)}, ${blob.size<before?'hemat '+Math.round((1-blob.size/before)*100)+'%':'tidak ada penghematan'}.`;
 $('#after').innerHTML=btn('save','Simpan','','go')+btn('share','Bagikan')+btn('store','Simpan di aplikasi')},
save:async()=>{if(FM.native()&&dest!=null){await hpWrite((dest?dest+'/':'')+last.name,last.blob);toast('Disimpan di /'+dest)}else toast(await FM.save(last.name,last.blob))},share:()=>FM.share(last.name,last.blob),store:async()=>{await FM.add(last.name,last.blob);toast('Tersimpan di aplikasi.')},
allsel:()=>document.querySelectorAll('.sel').forEach(x=>x.checked=true),exsel:()=>extract(sel()),exall:()=>extract(arc.map((_,i)=>i)),
cd:async d=>{cwd+=d+'/';await show()},up:async()=>{cwd=cwd.replace(/[^/]+\/$/,'');await show()},
mkdir:async()=>{const n=prompt('Nama folder');if(n){await FM.put(cwd+Z.safe(n)+'/.folder',new Blob);await show()}},
star:async p=>{fav.has(p)?fav.delete(p):fav.add(p);keep('fav',[...fav]);await show()},
act:async p=>{const f=(await FM.all()).find(x=>x.path===p),name=p.split('/').pop(),c=prompt('1 Ganti nama\n2 Bagikan\n3 Simpan ke perangkat\n4 Buka arsip');
 if(c==='1'){const n=prompt('Nama baru',name);if(n&&n!==name){await FM.add(p.slice(0,-name.length)+n.replace(/[\/\\]/g,'_'),f.blob);await FM.del(p);await show()}}
 if(c==='2')await FM.share(name,f.blob);if(c==='3')toast(await FM.save(name,f.blob));if(c==='4'){await openArc(new File([f.blob],name))}},
copy:()=>transfer(false),move:()=>transfer(true),
del:async()=>{const s=sel();if(s.length&&confirm(`Hapus ${s.length} file?`)){for(const p of s)await FM.del(p);await show()}},
zip:async()=>{const s=sel();if(!s.length)throw Error('Pilih file dulu.');picked=(await FM.all()).filter(f=>s.includes(f.path));await show('make')},
clear:async()=>{if(confirm('Hapus semua riwayat?')){H.length=0;keep('hist',H);await show()}}};
async function transfer(move){const s=sel();if(!s.length)throw Error('Pilih file dulu.');let d=prompt('Folder tujuan (kosong = folder utama)');if(d===null)return;d=Z.safe(d);
 for(const f of(await FM.all()).filter(x=>s.includes(x.path))){const to=(d?d+'/':'')+f.path.split('/').pop();if(move&&to===f.path)continue;await FM.add(to,f.blob);if(move)await FM.del(f.path)}await show()}
async function openArc(f){arc=[];arc=await Z.open(f,S);arcName=f.name;await show('ext')}
let busy=false;
async function run(fn){if(busy)return toast('Tunggu, proses masih berjalan.');busy=true;try{await fn()}catch(e){if(e.name!=='AbortError')toast(e.message||'Terjadi kesalahan.')}busy=false}
document.onclick=e=>{const b=e.target.closest('[data-a]');if(b){if(b.dataset.a==='pause'){Z.paused=busy&&!Z.paused;toast(Z.paused?'Dijeda':busy?'Dilanjutkan':'Tidak ada proses');return}run(()=>A[b.dataset.a](b.dataset.i))}};
document.onchange=e=>{const t=e.target;run(async()=>{
 if(t.id==='in'||t.id==='dir'){picked.push(...[...t.files].map(f=>({path:f.webkitRelativePath||f.name,blob:f})));await show()}
 if(t.id==='arc'&&t.files[0])await openArc(t.files[0]);
 if(t.id==='imp'){for(const f of t.files)await FM.add((page==='files'?cwd:'')+f.name,f);await show()}
 if(t.id==='q'){q=t.value;await show()}if(t.id==='sort'){sort=t.value;await show()}
 if(t.dataset.s){const k=t.dataset.s;S[k]=k==='dark'?t.checked:k==='color'||k==='lang'?t.value:Math.max(1,+t.value);keep('set',S);theme();await show()}})};
theme();run(async()=>{await FM.open();await show()});
if('serviceWorker'in navigator&&!FM.native())navigator.serviceWorker.register('sw.js');
