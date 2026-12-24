(() => {
const $=id=>document.getElementById(id);
let hands,stream,active=false,raf=0,busy=false,stage=0,stable=0,closed=false,lastEvent=0,release=0,missing=0;
const video=$('camera'),status=$('status');
function reset(){stage=0;stable=0;closed=false;release=0;missing=0;$('envelope').hidden=true;$('ipCanvas').hidden=true;$('cursor').hidden=true;$('envelope').src='./sealed.png';status.textContent='请把手掌放到镜头前'}
function stop(){active=false;cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop());video.srcObject=null;$('hud').hidden=true;$('intro').hidden=false;reset()}
function pop(el){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}
function point(l){const w=innerWidth,h=innerHeight,s=Math.max(w/video.videoWidth,h/video.videoHeight);return {x:w-(l.x*video.videoWidth*s-(video.videoWidth*s-w)/2),y:l.y*video.videoHeight*s-(video.videoHeight*s-h)/2}}
function pinch(){
 if(stage===1){stage=2;$('ipCanvas').hidden=false;pop($('ipCanvas'));status.textContent='河狸来啦！松开手指，再捏合一次打开信封'}
 else if(stage===2){stage=3;status.textContent='正在打开信封…';$('envelope').src='./unsealed.svg';pop($('envelope'));setTimeout(()=>{if(stage!==3||!active)return;$('reader').style.display='block';$('hud').hidden=true;$('cursor').hidden=true;stopTracks()},850)}
}
function stopTracks(){active=false;cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop());video.srcObject=null}
function onResults(res){
 if(!active)return;
 const l=res.multiHandLandmarks?.[0];
 if(!l){stable=0;missing++;$('cursor').hidden=true;if(stage===0)status.textContent='请把手掌放到镜头前';return}
 missing=0;stable++;
 const p=point(l[8]);$('cursor').style.left=p.x+'px';$('cursor').style.top=p.y+'px';$('cursor').hidden=false;
 if(stage===0&&stable>=5){stage=1;$('envelope').hidden=false;pop($('envelope'));status.textContent='食指和拇指碰一下，召唤河狸';closed=false}
 const d=(a,b)=>Math.hypot(l[a].x-l[b].x,l[a].y-l[b].y,l[a].z-l[b].z);
 const ratio=d(4,8)/Math.max(.025,d(5,17));
 if(ratio>.48){release++;if(release>=3)closed=false}else release=0;
 if(ratio<.27&&!closed&&stage>0&&performance.now()-lastEvent>650){closed=true;lastEvent=performance.now();pinch()}
 $('cursor').style.background=closed?'#ffd37c':'transparent';
}
async function loop(){if(!active)return;if(!busy&&video.readyState>=2){busy=true;try{await hands.send({image:video})}catch(e){status.textContent='手势识别暂时失败，请重新打开摄像头';stop();$('error').textContent=e.message}finally{busy=false}}if(active)raf=requestAnimationFrame(loop)}
$('start').onclick=async()=>{
 $('start').disabled=true;$('error').textContent='正在加载手势识别…';
 try{
 if(!isSecureContext||!navigator.mediaDevices)throw Error('请使用 HTTPS 打开');
 stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
 video.srcObject=stream;await video.play();
 if(!hands){hands=new Hands({locateFile:f=>'./hands/'+f});hands.setOptions({maxNumHands:1,modelComplexity:0,minDetectionConfidence:.55,minTrackingConfidence:.5});hands.onResults(onResults);await hands.initialize()}
 reset();active=true;$('intro').hidden=true;$('hud').hidden=false;loop();
 }catch(e){stop();$('error').textContent='无法启动，请检查摄像头权限和网络。'+e.message}
 finally{$('start').disabled=false}
};
$('stop').onclick=stop;
$('back').onclick=()=>{$('reader').style.display='none';stop()};
window.addEventListener('pagehide',stopTracks);
})();
