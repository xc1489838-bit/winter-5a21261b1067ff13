(async()=>{try{
const encoded=new URLSearchParams(location.hash.slice(1)).get('k');if(!encoded)throw Error('missing key');
const raw=Uint8Array.from(atob(encoded.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
await Promise.all([1,2].map(async i=>{
const res=await fetch('./letter'+i+'.bin');if(!res.ok)throw Error('missing page');
const data=new Uint8Array(await res.arrayBuffer());
const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12));
document.getElementById('page'+i).src=URL.createObjectURL(new Blob([plain],{type:'image/webp'}));
}));
}catch(e){document.getElementById('keyNotice').style.display='block';}})();
