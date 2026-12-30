const Z={
safe(p){const a=p.replace(/\\/g,'/').split('/').filter(x=>x&&x!=='.');if(a.includes('..')||/^[a-z]:/i.test(a[0]||''))throw Error('Path berbahaya ditolak: '+p);return a.map(x=>x.replace(/[<>:"|?*\x00-\x1f]/g,'_')).join('/')},
unique(n,set){let r=n,i=1;const m=n.match(/^(.*?)(\.[^./]*)?$/);while(set.has(r))r=`${m[1]} (${i++})${m[2]||''}`;set.add(r);return r},
paused:false,
async wait(){while(Z.paused)await new Promise(r=>setTimeout(r,200))},
async sevenZ(files,level,progress,password){
 if(files.reduce((s,f)=>s+f.blob.size,0)>5e8)throw Error('7Z maksimal 500 MB. Gunakan ZIP untuk file lebih besar.');
 const names=new Set,list=files.map(f=>({path:Z.unique(Z.safe(f.path),names),blob:f.blob})),w=new Worker('vendor/7z/worker.js');
 try{return await new Promise((ok,no)=>{w.onerror=()=>no(Error('Mesin 7Z gagal dimuat.'));w.onmessage=({data:d})=>{if(d.progress)progress(d.progress);else if(d.error)no(Error(d.error));else{progress(1);ok(d.blob)}};w.postMessage({files:list,level:level===6?5:level,password})})}finally{w.terminate()}},
async tgz(files,level,progress){
 const out=[],g=new fflate.Gzip({level},d=>out.push(new Blob([d]))),te=new TextEncoder,names=new Set,total=files.reduce((s,f)=>s+f.blob.size,0);let done=0;
 if(total>2e9)throw Error('Terlalu besar: maksimal 2 GB.');
 for(const f of files){const name=te.encode(Z.unique(Z.safe(f.path),names));if(name.length>100)throw Error('Nama terlalu panjang untuk TAR: '+f.path);
  const h=new Uint8Array(512),put=(s,o)=>h.set(te.encode(s),o),oct=(n,l)=>n.toString(8).padStart(l,'0');
  h.set(name);put('0000644',100);put(oct(f.blob.size,11),124);put(oct(Date.now()/1000|0,11),136);put('        ',148);put('0',156);put('ustar',257);put('00',263);put(oct(h.reduce((a,b)=>a+b),6)+'\0 ',148);g.push(h);
  for(let o=0;o<f.blob.size;o+=524288){await Z.wait();const d=new Uint8Array(await f.blob.slice(o,o+524288).arrayBuffer());g.push(d);done+=d.length;progress(done/total);await new Promise(r=>setTimeout(r))}
  g.push(new Uint8Array((512-f.blob.size%512)%512))}
 g.push(new Uint8Array(1024),true);progress(1);return new Blob(out,{type:'application/gzip'})},
async create(files,level,progress,password){
 const total=files.reduce((s,f)=>s+f.blob.size,0);if(total>2e9)throw Error('Terlalu besar: maksimal 2 GB.');
 zip.configure({useWebWorkers:false,useCompressionStream:false});
 const w=new zip.ZipWriter(new zip.BlobWriter('application/zip')),names=new Set;let done=0;
 for(const f of files){let o=0;const readable=new ReadableStream({async pull(c){await Z.wait();if(o>=f.blob.size)return c.close();const d=new Uint8Array(await f.blob.slice(o,o+=524288).arrayBuffer());done+=d.length;progress(done/total);c.enqueue(d)}});
  await w.add(Z.unique(Z.safe(f.path),names),{readable,size:f.blob.size},{level,...(password?{password,encryptionStrength:3}:{})})}
 const out=await w.close();progress(1);return out},
async open(file,lim){
 if(file.size>lim.mb*1048576)throw Error('Arsip melebihi batas ukuran di Pengaturan.');
 const n=file.name.toLowerCase();
 if(/\.(rar|7z)$/.test(n))return Z.other(file,lim);
 if(!/\.(gz|tgz|tar)$/.test(n))return Z.zip(file,lim);
 let u=new Uint8Array(await file.arrayBuffer());const list=[];let sum=0;
 const check=s=>{sum+=s;if(sum>lim.mb*1048576||list.length>=lim.count)throw Error('Isi arsip melebihi batas (perlindungan ZIP bomb). Ubah di Pengaturan bila arsip tepercaya.')};
 try{
  if(u[0]===31&&u[1]===139){const chunks=[];const g=new fflate.Gunzip(d=>{check(d.length);chunks.push(d)});for(let o=0;o<u.length;o+=16384)g.push(u.subarray(o,o+16384),o+16384>=u.length);
   u=new Uint8Array(await new Blob(chunks).arrayBuffer());
   if(!/\.(tgz|tar\.gz)$/.test(n))return[{name:file.name.replace(/\.gz$/i,''),size:u.length,get:()=>u}];sum=0}
  if(/\.(tar|tgz|tar\.gz)$/.test(n)){const td=new TextDecoder,str=(o,l)=>td.decode(u.subarray(o,o+l)).split('\0')[0];
   for(let o=0;o+512<=u.length&&u[o];){const size=parseInt(str(o+124,12),8),type=str(o+156,1),pre=str(o+345,155);if(!(size>=0)||o+512+size>u.length)throw Error('TAR rusak.');
    if(type===''||type==='0'){check(size);const s=o+512;list.push({name:(pre?pre+'/':'')+str(o,100),size,get:()=>u.slice(s,s+size)})}o+=512+Math.ceil(size/512)*512}
   return list}
  throw Error('x')}
 catch(e){throw Error(/batas|TAR/.test(e.message)?e.message:'Arsip rusak atau tidak didukung.')}},
guard(list,lim){if(list.length>lim.count||list.reduce((s,f)=>s+f.size,0)>lim.mb*1048576)throw Error('Isi arsip melebihi batas (perlindungan ZIP bomb). Ubah di Pengaturan bila arsip tepercaya.');return list},
async zip(file,lim){zip.configure({useWebWorkers:false});let es;try{es=(await new zip.ZipReader(new zip.BlobReader(file)).getEntries()).filter(e=>!e.directory)}catch{throw Error('Arsip ZIP rusak atau tidak didukung.')}
 const password=es.some(e=>e.encrypted)?prompt('Password arsip')||'':undefined;
 return Z.guard(es.map(e=>({name:e.filename,size:e.uncompressedSize,get:async()=>{const c=[];let n=0;
  try{await e.getData(new WritableStream({write(d){n+=d.length;if(n>e.uncompressedSize)throw Error('ukuran');c.push(new Blob([d]))}}),{password,checkSignature:true})}
  catch{throw Error('Gagal mengekstrak '+e.filename+': password salah atau file rusak.')}return new Blob(c)}})),lim)},
async other(file,lim){const{Archive}=await import('./vendor/libarchive/libarchive.js');Archive.init({workerUrl:'vendor/libarchive/worker-bundle.js'});
 try{const a=await Archive.open(file);if(await a.hasEncryptedData())await a.usePassword(prompt('Password arsip')||'');
  return Z.guard((await a.getFilesArray()).map(x=>({name:x.path+x.file.name,size:x.file.size,get:()=>x.file.extract()})),lim)}
 catch(e){throw Error(/batas/.test(e.message)?e.message:'RAR/7Z gagal dibuka: rusak, password salah, atau variasi tidak didukung.')}}
};
