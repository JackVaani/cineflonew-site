/* A Bollywood-poster title: gold face, bevel, thick dark-red depth, small joining words between rules. */
const JOIN=new Set(['aur','and','&','ki','ka','ke','ko','se','the','of','by','n','ya','wala','wale','wali','at','for','with']);
function titleLayout(cx,text,S,W,H,max){
  const up=S.caps?x=>x.toUpperCase():x=>x, w=text.split(' ').filter(Boolean), m=(t,z)=>{cx.font=`${S.weight||400} ${z}px ${S.font}`;return cx.measureText(t).width};
  const cand=[]; const go=(i,rows)=>{ if(i===w.length){cand.push(rows);return}
    const j=JOIN.has(w[i].toLowerCase())&&i>0&&i<w.length-1;
    if(j){go(i+1,[...rows,{small:1,t:w[i]}])}
    if(rows.length&&!rows.at(-1).small)go(i+1,[...rows.slice(0,-1),{t:rows.at(-1).t+' '+w[i]}]);
    if(!j)go(i+1,[...rows,{t:w[i]}]); };
  w.length>8?cand.push([{t:text}]):go(0,[]);
  let best=null; const lh=S.lead||.98, sm=.34;
  for(const r of cand){ if(r.filter(x=>!x.small).length>3)continue;
    const big=Math.max(...r.filter(x=>!x.small).map(x=>m(up(x.t),100)))/100, h=r.reduce((a,x)=>a+(x.small?sm*1.25:lh),0);
    let z=Math.min(max,W/big,H/h); const score=z*(r.some(x=>x.small)?1.12:1); if(!best||score>best.score)best={score,z,r} }
  const z=best.z, rows=best.r.map(x=>({t:x.small?x.t.toLowerCase():up(x.t),small:!!x.small,z:x.small?z*sm:z})); let y=0; for(const x of rows){const h=x.small?x.z*1.25:z*lh;x.y=y+h/2;y+=h;x.w=m(x.t,x.z)} return {z,rows,h:y};
}
function drawTitle(cv,text,S,opt){
  const cx=cv.getContext('2d'),W=cv.width,H=cv.height,L=titleLayout(cx,text,S,opt.w,opt.h,opt.max),z=L.z,top=opt.cy-L.h/2,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},font=x=>`${S.weight||400} ${x}px ${S.font}`;
  const M=mk(),m=M.getContext('2d');m.textAlign='center';m.textBaseline='alphabetic';m.fillStyle='#fff';
  const place=(g,fn)=>{for(const r of L.rows){g.font=font(r.z);g.textAlign='center';g.textBaseline='alphabetic';const a=g.measureText(S.caps&&!r.small?'H':'x'),asc=(g.measureText('H').actualBoundingBoxAscent);fn(r,W/2,top+r.y+asc/2)}};
  place(m,(r,x,y)=>{m.fillText(r.t,x,y);if(r.small){const gap=r.z*.55,len=Math.min(z*.95,(opt.w-r.w)/2-gap),yy=y-r.z*.26,t=Math.max(2,z*.024);for(const s of[-1,1]){const x0=x+s*(r.w/2+gap);m.beginPath();m.moveTo(x0,yy-t);m.lineTo(x0+s*len,yy);m.lineTo(x0,yy+t);m.fill();m.beginPath();const d=z*.055;m.moveTo(x0-s*d*0,yy-d);m.lineTo(x0+s*d,yy);m.lineTo(x0,yy+d);m.lineTo(x0-s*d,yy);m.fill()}}});
  const tint=(src,fill)=>{const c=mk(),g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-in';g.fillStyle=fill;g.fillRect(0,0,W,H);return c};
  const fat=mk(),f=fat.getContext('2d');f.lineJoin='round';f.strokeStyle='#fff';f.lineWidth=z*.045;place(f,(r,x,y)=>{f.lineWidth=(r.small?r.z*.09:z*.045);f.strokeText(r.t,x,y)});f.drawImage(M,0,0);
  const deep=tint(fat,S.deep),rim=tint(fat,S.rim),D=Math.round(z*.075);
  cx.clearRect(0,0,W,H);
  cx.save();cx.shadowColor='rgba(0,0,0,.85)';cx.shadowBlur=z*.16;cx.shadowOffsetY=z*.10;cx.drawImage(deep,0,D);cx.restore();
  for(let i=D;i>0;i--)cx.drawImage(deep,0,i);
  cx.save();cx.shadowColor=S.glow;cx.shadowBlur=z*.22;cx.drawImage(rim,0,0);cx.restore();
  const face=mk(),q=face.getContext('2d');place(q,(r,x,y)=>{});q.drawImage(M,0,0);q.globalCompositeOperation='source-in';
  const g=mk(),k=g.getContext('2d');for(const r of L.rows){const h=r.small?r.z*1.25:z*(S.lead||.98),y0=top+r.y-h/2,gr=k.createLinearGradient(0,y0+h*.1,0,y0+h*.94);S.face.forEach(([p,c])=>gr.addColorStop(p,c));k.fillStyle=gr;k.fillRect(0,y0-1,W,h+2)}
  q.drawImage(g,0,0);cx.drawImage(face,0,0);
  const edge=(dx,dy,col,a)=>{const c=mk(),e=c.getContext('2d');e.drawImage(M,0,0);e.globalCompositeOperation='destination-out';e.drawImage(M,dx,dy);e.globalCompositeOperation='source-in';e.fillStyle=col;e.fillRect(0,0,W,H);cx.globalAlpha=a;cx.drawImage(c,0,0);cx.globalAlpha=1};
  const b=Math.max(1,z*.016);edge(b*.6,b,'#fffbe6',.9);edge(-b*.6,-b*1.1,'#5a2606',.62);
  if(opt.light){const c=mk(),e=c.getContext('2d');e.drawImage(cv,0,0);e.globalCompositeOperation='source-in';const gr=e.createRadialGradient(W/2,top-L.h*.2,z*.4,W/2,top+L.h*.2,Math.max(opt.w*.72,L.h));gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.6,'rgba(10,2,0,.04)');gr.addColorStop(1,'rgba(8,2,0,.38)');e.fillStyle=gr;e.fillRect(0,0,W,H);cx.drawImage(c,0,0)}
  return {L,M,top,z};
}

const GOLD=[[0,'#fff9d8'],[.2,'#fbdc7e'],[.46,'#dd9626'],[.53,'#84420c'],[.60,'#efb850'],[.84,'#fff1bd'],[1,'#bd7a1f']],LOOK={face:GOLD,deep:'#3d0a08',rim:'#5b1409',glow:'rgba(255,150,40,.5)'};
const HI=',"Rozha Hi","Noto Serif Gujarati",Georgia,serif',STYLE={cafe:{...LOOK,font:'"Rakkas"'+HI},event:{...LOOK,font:'"Cinzel Decorative"'+HI,weight:900},any:{...LOOK,font:'"Rakkas"'+HI}},CITY={...LOOK,font:'"Cinzel Decorative"'+HI,weight:900};
/* One title on one canvas. set() draws the still picture once; paint(q) shows it q seconds after the lamp comes on. */
class Title{
  constructor(cv){this.cv=cv;this.cx=cv.getContext('2d');this.art=document.createElement('canvas');this.tmp=document.createElement('canvas');this.key=''}
  set(text,S,o){const k=JSON.stringify([text,S.font,o,this.cv.width,this.cv.height]);if(k===this.key)return;this.key=k;for(const c of[this.art,this.tmp]){c.width=this.cv.width;c.height=this.cv.height}this.o=o;const d=drawTitle(this.art,text,S,o);this.M=d.M;this.z=d.z;this.top=d.top;this.h=d.L.h;this.wd=Math.max(...d.L.rows.filter(r=>!r.small).map(r=>r.w));
    let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;this.sp=Array.from({length:o.sparks||0},()=>{const a=rnd()*6.283,v=.35+rnd()*1.2;return{x:(rnd()-.5)*this.wd,y:(rnd()-.5)*this.h,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.45,l:.5+rnd()*1.5,r:.5+rnd()*1.3,d:rnd()*.12}});
    this.gl=Array.from({length:5},()=>({x:(rnd()-.5)*this.wd*.92,y:(rnd()-.5)*this.h*.8,t:.9+rnd()*2.6}))}
  paint(q,alpha=1){const{cx,cv,z}=this,W=cv.width,cy=this.o.cy;if(q<0||alpha<=0)return;const on=Math.min(1,q/.1),p=1-Math.min(1,q/.42),k=1+.13*p*p*p;
    cx.save();cx.globalAlpha=alpha*on;cx.translate(W/2,cy);cx.scale(k,k);cx.translate(-W/2,-cy);cx.drawImage(this.art,0,0);
    const sweep=(q-.35)/.95;if(sweep>0&&sweep<1){const g=this.tmp.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,W,cv.height);g.drawImage(this.M,0,0);g.globalCompositeOperation='source-in';const x=W/2-this.wd*.75+sweep*this.wd*1.5,b=this.wd*.16,gr=g.createLinearGradient(x-b,0,x+b,b*.7);gr.addColorStop(0,'rgba(255,250,220,0)');gr.addColorStop(.5,'rgba(255,252,235,.95)');gr.addColorStop(1,'rgba(255,250,220,0)');g.fillStyle=gr;g.fillRect(0,0,W,cv.height);cx.globalCompositeOperation='lighter';cx.drawImage(this.tmp,0,0)}
    cx.restore();cx.save();cx.globalCompositeOperation='lighter';
    if(q<.3&&this.o.sparks){const f=(1-q/.3)**2,gr=cx.createRadialGradient(W/2,cy,0,W/2,cy,W*.62);gr.addColorStop(0,`rgba(255,196,110,${.55*f*alpha})`);gr.addColorStop(1,'rgba(255,150,50,0)');cx.fillStyle=gr;cx.fillRect(0,0,W,cv.height)}
    for(const s of this.sp){const u=q-s.d;if(u<0||u>s.l)continue;const m=W*.34,x=W/2+s.x+s.vx*m*(1-Math.exp(-u*2.2)),y=cy+s.y+s.vy*m*(1-Math.exp(-u*2.2))+u*u*m*.22,a=(1-u/s.l)*alpha,rr=s.r*W/360;cx.fillStyle=`rgba(255,${190+40*a|0},${90+80*a|0},${a})`;cx.beginPath();cx.arc(x,y,rr,0,6.3);cx.fill();cx.fillStyle=`rgba(255,150,40,${a*.22})`;cx.beginPath();cx.arc(x,y,rr*3.4,0,6.3);cx.fill()}
    for(const s of this.gl){const u=((q-s.t)%3.4+3.4)%3.4;if(q<s.t||u>.55)continue;const a=Math.sin(u/.55*Math.PI)*alpha,x=W/2+s.x,y=cy+s.y,R=z*.34*a;cx.strokeStyle=`rgba(255,248,215,${a})`;cx.lineWidth=Math.max(1,z*.012);for(const[dx,dy]of[[1,0],[0,1]]){const gr=cx.createLinearGradient(x-dx*R,y-dy*R,x+dx*R,y+dy*R);gr.addColorStop(0,'rgba(255,240,190,0)');gr.addColorStop(.5,`rgba(255,250,225,${a})`);gr.addColorStop(1,'rgba(255,240,190,0)');cx.strokeStyle=gr;cx.beginPath();cx.moveTo(x-dx*R,y-dy*R);cx.lineTo(x+dx*R,y+dy*R);cx.stroke()}}
    cx.restore()}
}
const titleFonts=()=>Promise.all(['400 40px "Rakkas"','900 40px "Cinzel Decorative"','400 40px "Rozha Hi"'].map(f=>document.fonts.load(f,f.includes('Hi')?'क':'A')));
