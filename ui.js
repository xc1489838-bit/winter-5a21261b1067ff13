(() => {
const el=id=>document.getElementById(id),scene=document.querySelector('a-scene');
let starting=false,timeout;
function fail(message){if(!starting)return;starting=false;clearTimeout(timeout);el('intro').style.display='grid';el('start').disabled=false;el('error').textContent=message}
scene.addEventListener('arError',()=>fail('无法使用摄像头。请检查浏览器相机权限，并通过 HTTPS 打开网页。也可以先使用无需相机预览。'));
scene.addEventListener('arReady',()=>{starting=false;clearTimeout(timeout);el('intro').style.display='none';el('start').disabled=false});
el('start').onclick=async()=>{
 if(starting)return;
 if(!window.isSecureContext||!navigator.mediaDevices){el('error').textContent='请通过 HTTPS 或 localhost 打开网页。';return}
 starting=true;el('start').disabled=true;el('error').textContent='正在启动相机…';
 timeout=setTimeout(()=>fail('相机启动超时，请检查权限后重试。'),15000);
 try{if(!scene.hasLoaded)await new Promise(r=>scene.addEventListener('loaded',r,{once:true}));scene.systems['mindar-image-system'].start()}catch(e){fail('启动失败：'+e.message)}
};
el('closed').addEventListener('click',()=>{if(seen&&!opened)el('unwrap').click()}); el('previewBtn').onclick=()=>{el('preview').style.display='block';el('intro').style.display='none';el('previewEnv').src='./sealed.png';el('previewEnv').style.display='inline-block';el('previewLetter').style.display='none';el('previewHint').textContent='河狸递来了圣诞信，点击信封打开'};
el('previewEnv').onclick=()=>{el('previewEnv').src='./unsealed.svg';el('previewHint').textContent='点击展开的信封阅读';el('previewEnv').onclick=()=>{el('previewLetter').style.display='block';el('previewHint').textContent='圣诞快乐呀！';el('previewLetter').scrollIntoView({behavior:'smooth'})}};
el('previewClose').onclick=()=>{el('preview').style.display='none';el('intro').style.display='grid';el('previewEnv').onclick=()=>{el('previewEnv').src='./unsealed.svg';el('previewHint').textContent='点击展开的信封阅读';el('previewEnv').onclick=()=>{el('previewLetter').style.display='block';el('previewHint').textContent='圣诞快乐呀！';el('previewLetter').scrollIntoView({behavior:'smooth'})}}};
})();

