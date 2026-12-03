/* Framing guides: eye line, head safe zone and Reels UI zones.
   Drawn on a separate overlay canvas, so they never appear in the recorded video. */
(()=>{'use strict';
const main=document.getElementById('canvas'),video=document.getElementById('source'),toggle=document.getElementById('guides');
const layer=document.createElement('canvas');layer.className='guides-layer';layer.setAttribute('aria-hidden','true');main.after(layer);
const g=layer.getContext('2d');
const KEY='reut-guides';
try{const saved=localStorage.getItem(KEY);if(saved!==null)toggle.checked=saved==='1'}catch{}
toggle.addEventListener('change',()=>{try{localStorage.setItem(KEY,toggle.checked?'1':'0')}catch{}});

/* Share of the 9:16 frame covered by the Instagram / TikTok interface */
const UI_TOP=.14,UI_BOTTOM=.35;
let last=0,warnSince=0,lastWarning='';

function frameRect(w,h){
  const zoom=typeof digitalZoom==='number'?digitalZoom:1;
  const fill=document.getElementById('framing').value==='fill';
  const scale=(fill?Math.max:Math.min)(w/video.videoWidth,h/video.videoHeight)*zoom;
  const dw=video.videoWidth*scale,dh=video.videoHeight*scale;
  return {x:(w-dw)/2,y:(h-dh)/2,dw,dh};
}

function faceBox(w,h){
  const face=window.StudioEffects?.getFace?.();
  if(!face||face.length<468||!video.videoWidth)return null;
  const r=frameRect(w,h),mirror=document.getElementById('mirror').checked;
  const map=p=>{let x=r.x+p.x*r.dw;if(mirror)x=w-x;return {x,y:r.y+p.y*r.dh}};
  const top=map(face[10]),chin=map(face[152]),left=map(face[234]),right=map(face[454]);
  const faceH=chin.y-top.y;
  return {
    head:top.y-faceH*.32,            /* estimated top of the hair */
    chin:chin.y,
    minX:Math.min(left.x,right.x),
    maxX:Math.max(left.x,right.x),
    eyes:(map(face[159]).y+map(face[386]).y)/2
  };
}

function label(text,x,y,size,color,bg){
  g.font=`600 ${size}px Arial, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';
  const pad=size*.6,tw=g.measureText(text).width;
  if(bg){g.fillStyle=bg;const bw=tw+pad*2,bh=size*1.9;g.beginPath();g.roundRect?g.roundRect(x-bw/2,y-bh/2,bw,bh,bh/2):g.rect(x-bw/2,y-bh/2,bw,bh);g.fill()}
  g.fillStyle=color;g.fillText(text,x,y);
}

function draw(now){
  requestAnimationFrame(draw);
  if(now-last<66)return;last=now;
  if(layer.width!==main.width||layer.height!==main.height){layer.width=main.width;layer.height=main.height}
  const w=layer.width,h=layer.height;g.clearRect(0,0,w,h);
  const live=!!video.srcObject&&video.readyState>=2;
  layer.hidden=!(toggle.checked&&live);
  if(layer.hidden)return;
  const portrait=h>w,u=Math.min(w,h)/720;

  /* Areas covered by the app interface in Reels / TikTok */
  if(portrait){
    g.fillStyle='rgba(10,4,18,.38)';
    g.fillRect(0,0,w,h*UI_TOP);
    g.fillRect(0,h*(1-UI_BOTTOM),w,h*UI_BOTTOM);
    g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2*u;g.setLineDash([]);
    g.beginPath();g.moveTo(0,h*UI_TOP);g.lineTo(w,h*UI_TOP);g.moveTo(0,h*(1-UI_BOTTOM));g.lineTo(w,h*(1-UI_BOTTOM));g.stroke();
    label('כאן יופיעו הכיתוב והכפתורים',w/2,h*(1-UI_BOTTOM)+42*u,28*u,'rgba(255,255,255,.85)');
  }

  /* Eye line on the upper third */
  const eyeY=h/3;
  g.strokeStyle='rgba(243,0,161,.85)';g.lineWidth=4*u;g.setLineDash([22*u,14*u]);
  g.beginPath();g.moveTo(w*.08,eyeY);g.lineTo(w*.92,eyeY);g.stroke();g.setLineDash([]);
  label('קו עיניים',w*.08+80*u,eyeY-26*u,26*u,'#fff','rgba(243,0,161,.55)');

  /* Head check from face tracking */
  const safeTop=portrait?h*UI_TOP:h*.04,safeBottom=portrait?h*(1-UI_BOTTOM):h*.97;
  const box=faceBox(w,h);let warning='';
  if(box){
    if(box.head<0)warning='הראש נחתך · התרחקי מעט';
    else if(box.head<safeTop)warning='הראש גבוה מדי · התרחקי מעט';
    else if(box.minX<w*.02||box.maxX>w*.98)warning='יוצאת מהפריים · זוזי למרכז';
    else if(box.chin>safeBottom)warning='נמוך מדי · הרימי את הטלפון';
  }
  /* Short delay so a quick head movement does not flash a warning */
  if(warning!==lastWarning){lastWarning=warning;warnSince=now}
  const show=warning&&now-warnSince>500;
  g.lineWidth=5*u;g.strokeStyle=show?'rgba(255,70,70,.95)':box?'rgba(120,230,160,.7)':'rgba(255,255,255,.3)';
  g.strokeRect(w*.02,safeTop,w*.96,safeBottom-safeTop);
  if(show)label(warning,w/2,safeBottom-50*u,32*u,'#fff','rgba(200,30,40,.9)');
}
requestAnimationFrame(draw);
})();
