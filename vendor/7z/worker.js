importScripts('7zz.umd.js');
onmessage=async({data:{files,level,password}})=>{let log='';try{
 const sz=await SevenZip({print:t=>log+=t+'\n',printErr:t=>log+=t+'\n'}),FS=sz.FS;FS.mkdir('/in');
 let n=0;for(const f of files){const parts=f.path.split('/');let d='/in';for(const x of parts.slice(0,-1)){d+='/'+x;try{FS.mkdir(d)}catch{}}
  FS.writeFile('/in/'+f.path,new Uint8Array(await f.blob.arrayBuffer()));postMessage({progress:++n/files.length*.5})}
 FS.chdir('/in');sz.callMain(['a','-t7z','-mx='+level,...(password?['-p'+password,'-mhe=on']:[]),'/out.7z','.']);
 if(!log.includes('Everything is Ok'))throw Error('7-Zip gagal');
 postMessage({blob:new Blob([FS.readFile('/out.7z')],{type:'application/x-7z-compressed'})})}
catch(e){postMessage({error:'Gagal membuat 7Z. File mungkin terlalu besar untuk memori HP.'})}};
