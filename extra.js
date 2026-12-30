menu.splice(menu.length-1,0,['notes','📝','Catatan Kirana'],['info','📖','Info & Istilah'],['sync','🔄','Sinkron Gist']);
let notes=load('notes',[]),editing=null;
const base=show;
show=async function(p=page){await base(p);
 if(p==='notes'){const n=notes.find(x=>x.id===editing)||{title:'',text:''};
  V.innerHTML=`<h2>Catatan Kirana</h2><div class="card"><input id="nt" placeholder="Judul" value="${esc(n.title)}" style="width:100%"><textarea id="nx" rows="5" placeholder="Tulis catatan" style="width:100%">${esc(n.text)}</textarea><div class="bar">${btn('nsave','Simpan catatan','','go')}${editing?btn('nnew','Batal'):''}</div></div>${notes.map(x=>`<div class="card"><b>${esc(x.title)}</b><p style="white-space:pre-wrap">${esc(x.text)}</p><small>${new Date(x.date).toLocaleString('id')}</small><div class="bar">${btn('nedit','Ubah',x.id)}${btn('ndel','Hapus',x.id)}</div></div>`).join('')||'<p>Belum ada catatan.</p>'}`}
 if(p==='info')V.innerHTML='<h2>Info & Istilah</h2><div class="card"><p>KIRANA ZIP MASTER membantu membuat, membuka, dan mengelola arsip di perangkat Anda.</p></div>'+[
  ['Arsip','Satu file yang membungkus banyak file atau folder.'],['Kompresi','Mengecilkan ukuran data. Foto dan video biasanya hanya sedikit mengecil.'],['Ekstrak','Mengeluarkan isi arsip.'],['ZIP','Format paling umum dan didukung hampir semua perangkat.'],['RAR','Format milik RARLAB. Di aplikasi ini hanya bisa diekstrak.'],['7Z','Format 7-Zip, sering lebih kecil daripada ZIP tetapi butuh memori lebih besar.'],['TAR','Menggabungkan file tanpa kompresi.'],['GZ','Kompresi untuk satu file.'],['TAR.GZ / TGZ','TAR yang dikompres GZ, umum di Linux.'],['STORE, FAST, NORMAL, MAXIMUM','Tanpa kompresi, cepat, seimbang, dan paling kecil tetapi paling lama.'],['AES-256','Enkripsi untuk melindungi arsip berpassword. Password yang lupa tidak bisa dipulihkan.'],['ZIP bomb','Arsip kecil yang mengembang sangat besar untuk memenuhi penyimpanan.'],['Path traversal','Nama file jahat yang mencoba menulis di luar folder tujuan.'],['CRC','Kode pemeriksa untuk mendeteksi file rusak.'],['APK','File pemasang aplikasi Android.'],['Gist','Penyimpanan teks kecil di GitHub.']].map(x=>`<div class="card"><b>${x[0]}</b><br>${x[1]}</div>`).join('');
 if(p==='sync')V.innerHTML=`<h2>Sinkron GitHub Gist</h2><div class="card"><p>Yang disinkronkan hanya catatan, pengaturan, riwayat, dan favorit. File Anda tidak diunggah. Gist rahasia tetap bisa dibaca siapa pun yang punya tautannya, jadi jangan simpan password di catatan.</p><p>Token GitHub (izin <b>gist</b> saja)<br><input id="tok" type="password" value="${esc(load('tok',''))}" style="width:100%"></p><div class="bar">${btn('up2','Kirim ke Gist','','go')}${btn('down','Ambil dari Gist')}${btn('forget','Hapus token')}</div></div>`;
 if(p==='about')V.innerHTML=`<h2>Tentang</h2><div class="card"><img src="icons/icon-192.png" width="120" alt="Logo"><p><b>KIRANA ZIP MASTER</b><br>Versi ${VERSI}<br>Dibuat oleh KIRANA CANTIK<br>© KIRANA CANTIK</p><p>Kritik dan saran lewat WhatsApp:<br><a href="https://wa.me/6285604987866" target="_blank" rel="noopener">085604987866</a></p><p>Arsip diproses di perangkat Anda. Data dikirim ke GitHub hanya jika Anda menekan Kirim ke Gist.</p></div>`};
async function gh(path,opt={}){const t=$('#tok').value.trim();if(!t)throw Error('Isi token GitHub dulu.');keep('tok',t);
 const r=await fetch('https://api.github.com'+path,{...opt,cache:'no-store',headers:{Authorization:'Bearer '+t,Accept:'application/vnd.github+json'}});
 if(!r.ok)throw Error(r.status===401?'Token salah atau kedaluwarsa.':'GitHub menolak permintaan ('+r.status+').');return r.json()}
const FILE='kirana-data.json';
const findGist=async()=>(await gh('/gists?per_page=100')).find(g=>g.files[FILE]);
Object.assign(A,{
nsave:async()=>{const title=$('#nt').value.trim()||'Tanpa judul',text=$('#nx').value;notes=notes.filter(x=>x.id!==editing);notes.unshift({id:editing||String(Date.now()),title,text,date:Date.now()});keep('notes',notes);editing=null;await show()},
nedit:async id=>{editing=id;await show();scrollTo(0,0)},nnew:async()=>{editing=null;await show()},
ndel:async id=>{if(confirm('Hapus catatan ini?')){notes=notes.filter(x=>x.id!==id);keep('notes',notes);await show()}},
up2:async()=>{const g=await findGist(),files={[FILE]:{content:JSON.stringify({versi:VERSI,notes,set:S,hist:H,fav:[...fav]})}};
 await gh(g?'/gists/'+g.id:'/gists',{method:g?'PATCH':'POST',body:JSON.stringify({description:'Data KIRANA ZIP MASTER',public:false,files})});toast('Data terkirim ke Gist.')},
down:async()=>{const g=await findGist();if(!g)throw Error('Belum ada data di Gist.');const d=JSON.parse((await gh('/gists/'+g.id)).files[FILE].content);
 if(!confirm('Ganti data di perangkat ini dengan data dari Gist?'))return;
 keep('notes',(d.notes||[]).map(x=>({id:String(x.id),title:String(x.title),text:String(x.text),date:+x.date})));
 keep('set',{dark:!!d.set?.dark,color:/^#[0-9a-f]{6}$/i.test(d.set?.color)?d.set.color:'#e6127a',mb:+d.set?.mb||500,count:+d.set?.count||2000});
 keep('hist',(d.hist||[]).map(x=>({type:x.type==='Ekstrak'?'Ekstrak':'Kompresi',name:String(x.name),date:+x.date})));
 keep('fav',(d.fav||[]).map(String));location.reload()},
forget:async()=>{localStorage.removeItem('tok');await show()}});
document.querySelector('h1').insertAdjacentHTML('beforeend',` <small style="font-size:11px">v${VERSI}</small>`);
