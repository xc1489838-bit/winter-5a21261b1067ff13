(async()=>{try{
const encoded=new URLSearchParams(location.hash.slice(1)).get('k');if(!encoded)throw Error('missing key');
const raw=Uint8Array.from(atob(encoded.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
if(raw.length!==32)throw Error('invalid key');
const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
const res=await fetch('./letter.bin');if(!res.ok)throw Error('missing file');
const data=new Uint8Array(await res.arrayBuffer());
const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12));
const url=URL.createObjectURL(new Blob([plain],{type:'image/webp'}));
document.querySelectorAll('[data-encrypted-letter]').forEach(i=>i.src=url);
}catch(e){document.getElementById('keyNotice').style.display='block';}})();