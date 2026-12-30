const FM={
db:null,
open(){return new Promise((ok,no)=>{const r=indexedDB.open('kirana',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'path'});r.onsuccess=()=>ok(FM.db=r.result);r.onerror=()=>no(r.error)})},
tx(mode,fn){return new Promise((ok,no)=>{const t=FM.db.transaction('f',mode),r=fn(t.objectStore('f'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(Error('Penyimpanan gagal atau penuh.'))})},
all(){return FM.tx('readonly',s=>s.getAll())},
put(path,blob){return FM.tx('readwrite',s=>s.put({path,blob,date:Date.now()}))},
del(path){return FM.tx('readwrite',s=>s.delete(path))},
async add(path,blob){const set=new Set((await FM.all()).map(f=>f.path));const p=Z.unique(Z.safe(path),set);await FM.put(p,blob);return p},
native(){return window.Capacitor?.isNativePlatform?.()?Capacitor.Plugins:null},
async nativeWrite(path,blob,directory){const F=FM.native().Filesystem,step=786432;let o=0;do{const data=await new Promise(ok=>{const r=new FileReader;r.onload=()=>ok(r.result.split(',')[1]||'');r.readAsDataURL(blob.slice(o,o+step))});
 await F[o?'appendFile':'writeFile']({path,data,directory,...(o?{}:{recursive:true})});o+=step}while(o<blob.size);return(await F.getUri({path,directory})).uri},
async save(name,blob){if(FM.native()){await FM.nativeWrite('KiranaZip/'+name,blob,'DOCUMENTS');return'Disimpan di Documents/KiranaZip'}
 if(window.showSaveFilePicker){const h=await showSaveFilePicker({suggestedName:name}),w=await h.createWritable();await w.write(blob);await w.close();return'File tersimpan'}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return'Unduhan dimulai'},
async share(name,blob){const P=FM.native();if(P){const url=await FM.nativeWrite(name,blob,'CACHE');return P.Share.share({title:name,files:[url]})}
 const files=[new File([blob],name,{type:blob.type})];if(!navigator.canShare?.({files}))throw Error('Browser ini tidak mendukung berbagi file ini. Gunakan Simpan.');await navigator.share({files})}
};
