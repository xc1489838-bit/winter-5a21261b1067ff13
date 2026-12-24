(() => {
const canvas=document.getElementById('sprite'),ctx=canvas.getContext('2d');
const img=document.getElementById('ipAsset'),W=canvas.width,H=canvas.height;
const polygons=[
[[260,25],[780,25],[780,280],[692,322],[620,300],[535,309],[440,360],[410,309],[260,307]],
[[773,669],[930,669],[930,965],[778,965],[760,915],[775,823]],
[[30,860],[390,860],[410,925],[397,1285],[30,1300]]
];
function shape(c,pts){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
function prepare(){
 if(!img.naturalWidth)return;
 const scaleX=W/1038,scaleY=H/1515;
 const parts=polygons.map(pts=>{
  let p=document.createElement('canvas');p.width=W;p.height=H;let c=p.getContext('2d');
  c.scale(scaleX,scaleY);shape(c,pts);c.clip();c.drawImage(img,0,0,1038,1515);return p
 });
 let base=document.createElement('canvas');base.width=W;base.height=H;
 let b=base.getContext('2d');b.drawImage(img,0,0,W,H);b.save();b.scale(scaleX,scaleY);b.globalCompositeOperation='destination-out';
 polygons.forEach(p=>{shape(b,p);b.fill()});b.restore();
 let last=0,epoch=performance.now();
 function smooth(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 function piece(p,x,y,angle,dy){ctx.save();ctx.translate(x*scaleX,(y+dy)*scaleY);ctx.rotate(angle);ctx.translate(-x*scaleX,-y*scaleY);ctx.drawImage(p,0,0);ctx.restore()}
 function frame(t){
 requestAnimationFrame(frame);if(t-last<40)return;last=t;
 let phase=((t-epoch)%4200)/4200;
 let wave=smooth((phase-.12)/.17)*(1-smooth((phase-.72)/.20));
 let bounce=Math.sin(Math.PI*Math.min(1,Math.max(0,(phase-.05)/.22)));
 ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(W*.53,H*.55);ctx.rotate(Math.sin(phase*Math.PI*2)*.013);ctx.translate(-W*.53,-H*.55);
 piece(parts[2],398,1060,Math.sin(phase*Math.PI*6)*.045,0);
 piece(parts[1],782,705,wave*(-1.05+Math.sin(phase*Math.PI*18)*.20),0);
 piece(parts[0],530,310,0,-18*bounce);
 ctx.drawImage(base,0,0);ctx.restore(); let preview=document.getElementById('previewCanvas');if(preview&&document.getElementById('preview').style.display==='block'){preview.getContext('2d').clearRect(0,0,W,H);preview.getContext('2d').drawImage(canvas,0,0)}
 let mesh=document.querySelector('#mascot a-plane')?.getObject3D('mesh');if(mesh?.material?.map)mesh.material.map.needsUpdate=true;
 }
 requestAnimationFrame(frame)
}
if(img.complete&&img.naturalWidth)prepare();else img.addEventListener('load',prepare,{once:true});
})();
