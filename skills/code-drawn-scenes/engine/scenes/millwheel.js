/* Three scenes: millwheel, twosigns, barge. */
(function(S){
'use strict';
const K=S.kit,C=K.C,F=K.F;
const{rect,circ,ell,fillP,strokeP,pts,lerp}=K;
const D2R=Math.PI/180;
const INK='#06080b';
const _w='#fff';
const _p=(a,fill,ex)=>fillP(pts(a,true),fill,ex||'');
const line=(a,b,col,sw,op,ex)=>strokeP(`M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}`,col,sw,`stroke-opacity="${op === undefined ? 1 : op}" ${ex || ''}`);
function bar(a,b,wd,fill,lite,lw,op){
const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
const s=((lite[0]-mx)*nx+(lite[1]-my)*ny)>=0?1:-1;
const hx=nx*wd/2*s,hy=ny*wd/2*s;
return _p([[a[0]+hx,a[1]+hy],[b[0]+hx,b[1]+hy],[b[0]-hx,b[1]-hy],[a[0]-hx,a[1]-hy]],fill)
+line([a[0]+hx,a[1]+hy],[b[0]+hx,b[1]+hy],_w,lw,op===undefined? .34:op);
}
function drop(x,y,ang,r,col){
const a=ang*D2R,dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx;
return _p([[x-dx*r*3.6,y-dy*r*3.6],[x+nx*r,y+ny*r],[x-nx*r,y-ny*r]],col)+circ(x,y,r,col);
}
function _s(x,y,H,dir,mode){
const r=H*.105,bw=H*.3;
const pal=mode==='lit'?{body:C.a3,hi:C.a1,head:C.a1}:mode==='back'?{body:'#0c1017',hi:C.a2,head:'#0c1017'}:{body:C.n3,hi:C.n3,head:C.n3};
const st=mode==='dark'?`stroke="#fff" stroke-opacity=".3" stroke-width="${F(Math.max(.4, H * .02))}"`:'';
let s=rect(x-bw/2-dir*H*.02,y-H*.72,bw,H*.52,pal.body,`rx="${F(bw / 2)}" ${st}`);
if(mode!=='dark')s+=rect(dir>0?x+bw/2-dir*H*.02-H*(mode==='lit'? .17:.09):x-bw/2-dir*H*.02,y-H*.72,H*(mode==='lit'? .17:.09),H*.52,pal.hi,`rx="${F(H * .05)}"`);
s+=circ(x+dir*H*.02,y-H*.9,r,pal.head,st);
if(mode==='back')s+=`<path d="M${F(x + dir * H * .02)} ${F(y - H * .9 - r)}A${F(r)} ${F(r)} 0 0 ${dir > 0 ? 1 : 0} ${F(x + dir * H * .02)} ${F(y - H * .9 + r)}" fill="none" stroke="${C.a1}" stroke-width="${F(Math.max(.8, r * .5))}"/>`;
s+=rect(dir>0?x-H*.06:x-H*.06-H*.34,y-H*.24,H*.4,H*.11,pal.body,`rx="${F(H * .05)}" ${st}`);
s+=rect(dir>0?x+H*.24:x-H*.24-H*.12,y-H*.24,H*.12,H*.24,pal.body,`rx="${F(H * .04)}" ${st}`);
if(mode==='back')s+=line([x-dir*H*.0,y-H*.24],[x+dir*H*.34,y-H*.24],C.a1,Math.max(.7,H*.035),.9);
return s;
}
function _b(x,y,H,side){
const r=H*.085;
let s=rect(x-H*.125,y-H*.36,H*.1,H*.36,'#0c1017')+rect(x+H*.025,y-H*.36,H*.1,H*.36,'#0c1017');
s+=rect(x-H*.14,y-H*.8,H*.28,H*.46,'#0c1017',`rx="${F(H * .14)}"`);
s+=rect(side>0?x+H*.05:x-H*.14,y-H*.8,H*.09,H*.46,C.a2,`rx="${F(H * .04)}"`);
s+=circ(x,y-H+r,r,'#0c1017');
s+=`<path d="M${F(x)} ${F(y - H)}A${F(r)} ${F(r)} 0 0 ${side > 0 ? 1 : 0} ${F(x)} ${F(y - H + 2 * r)}" fill="none" stroke="${C.a1}" stroke-width="${F(Math.max(.8, r * .5))}"/>`;
s+=line([x+side*H*.14,y-H*.78],[x+side*H*.14,y-H*.36],C.a1,Math.max(.7,H*.04),.9);
return s;
}
const _o=(cx,cy,rr,deg)=>[cx+rr*Math.sin(deg*D2R),cy-rr*Math.cos(deg*D2R)];
S.register('millwheel',{
build(w,h){
const wide=w>=760;
let R,cx,cy,tx;
if(wide){R=Math.min(h*.275,w*.183);cx=w*.701;cy=h*.409;tx=w*.943;}
else{const top=70,bot=h*(h>420? .775:.86);R=(bot-top)/2.2;cx=w*.46;cy=top+1.08*R;tx=w-26;}
const g=R/128,lw=Math.max(.7,g*.9);
const X=(a)=>cx+a*R,Y=(b)=>cy+b*R;
const tw=(tx-cx)/R;
const rng=K.rnd(7);
const sr=.6*R,sun={x:cx,y:cy,r:sr};
const gy0=Y(1.18);
const lite=[cx,cy];
const L=[];
L.push({cls:'sky',inner:K.skyBands(w,gy0*1.02,[1.6,1.3,1.1,.95,.85,.8,.75])+K.stars(rng,w,gy0,wide?70:38,{x:cx,y:cy,r:R*1.45},Math.max(.8,g*.8))+K.birds(wide?[[w*.2,h*.12,1],[w*.25,h*.09,0],[w*.3,h*.15,0]]:[[w*.1,100,0],[w*.16,88,1]],Math.max(.9,g))});
let rays='';
for(let i=0;i<24;i+=2){const a0=i*15+2,a1=i*15+13;rays+=_p([_o(cx,cy,sr*1.1,a0),_o(cx,cy,R*1.66,a0-1),_o(cx,cy,R*1.66,a1+1),_o(cx,cy,sr*1.1,a1)],'#3a260e','opacity=".55"');}
for(let i=1;i<24;i+=2){const a0=i*15+4,a1=i*15+11;rays+=_p([_o(cx,cy,sr*1.1,a0),_o(cx,cy,R*1.25,a0-.6),_o(cx,cy,R*1.25,a1+.6),_o(cx,cy,sr*1.1,a1)],'#4a300f','opacity=".45"');}
L.push({cls:'sun',inner:K.glow(cx,cy,sr,1,1)+rays+K.streaks(rng,w,cy+sr*.5,cx,sr,g,wide?7:5,w*.8)+K.sunDiscs(cx,cy,sr,g)});
const rA=K.ridge(w,Y(.56),22*g,33,{sharp:.35,rough:.06});
const rB=K.ridge(w,Y(.84),13*g,47,{rough:.05});
let land=K.fillRidge(rA,h,C.n3)+K.rims(rA,sun,g,{reach:sr*3.6})+K.strata(rA,[8,16],g,.06);
[[.84,26],[.93,18],[.99,12]].forEach(([fx,hh],i,arr)=>{
const idx=Math.round(fx*(rA.length-1)),yb=rA[idx][1]+2*g;
land+=K.pylon(w*fx,yb,hh*1.7*g,_w,.5);
if(i<arr.length-1){const[fx2,h2]=arr[i+1];const yb2=rA[Math.round(fx2*(rA.length-1))][1]+2*g;land+=K.wire(w*fx+hh*.4*g,yb-hh*1.4*g,w*fx2-h2*.4*g,yb2-h2*1.4*g,3*g);}
});
[[.08,7],[.14,5],[.27,4]].forEach(([fx,s])=>{
const idx=Math.round(fx*(rA.length-1)),y0=rA[idx][1]+2*g,x0=w*fx;
land+=rect(x0-s*g,y0-s*1.3*g,s*2*g,s*1.3*g,INK)+_p([[x0-s*1.25*g,y0-s*1.3*g],[x0,y0-s*2.3*g],[x0+s*1.25*g,y0-s*1.3*g]],INK)+rect(x0-s*.2*g,y0-s*.9*g,s*.4*g,s*.5*g,C.a2);
});
land+=K.fillRidge(rB,h,'#161e2b')+K.rims(rB,sun,g,{reach:sr*3.4});
land+=rect(0,gy0,w,h-gy0+2,wide?'#28303a':C.n1)+line([0,gy0],[w,gy0],_w,lw,.16);
const py=gy0+3*g;
land+=ell(cx,py+4*g,R*.95,R*.1,'#14100b')+ell(cx,py+4*g,R*.7,R*.075,'#1f160b')+ell(cx,py+4*g,R*.46,R*.052,'#2a1c0c')+ell(cx,py+4*g,R*.26,R*.03,'#3a260e');
for(let i=0;i<9;i+=1){
const yy=py+(3+i*i*.55)*g*1.5,ww=R*(.5-i*.035)*(1+(i%2)*.15);
if(yy>h-8)break;
land+=rect(cx-ww/2+(rng()-.5)*8*g,yy,ww,(1.3+i*.35)*g,i%3===0?C.a3:C.a4,`opacity="${F(.85 - i * .06)}"`);
}
let rip='';
for(let k=0;k<11;k+=1){
const yy=gy0+8*g+k*k*1.3*g+2,x0=rng()*w,len=(18+rng()*40)*g;
rip+=`M${F(x0)} ${F(yy)}h${F(len)}`;
}
land+=strokeP(rip,_w,.7,'stroke-opacity=".1"');
L.push({cls:'far',inner:land});
{
const xh=wide?X(-1.06):X(-.66),xl=-12;
const eY=Y(-.3),aY=Y(-.74),aX=xl+(xh-xl)*(wide? .46:.4);
const gyH=gy0+2*g;
let hs=_p([[xl,gyH],[xl,eY+6*g],[aX,aY],[xh+6*g,eY-2*g],[xh,gyH]],'#0a0d12');
hs+=_p([[xl,gyH],[xl,eY+6*g],[aX,aY],[aX,gyH]],'#080b0f');
hs+=strokeP(pts([[aX,aY],[xh+6*g,eY-2*g]]),_w,1.3*Math.max(.8,g),'stroke-opacity=".4"');
hs+=strokeP(pts([[xl,eY+6*g],[aX,aY]]),_w,lw,'stroke-opacity=".16"');
for(let i=1;i<=4;i+=1)hs+=strokeP(pts([[aX,aY+i*9*g],[xh+6*g-i*1.5*g,eY-2*g+i*9*g]]),_w,.7,'stroke-opacity=".13"');
hs+=line([xh,eY+4*g],[xh,gyH],_w,lw,.3);
let pl='';
for(let x=xl+14*g;x<xh;x+=14*g)pl+=`M${F(x)} ${F(Y(-.25))}V${F(gyH)}`;
hs+=strokeP(pl,_w,.6,'stroke-opacity=".11"');
hs+=rect(xl,gy0-9*g,xh-xl,11*g,'#10161f')+line([xl,gy0-9*g],[xh,gy0-9*g],_w,lw,.22);
hs+=rect(aX+(xh-aX)*.5,aY+4*g,9*g,22*g,'#0a0d12')+line([aX+(xh-aX)*.5,aY+4*g],[aX+(xh-aX)*.5,aY+26*g],_w,lw,.3)+rect(aX+(xh-aX)*.5-1.5*g,aY+2*g,12*g,3*g,'#10161f');
const nW=wide?3:2;
for(let i=0;i<nW;i+=1){
const wx=xl+(wide?60*g+i*70*g:12*g+i*24*g),wy=Y(-.2),ww=(wide?22:14)*g,wh=(wide?34:22)*g;
hs+=rect(wx,wy,ww,wh,C.a4)+rect(wx+ww*.12,wy+wh*.12,ww*.76,wh*.76,C.a3)+rect(wx+ww*.12,wy+wh*.12,ww*.76,wh*.26,C.a2)
+strokeP(`M${F(wx + ww / 2)} ${F(wy)}v${F(wh)}M${F(wx)} ${F(wy + wh / 2)}h${F(ww)}`,INK,1.4*g)+strokeP(pts([[wx,wy],[wx+ww,wy],[wx+ww,wy+wh],[wx,wy+wh]],true),_w,lw,'stroke-opacity=".5"');
}
const dx0=aX+(wide?-34:6)*g,dy0=Y(-.5);
hs+=rect(dx0,dy0,22*g,28*g,'#05070a')+strokeP(pts([[dx0,dy0+28*g],[dx0,dy0],[dx0+22*g,dy0],[dx0+22*g,dy0+28*g]]),_w,lw,'stroke-opacity=".4"');
hs+=strokeP(`M${F(dx0 + 11 * g)} ${F(dy0 - 3 * g)}h${F(30 * g)}M${F(dx0 + 36 * g)} ${F(dy0 - 3 * g)}v${F(18 * g)}`,_w,lw*1.2,'stroke-opacity=".55"')+circ(dx0+36*g,dy0+17*g,2.2*g,C.a2);
[[16,.55],[10,.4],[5,.3]].forEach(([k,op],i)=>{hs+=_p([[xh+6*g,eY-2*g],[xh+6*g,gyH],[xh-k*g,gyH],[xh-k*g,eY+3*g]],[C.a5,C.a4,C.a3][i],`opacity="${op}"`);});
const dw=(wide?38:22)*g,dxx=xh-(wide?150:70)*g;
hs+=`<path d="M${F(dxx)} ${F(gy0)}V${F(gy0 - dw * 1.3)}Q${F(dxx + dw / 2)} ${F(gy0 - dw * 1.9)} ${F(dxx + dw)} ${F(gy0 - dw * 1.3)}V${F(gy0)}Z" fill="#05070a" stroke="#fff" stroke-opacity=".3" stroke-width="${F(lw)}"/>`;
for(let i=0;i<3;i+=1)hs+=rect(dxx-4*g-i*3*g,gy0-(4+i*3.4)*g,dw+8*g,3.4*g,'#10161f')+line([dxx-4*g-i*3*g,gy0-(4+i*3.4)*g],[dxx+dw+4*g-i*3*g,gy0-(4+i*3.4)*g],_w,lw,.22);
{
const lx2=dxx+dw+10*g,ly2=gy0-dw*1.35;
hs+=ell(lx2,ly2+10*g,30*g,22*g,C.a5,'opacity=".45"')+ell(lx2,ly2+10*g,18*g,13*g,C.a4,'opacity=".4"')+line([lx2,ly2-12*g],[lx2,ly2-4*g],_w,lw,.5)+rect(lx2-2.6*g,ly2-4*g,5.2*g,7*g,C.a3)+rect(lx2-1.6*g,ly2-3*g,3.2*g,5*g,C.a1)+rect(lx2-3*g,ly2-5*g,6*g,1.4*g,'#10161f');
[[-26,0],[-14,0],[-20,-9]].forEach(([ox,oy])=>{hs+=ell(dxx+ox*g,gy0-5*g+oy*g,6.5*g,5.4*g,'#171f2c')+strokeP(`M${F(dxx + (ox - 4) * g)} ${F(gy0 - 8 * g + oy * g)}Q${F(dxx + ox * g)} ${F(gy0 - 11 * g + oy * g)} ${F(dxx + (ox + 4) * g)} ${F(gy0 - 8 * g + oy * g)}`,_w,lw,'stroke-opacity=".25"');});
}
if(wide){
const gx0=xh-70*g,gyy=Y(.42),gr=.17*R;
hs+=`<circle cx="${F(gx0)}" cy="${F(gyy)}" r="${F(gr)}" fill="none" stroke="#10161f" stroke-width="${F(9 * g)}" stroke-dasharray="${F(6.2 * g)} ${F(6.2 * g)}"/><circle cx="${F(gx0)}" cy="${F(gyy)}" r="${F(gr - 5 * g)}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="${F(lw)}"/><circle cx="${F(gx0)}" cy="${F(gyy)}" r="${F(gr * .25)}" fill="#05070a" stroke="#fff" stroke-opacity=".35" stroke-width="${F(lw)}"/>`;
let sp='';
for(let i=0;i<6;i+=1){const a=i*60*D2R;sp+=`M${F(gx0)} ${F(gyy)}L${F(gx0 + (gr - 5 * g) * Math.cos(a))} ${F(gyy + (gr - 5 * g) * Math.sin(a))}`;}
hs+=strokeP(sp,_w,lw,'stroke-opacity=".26"');
}
L.push({cls:'house',inner:hs});
}
const topT=Y(-.99);
let fr='';
const bent=(a,wTop,wBot)=>{
const tp=Y(-.99),bt=gy0+2*g;
let s='';
s+=bar([X(a-wTop),tp],[X(a-wBot),bt],.04*R,'#0a0d12',lite,lw,.36)+bar([X(a+wTop),tp],[X(a+wBot),bt],.04*R,'#0a0d12',lite,lw,.36);
const lv=[-.99,-.55,-.1,.35,.8,1.14];
for(let i=0;i<lv.length;i+=1){
const t0=(lv[i]+.99)/2.13,wi=lerp(wTop,wBot,t0);
s+=bar([X(a-wi),Y(lv[i])],[X(a+wi),Y(lv[i])],.024*R,'#0a0d12',lite,lw,.2);
if(i<lv.length-1){
const t1=(lv[i+1]+.99)/2.13,w1=lerp(wTop,wBot,t1);
s+=line([X(a-wi),Y(lv[i])],[X(a+w1),Y(lv[i+1])],_w,lw,.42)+line([X(a+wi),Y(lv[i])],[X(a-w1),Y(lv[i+1])],_w,lw,.42);
}
}
return s;
};
const ta=1.08,tb=ta+(tw-ta)*.52;
fr+=bent(ta,.075,.15)+bent(tb,.075,.15);
fr+=bar([X(.3),Y(-.99)],[X(ta-.05),Y(-.66)],.03*R,'#0a0d12',lite,lw,.3);
const hw=.12;
const tTop=Y(-1.2),tBot=gy0+2*g;
fr+=bar([X(tw-hw),tTop],[X(tw-hw-.02),tBot],.035*R,'#0a0d12',lite,lw,.4)+bar([X(tw+hw),tTop],[X(tw+hw+.02),tBot],.035*R,'#0a0d12',lite,lw,.3);
const NP=11;
for(let i=0;i<=NP;i+=1){
const y=lerp(tTop,tBot,i/NP),wl=hw+.02*(i/NP);
fr+=line([X(tw-wl),y],[X(tw+wl),y],_w,lw,.3);
if(i<NP){const y2=lerp(tTop,tBot,(i+1)/NP),w2=hw+.02*((i+1)/NP);fr+=line([X(tw-wl),y],[X(tw+w2),y2],_w,lw,.34)+line([X(tw+wl),y],[X(tw-w2),y2],_w,lw,.34);}
}
fr+=_p([[X(tw-hw-.06),tTop],[X(tw),tTop-.1*R],[X(tw+hw+.06),tTop]],'#0a0d12')+line([X(tw-hw-.06),tTop],[X(tw),tTop-.1*R],_w,lw*1.2,.5);
fr+=rect(X(tw-hw-.07),tTop,(hw*2+.14)*R,.035*R,'#10161f')+line([X(tw-hw-.07),tTop],[X(tw+hw+.07),tTop],_w,lw,.4);
L.push({cls:'frame',inner:fr});
const ph=(j,r)=>15*j+6*(r-.88)/.12;
const eps=1.7;
let sl='';
for(let j=1;j<=12;j+=1){
const depth=lerp(.1,.035,Math.max(0,(j-4)/8));
const r1=.982,r0=r1-depth;
const quad=(a,b)=>_p([_o(cx,cy,b*R,ph(j,b)+eps+.5-0),_o(cx,cy,r1*R,ph(j,r1)+eps+.5),_o(cx,cy,r1*R,ph(j+1,r1)-eps-.5),_o(cx,cy,b*R,ph(j+1,b)-eps-.5)].map((p)=>p),a);
sl+=quad(C.a2,r0);
sl+=quad(C.a1,r0+depth*.45);
}
L.push({cls:'water',inner:sl});
let wh='';
const ringW=(r,wd)=>`<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * R)}" fill="none" stroke="${INK}" stroke-width="${F(wd * R)}"/>`;
const hair=(r,op)=>`<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * R)}" fill="none" stroke="#fff" stroke-opacity="${op}" stroke-width="${F(lw)}"/>`;
wh+=ringW(.735,.045)+ringW(.872,.05)+ringW(.992,.034);
wh+=hair(.735-.0225,.36)+hair(.872-.025,.36)+hair(.992-.017,.3)+hair(.735+.0225,.1)+hair(.872+.025,.1);
let br='';
for(let j=0;j<24;j+=1){
const a=_o(cx,cy,(j%2? .872:.735)*R,15*j),b=_o(cx,cy,(j%2? .735:.872)*R,15*j+15);
br+=`M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}`;
}
wh+=strokeP(br,INK,.024*R)+strokeP(br,_w,lw*.7,'stroke-opacity=".34"');
for(let j=0;j<24;j+=1){
const q=[_o(cx,cy,.875*R,ph(j,.875)-eps),_o(cx,cy,.99*R,ph(j,.99)-eps),_o(cx,cy,.99*R,ph(j,.99)+eps),_o(cx,cy,.875*R,ph(j,.875)+eps)];
wh+=_p(q,INK)+strokeP(pts([q[0],q[1],q[2]]),_w,lw*.8,'stroke-opacity=".3"');
}
for(let i=0;i<12;i+=1){
const a=i*30,p=(r,d)=>_o(cx,cy,r*R,a+d);
const q=[p(.1,-9),p(.74,-1.7),p(.74,1.7),p(.1,9)];
wh+=_p([p(.1,-7.5),p(.74,-1.6),p(.74,1.6),p(.1,7.5)],INK)+line(p(.1,-7.5),p(.74,-1.6),_w,lw,.34)+line(p(.1,7.5),p(.74,1.6),C.a2,lw,.55);
void q;
}
wh+=circ(cx,cy,.17*R,INK)+`<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(.17 * R)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="${F(lw * 1.1)}"/>`
+`<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(.1 * R)}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="${F(lw)}"/>`;
for(let i=0;i<5;i+=1){const p=_o(cx,cy,.135*R,i*72+13);wh+=circ(p[0],p[1],1.6*g,_w,'opacity=".6"');}
const kp=_o(cx,cy,.1*R,0);
wh+=line(kp,_o(cx,cy,.17*R,0),C.a1,2*g,1);
L.push({cls:'wheel',inner:wh});
const xl=.19,xr=tw-.12;
let fl='',po='',chu='',chd='',dl='';
fl+=rect(X(xl),Y(-1.108),(xr-xl)*R,.03*R,'#1a2331')+line([X(xl),Y(-1.108)],[X(xr),Y(-1.108)],_w,lw,.4);
fl+=rect(X(xl),Y(-1.0475),(xr-xl)*R,.058*R,'#0c1016')+line([X(xl),Y(-1.0475)],[X(xr),Y(-1.0475)],_w,lw,.3);
fl+=rect(X(xl),Y(-.99),(xr-xl)*R,.012*R,'#05070a');
fl+=rect(X(xl+.01),Y(-1.0825),(xr-xl-.02)*R,.035*R,C.a2)+rect(X(xl+.01),Y(-1.0825),(xr-xl-.02)*R,.016*R,C.a1);
let rp='';
for(let x=xl+.05;x<xr-.06;x+=.13)rp+=`M${F(X(x))} ${F(Y(-1.0725))}h${F(.045 * R)}`;
fl+=strokeP(rp,_w,lw*.8,'stroke-opacity=".5"');
let stp='';
for(let x=xl+.12;x<xr;x+=.22)stp+=`M${F(X(x))} ${F(Y(-1.0475))}v${F(.058 * R)}`;
fl+=strokeP(stp,_w,.012*R,'stroke-opacity=".16"');
fl+=rect(X(xl-.012),Y(-1.108),.02*R,.12*R,'#10161f')+line([X(xl-.012),Y(-1.108)],[X(xl-.012),Y(-.988)],_w,lw,.4);
fl+=rect(X(.52),Y(-.978),(xr-.52)*R,.03*R,'#10161f')+line([X(.52),Y(-.978)],[X(xr),Y(-.978)],_w,lw,.4);
let wk='';
for(let x=.52;x<xr;x+=.08)wk+=`M${F(X(x))} ${F(Y(-.978))}v${F(.03 * R)}`;
fl+=strokeP(wk,INK,.8)+bar([X(.62),Y(-.948)],[X(.55),Y(-.9)],.014*R,'#0a0d12',lite,lw,.3);
const gx=X(.46);
fl+=rect(gx-.03*R,Y(-1.2),.02*R,.21*R,'#0a0d12')+rect(gx+.03*R,Y(-1.2),.02*R,.21*R,'#0a0d12')+rect(gx-.03*R,Y(-1.2),.08*R,.018*R,'#10161f')+line([gx-.03*R,Y(-1.2)],[gx-.03*R,Y(-.99)],_w,lw,.35);
const pd=`M${F(X(.215))} ${F(Y(-1.065))}Q${F(X(.235))} ${F(Y(-1.03))} ${F(X(.232))} ${F(Y(-.935))}`;
po+=`<g class="pour" data-css="transform-origin:${F(X(.215))}px ${F(Y(-1.065))}px">${strokeP(pd, C.a2, .075 * R)}${strokeP(pd, C.a1, .04 * R)}${strokeP(pd, '#ffe2a0', .012 * R, 'stroke-opacity=".7"')}</g>`;
const cd=`M${F(X(.17))} ${F(Y(.93))}C${F(X(.15))} ${F(Y(1.0))} ${F(X(.2))} ${F(Y(1.075))} ${F(X(.38))} ${F(Y(1.075))}L${F(X(tw - .15))} ${F(Y(1.075))}Q${F(X(tw - .07))} ${F(Y(1.075))} ${F(X(tw - .07))} ${F(Y(1.0))}`;
let sup='';
[.55,.95,1.3].forEach((a)=>{if(a<tw-.2)sup+=bar([X(a),Y(1.11)],[X(a),gy0+2*g],.03*R,'#0a0d12',lite,lw,.3);});
fl+=sup;
fl+=strokeP(cd,_w,.125*R+2*lw,'stroke-opacity=".3"')+strokeP(cd,'#080b0f',.125*R)+strokeP(cd,C.a2,.07*R)+strokeP(cd,C.a1,.036*R);
const cxu=X(tw-.07),cxd=X(tw+.07),cTop=Y(-1.12),cBot=Y(1.0);
fl+=line([cxu,cTop],[cxu,cBot],_w,lw,.55)+line([cxd,cTop],[cxd,cBot],_w,lw,.4);
fl+=circ(X(tw),cTop,.105*R,'#0a0d12')+`<circle cx="${F(X(tw))}" cy="${F(cTop)}" r="${F(.105 * R)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="${F(lw)}"/>`+circ(X(tw),cTop,.02*R,_w,'opacity=".6"');
fl+=circ(X(tw),cBot,.09*R,'#0a0d12')+`<circle cx="${F(X(tw))}" cy="${F(cBot)}" r="${F(.09 * R)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="${F(lw)}"/>`;
const pitch=.2*R,bw=.045*R,bh=.085*R;
let up='',dn='';
for(let i=0;i<11;i+=1){
const y=cTop+.1*R+i*pitch;
if(y>cBot-bh)continue;
up+=_p([[cxu-bw,y],[cxu+bw,y],[cxu+bw*.7,y+bh],[cxu-bw*.7,y+bh]],C.a1)+line([cxu-bw,y],[cxu+bw,y],'#ffe2a0',lw,.8)+strokeP(pts([[cxu-bw,y],[cxu-bw*.7,y+bh],[cxu+bw*.7,y+bh],[cxu+bw,y]]),INK,lw*1.2);
const y2=y+pitch*.5;
if(y2<cBot-bh)dn+=_p([[cxd-bw,y2],[cxd+bw,y2],[cxd+bw*.7,y2+bh],[cxd-bw*.7,y2+bh]],'#10161f')+strokeP(pts([[cxd-bw,y2],[cxd-bw*.7,y2+bh],[cxd+bw*.7,y2+bh],[cxd+bw,y2]]),_w,lw,'stroke-opacity=".5"');
}
chu=`<g class="chu" data-css="--p:${F(pitch)}">${up}</g>`;chd=`<g class="chd">${dn}</g>`;
const a0=_o(cx,cy,.935*R,13),a1=_o(cx,cy,.935*R,168);
const loop=`M${F(X(.215))} ${F(Y(-1.065))}L${F(X(.228))} ${F(Y(-.95))}L${F(a0[0])} ${F(a0[1])}A${F(.935 * R)} ${F(.935 * R)} 0 0 1 ${F(a1[0])} ${F(a1[1])}`
+`C${F(X(.15))} ${F(Y(1.0))} ${F(X(.2))} ${F(Y(1.075))} ${F(X(.38))} ${F(Y(1.075))}L${F(X(tw - .15))} ${F(Y(1.075))}Q${F(X(tw - .07))} ${F(Y(1.075))} ${F(X(tw - .07))} ${F(Y(1.0))}`
+`L${F(X(tw - .07))} ${F(Y(-1.04))}Q${F(X(tw - .07))} ${F(Y(-1.065))} ${F(X(tw - .14))} ${F(Y(-1.065))}L${F(X(.215))} ${F(Y(-1.065))}Z`;
dl+=`<path class="loop" pathLength="1" d="${loop}" fill="none" stroke="${C.a1}" stroke-opacity=".5" stroke-width="${F(Math.max(.8, .014 * R))}" stroke-linejoin="round"/>`;
dl+=`<path class="dash" pathLength="1" d="${loop}" fill="none" stroke="#ffe2a0" stroke-opacity=".95" stroke-width="${F(Math.max(1, .022 * R))}" stroke-linecap="round" stroke-dasharray=".018 .052"/>`;
const dr=.017*R;
[[.222,-1.0,90],[.247,-.965,90],[.205,-.91,120]].forEach(([a,b,an])=>{fl+=drop(X(a),Y(b),an,dr,C.a1);});
[[.62,1.075,0],[.95,1.075,0],[1.22,1.075,0]].forEach(([a,b,an])=>{if(a<tw-.2)fl+=drop(X(a),Y(b)-.045*R,an,dr*.9,'#ffe2a0');});
[[tw-.07,-.55,-90],[tw-.07,.1,-90],[tw-.07,.62,-90]].forEach(([a,b,an])=>{fl+=drop(X(a)-.035*R,Y(b),an,dr*.8,C.a1);});
[[.19,.96,100],[.16,1.0,100],[.215,.985,105],[.135,.975,95]].forEach(([a,b,an])=>{fl+=drop(X(a),Y(b),an,dr*.9,C.a1);});
fl+=strokeP(`M${F(X(.1))} ${F(Y(1.045))}q${F(.03 * R)} ${F(-.05 * R)} ${F(.06 * R)} 0M${F(X(.2))} ${F(Y(1.04))}q${F(.03 * R)} ${F(-.06 * R)} ${F(.06 * R)} 0`,'#ffe2a0',lw,'stroke-opacity=".6"');
L.push({cls:'flow',inner:fl});
L.push({cls:'pourl',inner:po});
L.push({cls:'chainu',inner:chu});
L.push({cls:'chaind',inner:chd});
L.push({cls:'dashl',inner:dl});
const H=.31*R,fx=X(.84),fy=Y(-.948);
let fg=shadow2(fx,fy,H);
const hand=[fx-H*.34,fy-H*.56],pivot=[gx+.01*R,Y(-1.0)];
fg+=strokeP(`M${F(pivot[0])} ${F(pivot[1])}L${F(hand[0] - 1)} ${F(hand[1])}`,'#0a0d12',2.6*g,'stroke-linecap="round"')+line(pivot,hand,_w,lw,.45);
fg+=circ(pivot[0],pivot[1],2.4*g,C.a2);
fg+=K.figLit(fx,fy,H,-1);
{const lx=X(1.0),ly=Y(-.948);fg+=line([lx,ly],[lx,ly-.24*R],_w,lw*1.2,.55)+rect(lx-3*g,ly-.27*R,6*g,7*g,C.a1)+ell(lx,ly-.235*R,10*g,4*g,C.a5,'opacity=".9"')+circ(lx,ly-.235*R,2*g,C.a2);}
fg+=strokeP(`M${F(fx - H * .06)} ${F(fy - H * .62)}L${F(hand[0])} ${F(hand[1])}`,C.a1,2.2*g,'stroke-linecap="round"');
L.push({cls:'fig',inner:fg});
let fo='';
const rr=K.rnd(19);
const FG='#090c10';
fo+=rect(X(.45),gy0+4*g,(tw-.7)*R,2.2*g,C.a3,'opacity=".5"')+rect(X(.6),gy0+9*g,(tw-.9)*R*.8,1.8*g,C.a4,'opacity=".55"')+rect(X(.8),gy0+14*g,(tw-1)*R*.6,1.5*g,C.a4,'opacity=".4"');
for(let i=0;i<(wide?26:14);i+=1){
const left=i%3!==0,x=left?rr()*w*(wide? .3:.27):lerp(w*(wide? .5:.62),w*(wide? .9:.93),rr()),y=gy0+(8+rr()*30)*g;
const hh=(30+rr()*46)*g,bend=(rr()-.5)*16*g;
fo+=strokeP(`M${F(x)} ${F(y + 14 * g)}Q${F(x + bend * .3)} ${F(y - hh * .5)} ${F(x + bend)} ${F(y - hh)}`,FG,1.8*g)+ell(x+bend,y-hh-3*g,2*g,6*g,FG);
fo+=line([x-.9*g,y+12*g],[x+bend*.3-.9*g,y-hh*.5],_w,.7,.22);
if(i%4===0)fo+=strokeP(`M${F(x)} ${F(y)}Q${F(x - 10 * g)} ${F(y - hh * .6)} ${F(x - 16 * g)} ${F(y - hh * .75)}`,FG,1.4*g);
}
for(let i=0;i<4;i+=1){const x=(i%2?w-30*g-i*40*g:22*g+i*46*g),y=h-(20+i*6)*g;fo+=ell(x,y,26*g,9*g,FG)+strokeP(`M${F(x - 26 * g)} ${F(y)}Q${F(x)} ${F(y - 11 * g)} ${F(x + 26 * g)} ${F(y)}`,_w,lw,'stroke-opacity=".14"');}
L.push({cls:'fore',inner:fo});
return{layers:L,kind:'millwheel',hub:[cx,cy],pourAt:[X(.215),Y(-1.065)]};
},
enter(plate,d,ctx){
const sc=plate.__scene||{};
const at=plate.__at||((p)=>p);
const hub=at(sc.hub||[ctx.w/2,ctx.h/2]);
const wl=ctx.lay('wheel');
if(wl)wl.style.setProperty('transform-origin',`${Math.round(hub[0] * 10) / 10}px ${Math.round(hub[1] * 10) / 10}px`);
const po=ctx.lay('pourl');
if(po&&sc.pourAt){const pp=at(sc.pourAt);po.style.setProperty('transform-origin',`${Math.round(pp[0])}px ${Math.round(pp[1])}px`);}
ctx.anim(wl,[{transform:'rotate(-540deg)'},{transform:'rotate(0deg)'}],{delay:d+60,duration:2000,easing:'cubic-bezier(.22,.7,.2,1)'});
ctx.anim(plate.querySelector('.dash'),[{strokeDashoffset:1},{strokeDashoffset:0}],{delay:d+60,duration:2000,easing:'cubic-bezier(.3,.3,.4,1)'});
ctx.anim(plate.querySelector('.loop'),[{opacity:0},{opacity:1}],{delay:d,duration:500,easing:'linear'});
ctx.anim(po,[{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{delay:d+40,duration:380,easing:'ease-out'});
const pitch=parseFloat(plate.querySelector('.chu').dataset.css.split(':')[1])||24;
ctx.anim(ctx.lay('chainu'),[{transform:`translateY(${pitch}px)`},{transform:'none'}],{delay:d+60,duration:2000,easing:'linear'});
ctx.anim(ctx.lay('chaind'),[{transform:`translateY(${-pitch}px)`},{transform:'none'}],{delay:d+60,duration:2000,easing:'linear'});
ctx.anim(ctx.lay('fig'),[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{delay:d+200,duration:500});
ctx.anim(ctx.lay('water'),[{opacity:0},{opacity:1}],{delay:d+140,duration:700,easing:'linear'});
return d+2300;
},
});
function shadow2(x,y,H){return K.shadow(x,y,H,1.2,.35,2.2,'#05070a',.55);}
function _q(TL,TR,BR,BL){
return(u,v)=>{
const tx=lerp(TL[0],TR[0],u),ty=lerp(TL[1],TR[1],u),bx=lerp(BL[0],BR[0],u),by=lerp(BL[1],BR[1],u);
return[lerp(tx,bx,v),lerp(ty,by,v)];
};
}
function _f(fx,fy,FH,k,fill){
const T=[[-.36,0],[-.4,-.3],[-.26,-.52],[-.3,-.8],[-.12,-.58],[-.02,-1],[.1,-.62],[.26,-.84],[.24,-.5],[.4,-.28],[.36,0]];
return _p(T.map(([a,b])=>[fx+a*FH*k,fy+b*FH*k]),fill);
}
S.register('twosigns',{
build(w,h){
const wide=w>=760;
const kw=wide?Math.min(1,w/1440):1,s=wide?2.2:1,fs=wide?5.3*kw:1.85,u=Math.max(.8,K.unit(w,h)*(wide?1.3:1));
const lw=Math.max(.7,u*.85);
const R=K.rnd(41);
const top0=wide?56:66;
const hy=wide?h*.56:top0+(h-top0)*.5;
const vpx=wide?w*.658:w*.5;
const fx=wide?w*.714:w*.5,fy=hy+11*fs;
const FH=(wide?21:17)*fs;
const L=[];
let sky=K.skyBands(w,hy*1.02,[1.7,1.4,1.15,1,.9,.85,.8])+K.stars(R,w,hy,wide?110:50,null,u);
const ag=(rx,ry,col,op)=>`<path d="M${F(fx - rx)} ${F(hy + 2)}A${F(rx)} ${F(ry)} 0 0 1 ${F(fx + rx)} ${F(hy + 2)}Z" fill="${col}" opacity="${op}"/>`;
sky+=ag(w*.5,24*s,'#14100b',1)+ag(w*.4,18*s,'#1c140a',1)+ag(w*.31,13*s,'#281b0c',1)+ag(w*.23,9.5*s,'#35240d',1)+ag(w*.15,6.5*s,C.a4,1)+ag(w*.08,4*s,C.a3,.95)+ag(w*.035,2.2*s,C.a2,.9);
L.push({cls:'sky',inner:sky});
const far=K.ridge(w,hy-1,5*s,15,{sharp:.4,rough:.06});
const far2=K.ridge(w,hy+2*s,2.5*s,28,{rough:.05});
const fsun={x:fx,y:hy,r:40*s};
let land=K.fillRidge(far,hy+4,C.n3)+K.rims(far,fsun,u,{reach:w*.5})+K.fillRidge(far2,hy+6,'#161e2b')+K.rims(far2,fsun,u,{reach:w*.4});
land+=K.pylon(w*(wide? .12:.2),hy-1,15*s,_w,.45)+K.pylon(w*(wide? .2:.29),hy-1,10*s,_w,.4)+K.wire(w*(wide? .12:.2)+2*s,hy-12*s,w*(wide? .2:.29)-1.5*s,hy-8*s,2*s);
for(let i=0;i<(wide?22:12);i+=1){
const x=(i%2?w*(.62+R()*.36):w*(.05+R()*.5)),hh=(3+R()*5)*s;
if(Math.abs(x-fx)<30*s)continue;
land+=_p([[x,hy-hh-1],[x+hh*.35,hy],[x-hh*.35,hy]],INK);
}
[[.72,1],[.83,.8],[.93,1.1]].forEach(([fxr,k])=>{const x=w*fxr;land+=rect(x-3*s*k,hy-3.2*s*k,6*s*k,3.2*s*k,INK)+_p([[x-4*s*k,hy-3.2*s*k],[x,hy-5.6*s*k],[x+4*s*k,hy-3.2*s*k]],INK)+rect(x-.8*s*k,hy-2.4*s*k,1.6*s*k,1.4*s*k,C.a2);});
land+=rect(0,hy+2,w,h-hy,wide?'#2b3440':C.n1);
const gl=(rx,ryb,col)=>`<path d="M${F(fx - rx)} ${F(fy)}A${F(rx)} ${F(fy - hy - 1)} 0 0 1 ${F(fx + rx)} ${F(fy)}A${F(rx)} ${F(ryb)} 0 0 1 ${F(fx - rx)} ${F(fy)}Z" fill="${col}"/>`;
land+=wide?gl(640*kw,150*kw,'#14100b')+gl(500*kw,118*kw,'#1c140a')+gl(370*kw,88*kw,'#281b0c')+gl(250*kw,58*kw,'#35240d')+gl(150*kw,34*kw,'#4a300f'):gl(150*fs,56*fs,'#14100b')+gl(116*fs,42*fs,'#1c140a')+gl(88*fs,30*fs,'#281b0c')+gl(64*fs,20*fs,'#35240d')+gl(38*fs,12*fs,'#4a300f');
for(let k=1;k<=12;k+=1){
const y=hy+5*s+(h-hy-5*s)*Math.pow(k/12,1.8);
let d=`M0 ${F(y)}`;
for(let x=0;x<=w;x+=w/12)d+=`L${F(x)} ${F(y + Math.sin(x / w * 6.283 * 1.4 + k) * (.5 + k * .3) * u)}`;
land+=strokeP(d,_w,.7,'stroke-opacity=".06"');
}
{
const bx=w*(wide?.59:.47),tb=h*1.02;
const side=(o)=>{const a=[];for(let i=0;i<=24;i+=1){const t=i/24,y=lerp(tb,fy+7*fs,t),wd=lerp(34*s*1.6,2.5*fs,t);a.push([lerp(bx,fx,Math.pow(t,1.1))+Math.sin(t*5)*10*s*(1-t)+o*wd,y]);}return a;};
const l1=side(-1),l2=side(1);
land+=strokeP(pts(l1),_w,lw,'stroke-opacity=".3"')+strokeP(pts(l2),_w,lw,'stroke-opacity=".3"');
let tk='';
for(let i=2;i<24;i+=2)tk+=`M${F(l1[i][0])} ${F(l1[i][1])}L${F(l2[i][0])} ${F(l2[i][1])}`;
land+=strokeP(tk,_w,.7,'stroke-opacity=".12"');
}
L.push({cls:'land',inner:land});
const xo=wide?w*.067:-70,xi=wide?w*.237:118;
const kh=.72;
const kv=wide?1:Math.min(1,(hy-top0)/198);
const ycO=wide?hy-h*.295:hy-112*kv,HO=wide?h*.32:178*kv;
const ycI=hy+(ycO-hy)*kh,HI=HO*kh;
const yFo=wide?h*.93:hy+(h-hy)*.78;
const mkBoard=(side)=>{
const sx=(x)=>(side<0?(wide?x+w*.365:x):w-x);
const lift=wide&&side<0?h*.075:0;
const A=[sx(xo),ycO-HO/2-lift],Bq=[sx(xi),ycI-HI/2-lift],Cq=[sx(xi),ycI+HI/2-lift],Dq=[sx(xo),ycO+HO/2-lift];
const P=side<0?_q(A,Bq,Cq,Dq):_q(Bq,A,Dq,Cq);
return{P,side,outer:sx(xo),foot:wide&&side<0?h*.51:yFo};
};
const boards=[mkBoard(-1),mkBoard(1)];
let signs='',lamps='';
const lampSpecs=[];
boards.forEach((b,bi)=>{
const P=b.P;
const legFoot=(u)=>{const bx=P(u,1)[0];return[bx,hy+(b.foot-hy)*(Math.abs(vpx-bx)/Math.abs(vpx-b.outer))];};
const legs=b.side<0?[.34,.86]:[.14,.66];
legs.forEach((u0)=>{
const top=P(u0,1),ft=legFoot(u0),hwid=(7.5*(1-(Math.abs(vpx-top[0])/Math.abs(vpx-b.outer))*.45))*s;
const nL=9;
const at=(t,sd)=>[lerp(top[0],ft[0],t)+sd*lerp(hwid,hwid*1.25,t),lerp(top[1],ft[1],t)];
if(wide){
const lc='#22304a',vv=[vpx,hy];
for(let i=0;i<=nL;i+=1){
const t=i/nL;
signs+=bar(at(t,-1),at(t,1),3*s,lc,vv,lw,.25);
if(i<nL){const t2=(i+1)/nL;signs+=bar(at(t,-1),at(t2,1),2.6*s,lc,vv,lw,.22)+bar(at(t,1),at(t2,-1),2.6*s,lc,vv,lw,.22);}
}
signs+=bar(at(0,-1),at(1,-1),6.5*s,lc,vv,lw,.7)+bar(at(0,1),at(1,1),6.5*s,lc,vv,lw,.5);
}else{
for(let i=0;i<=nL;i+=1){
const t=i/nL;
signs+=line(at(t,-1),at(t,1),_w,lw,.3);
if(i<nL){const t2=(i+1)/nL;signs+=line(at(t,-1),at(t2,1),_w,lw,.34)+line(at(t,1),at(t2,-1),_w,lw,.34);}
}
signs+=bar(at(0,-1),at(1,-1),2.6*s,'#0a0d12',[vpx,hy],lw,.45)+bar(at(0,1),at(1,1),2.6*s,'#0a0d12',[vpx,hy],lw,.3);
}
signs+=rect(ft[0]-hwid*1.8,ft[1]-1.4*s,hwid*3.6,3.4*s,'#0a0d12')+line([ft[0]-hwid*1.8,ft[1]-1.4*s],[ft[0]+hwid*1.8,ft[1]-1.4*s],_w,lw,.3);
});
const cw=(wide?7:4)*s;
signs+=_p([P(0,1),P(1,1),[P(1,1)[0],P(1,1)[1]+cw],[P(0,1)[0],P(0,1)[1]+cw]],'#0a0d12')+line(P(0,1),P(1,1),_w,lw*1.2,.4);
const th=5*s;
signs+=_p([[P(0,0)[0],P(0,0)[1]-th],[P(1,0)[0],P(1,0)[1]-th],P(1,1),P(0,1)],'#06080b');
const litB=bi===1;
if(wide){
signs+=_p([P(0,0),P(1,0),P(1,1),P(0,1)],litB?'#27344a':'#1b2535')+_p([P(0,0),P(1,0),P(1,.26),P(0,.26)],litB?'#2f3d55':'#212c3d')+_p([P(0,.74),P(1,.74),P(1,1),P(0,1)],litB?'#212d41':'#171f2d');
for(let i=0;i<14;i+=2)signs+=_p([P(i/14,0),P((i+1)/14,0),P((i+1)/14,1),P(i/14,1)],_w,'opacity=".035"');
}else{
signs+=_p([P(0,0),P(1,0),P(1,1),P(0,1)],'#080b10');
signs+=_p([P(0,0),P(1,0),P(1,.26),P(0,.26)],'#0b0f16');
}
let pl='';
for(let i=1;i<14;i+=1)pl+=`M${F(P(i / 14, 0)[0])} ${F(P(i / 14, 0)[1])}L${F(P(i / 14, 1)[0])} ${F(P(i / 14, 1)[1])}`;
signs+=strokeP(pl,_w,.6,'stroke-opacity=".06"');
{const fb=(wide?9:4)*s;const fc=wide?'#0a0f17':'#05070a',fo=wide? .5:.25;
signs+=bar(P(0,0),P(0,1),fb,fc,[vpx,hy],lw,fo)+bar(P(1,0),P(1,1),fb,fc,[vpx,hy],lw,fo)+bar(P(0,1),P(1,1),fb,fc,[vpx,hy],lw,fo*.8)+(wide?bar(P(0,0),P(1,0),fb,fc,[vpx,hy],lw,.6):'');
for(let q=0;q<4;q+=1){const c=P(q%2? .97:.03,q<2? .06:.94);signs+=circ(c[0],c[1],Math.max(.8,1.1*s),_w,'opacity=".4"');}
}
const fr=(a)=>pts([P(a,a*1.1),P(1-a,a*1.1),P(1-a,1-a*1.1),P(a,1-a*1.1)],true);
signs+=strokeP(fr(.04),_w,lw,'stroke-opacity=".2"');
const aspect=1.7;
const shiftU=wide?0:(b.side<0? .14:-.14);
const pt=(du,dv)=>P(.5+shiftU+du/aspect,.5+dv);
let shape='',wash='';
if(bi===0){
const ring=(r)=>{const a=[];for(let i=0;i<44;i+=1){const t=i/44*6.283;a.push(pt(Math.cos(t)*r,Math.sin(t)*r));}return a;};
wash+=_p(ring(.34),wide?'#3a260e':C.a5,'opacity=".95"')+_p(ring(.26),C.a4,wide?'opacity=".5"':'opacity=".6"')+_p(ring(.17),C.a4,wide?'opacity=".35"':'opacity=".45"');
shape+=strokeP(pts(ring(.35),true),_w,Math.max(1,u*1.3),'stroke-opacity=".85"')+strokeP(pts(ring(.28),true),_w,lw*.8,'stroke-opacity=".28"');
}else{
const tri=(r)=>[pt(0,-r*1.02),pt(r*1.02,r*.62),pt(-r*1.02,r*.62)];
wash+=_p(tri(.37),wide?C.a4:C.a5,'opacity=".95"')+_p(tri(.28),wide?C.a3:C.a4,'opacity=".6"')+_p(tri(.19),wide?C.a2:C.a4,'opacity=".45"');
shape+=strokeP(pts(tri(.38),true),_w,Math.max(1,u*1.3),'stroke-opacity=".85" stroke-linejoin="round"')+strokeP(pts(tri(.3),true),_w,lw*.8,'stroke-opacity=".28" stroke-linejoin="round"');
}
signs+=wash+shape;
signs+=strokeP(pts([P(0,0),P(1,0),P(1,1),P(0,1)],true),_w,Math.max(1,u*1.2),'stroke-opacity=".55" stroke-linejoin="round"');
signs+=line(P(0,0),P(1,0),_w,Math.max(1.2,u*1.6),.85);
{const ie=b.side<0?1:0;signs+=line(P(ie,0),P(ie,1),C.a2,Math.max(1.2,u*1.5),.75);signs+=line(P(ie,0),P(ie,1),C.a1,Math.max(.6,u*.6),.5);}
const arm0=P(.5,0),ax=arm0[0],ay=arm0[1];
const lh=15*s,ho=(b.side<0?1:-1)*6*s;
signs+=strokeP(`M${F(ax)} ${F(ay - th)}L${F(ax)} ${F(ay - lh)}L${F(ax + ho)} ${F(ay - lh)}`,_w,Math.max(1.1,u*1.1)*(wide?1.7:1),'stroke-opacity=".6"');
const cone=(a0,a1,v)=>_p([P(.5+ho/190/s*0-a0,0),P(.5+a0,0),P(.5+a1,v),P(.5-a1,v)],C.a3);
const co=wide&&bi===1?[.3,.3,.38]:[.15,.15,.2];
let cn=`<g opacity="${co[0]}">${cone(.03, .44, .92)}</g><g opacity="${co[1]}">${cone(.03, .34, .7)}</g><g opacity="${co[2]}">${cone(.03, .23, .48)}</g>`;
const hx=ax+ho,hyy=ay-lh;
cn+=_p([[hx-6*s,hyy-1.2*s],[hx+6*s,hyy-1.2*s],[hx+4*s,hyy+3.6*s],[hx-4*s,hyy+3.6*s]],'#0a0d12')+line([hx-6*s,hyy-1.2*s],[hx+6*s,hyy-1.2*s],_w,lw,.6)
+rect(hx-3*s,hyy+3.6*s,6*s,1.5*s,C.a1)+circ(hx,hyy+4.2*s,8*s,C.a4,'opacity=".3"')+circ(hx,hyy+4.2*s,4.4*s,C.a2,'opacity=".45"');
if(wide&&bi===1){
const lg=(b.side<0?[.34,.86]:[.14,.66]).map((q)=>{const bx=P(q,1)[0];return[bx,hy+(yFo-hy)*(Math.abs(vpx-bx)/Math.abs(vpx-(w-xo)))];});
const gx=(lg[0][0]+lg[1][0])/2,gyy=(lg[0][1]+lg[1][1])/2-10*s;
cn+=ell(gx,gyy,230,40,C.a5,'opacity=".6"')+ell(gx,gyy,150,26,C.a4,'opacity=".5"')+ell(gx,gyy,80,14,C.a3,'opacity=".4"');
}
const lf0=wide?(bi===1? .95:.4):.5;
lamps+=`<g class="lamp" data-f="${lf0}" opacity="${lf0}">${cn}</g>`;
lampSpecs.push([hx,hyy]);
});
L.push({cls:'signs',inner:signs});
L.push({cls:'lamps',inner:lamps});
{
let tn='';
(wide?[[w*.31,hy+52*kw,104*kw,1],[w*.4,hy+30*kw,76*kw,-1],[w*.79,hy+8*kw,30*kw,1],[w*.95,hy+6*kw,24*kw,-1]].map(([x,y,T,sd])=>({x,y,T,sd})):[[-46,13,1],[44,11,-1]].map(([ox,th,sd])=>({x:fx+ox*fs,y:hy+3.5*fs,T:th*fs,sd}))).forEach(({x,y,T,sd})=>{
const Wd=T*1.25;
tn+=_p([[x-Wd/2,y],[x,y-T],[x+Wd/2,y]],'#080b10')+_p([[x,y-T],[x+sd*Wd/2,y],[x+sd*Wd*.08,y]],'#0f151d')
+line([x,y-T],[x-Wd/2,y],C.a2,lw*1.1,.7)+line([x,y-T],[x+Wd/2,y],_w,lw,.2)
+_p([[x-sd*Wd*.02,y],[x-sd*Wd*.02-Wd*.13,y],[x-sd*Wd*.02-Wd*.05,y-T*.42]],C.a3,'opacity=".9"')
+line([x,y-T],[x,y-T-3*fs],_w,lw,.4);
if(wide&&T>60)tn+=_p([[x-sd*Wd*.02,y],[x-sd*Wd*.02-Wd*.13,y],[x-sd*Wd*.02-Wd*.05,y-T*.42]],C.a2,'opacity=".5"')+strokeP(`M${F(x - Wd / 2)} ${F(y)}L${F(x - Wd * .8)} ${F(y + 6)}M${F(x + Wd / 2)} ${F(y)}L${F(x + Wd * .8)} ${F(y + 6)}`,_w,lw,'stroke-opacity=".3"')+line([x-Wd*.25,y-T*.55],[x+Wd*.25,y-T*.55],_w,lw,.14)+ell(x+sd*Wd*.1,y+4,Wd*.55,4,'#05070a','opacity=".55"');
});
L.push({cls:'tents',inner:tn});
}
const figs=[];
const N=wide?24:20;
for(let i=0;i<N;i+=1){
const th=(i/N)*6.283+(R()-.5)*.12+.1;
const rx=(31+(i%3)*9.5+R()*3)*fs;
const x=fx+Math.cos(th)*rx,y=fy+2*fs+Math.sin(th)*rx*.3;
const sit=i%3!==1;
const H=(sit?12:16)*fs*(1+(y-fy)/(60*fs)*.5);
const sd0=x<fx?1:-1;
figs.push({x,y,H,sit,near:y>fy+3*fs,side:sd0,lean:wide?(!sit&&i%2===0?sd0*13:(sit&&i%5===0?sd0*8:0)):0});
}
figs.sort((a,b)=>a.y-b.y);
let rays='';
figs.forEach((f)=>{
const dx=f.x-fx,dz=(f.y-fy)/.3,l=Math.hypot(dx,dz)||1;
const Ls=f.H*(f.sit?6.4:7.6);
let tip=[f.x+dx/l*Ls,f.y+dz/l*Ls*.5];
if(tip[1]<hy+1){const k2=(f.y-hy-1)/(f.y-tip[1]);tip=[f.x+(tip[0]-f.x)*k2,hy+1];}
const wd=f.H*.17,nx=-(tip[1]-f.y),ny=tip[0]-f.x,nl=Math.hypot(nx,ny)||1;
rays+=_p([[f.x+nx/nl*wd,f.y+ny/nl*wd],tip,[f.x-nx/nl*wd,f.y-ny/nl*wd]],'#040507',wide?'opacity=".85"':'opacity=".62"');
});
boards.forEach((b)=>{
const legs2=b.side<0?[.34,.86]:[.14,.66];
legs2.forEach((u0)=>{
const bx=b.P(u0,1)[0],ft=[bx,hy+(b.foot-hy)*(Math.abs(vpx-bx)/Math.abs(vpx-b.outer))];
const dx=ft[0]-fx,l=Math.hypot(dx,(ft[1]-fy)/.3)||1,Ls=90*s;
const tip=[ft[0]+dx/l*Ls,ft[1]+(ft[1]-fy)/.3/l*Ls*.5],wd=4*s;
rays+=_p([[ft[0]-wd,ft[1]],tip,[ft[0]+wd,ft[1]]],'#040507','opacity=".55"');
});
});
L.push({cls:'rays',inner:rays});
const wr=(f,str)=>(f.lean?`<g transform="rotate(${f.lean} ${F(f.x)} ${F(f.y)})">${str}</g>`:str);
const figSvg=(f,near)=>{
let lit;
if(near)lit=f.sit?_s(f.x,f.y,f.H,f.side,'back'):_b(f.x,f.y,f.H,f.side);
else lit=f.sit?_s(f.x,f.y,f.H,f.side,'lit'):K.figLit(f.x,f.y,f.H,-f.side);
return`<g class="lf" data-css="--r:${F(Math.hypot(f.x - fx, (f.y - fy) * 3))}">${wr(f, lit)}</g>`;
};
const farF=figs.filter((f)=>!f.near),nearF=figs.filter((f)=>f.near);
const crowd=(arr,near)=>(near?'':arr.map((f)=>wr(f,f.sit?_s(f.x,f.y,f.H,f.side,'dark'):K.figDark(f.x,f.y,f.H))).join(''))+arr.map((f)=>figSvg(f,near)).join('');
const crowdFar=crowd(farF,false);
const gk=wide? .72:1;
let fire='';
const stones=[];
let fglow='';
for(let i=0;i<12;i+=1){const th=i/12*6.283;stones.push([fx+Math.cos(th)*11*fs,fy+1*fs+Math.sin(th)*3.6*fs,th]);}
const stoneSvg=(x,y,th)=>ell(x,y,2.6*fs,1.8*fs,'#10161f')+ell(x+(fx-x)*.08,y-.4*fs,2.3*fs,1.4*fs,'#1a2331')+`<path d="M${F(x - 2.4 * fs)} ${F(y - .2 * fs)}Q${F(x)} ${F(y - 2 * fs)} ${F(x + 2.4 * fs)} ${F(y - .2 * fs)}" fill="none" stroke="${C.a1}" stroke-width="${F(Math.max(.7, .5 * fs))}" stroke-opacity="${F(.4 + .5 * Math.sin(th))}"/>`;
fglow+=`<g class="fglow">`+ell(fx,fy-FH*gk*.45,FH*gk*2.5,FH*gk*1.55,'#1c140a','opacity=".95"')+ell(fx,fy-FH*gk*.45,FH*gk*1.85,FH*gk*1.2,'#2a1c0c')+ell(fx,fy-FH*gk*.45,FH*gk*1.35,FH*gk*.92,'#3a260e')+ell(fx,fy-FH*gk*.45,FH*gk*.95,FH*gk*.7,C.a4)+ell(fx,fy-FH*gk*.45,FH*gk*.62,FH*gk*.5,C.a3,'opacity=".7"')+`</g>`;
stones.filter((p)=>p[1]<fy+1.5*fs).forEach((p)=>{fire+=stoneSvg(p[0],p[1],p[2]);});
fire+=bar([fx-9*fs,fy+1*fs],[fx+8*fs,fy-2.5*fs],3.6*fs,'#1a1208',[fx,fy-20*fs],lw*.6,.4)+bar([fx-8*fs,fy-2*fs],[fx+9*fs,fy+1.5*fs],3.6*fs,'#1a1208',[fx,fy-20*fs],lw*.6,.4);
fire+=`<g class="flame" data-css="transform-origin:${F(fx)}px ${F(fy)}px">`+_f(fx,fy,FH,1,C.a3)+_f(fx,fy,FH,.86,C.a2)+_f(fx+FH*.02,fy,FH,.66,C.a1)+_f(fx,fy,FH,.38,'#ffe2a0')+`</g>`;
let sp='';
for(let i=0;i<10;i+=1){const a=fx+(R()-.5)*FH*1.1,b=fy-FH*(1.1+R()*1.4);sp+=rect(a,b,Math.max(.9,1.1*fs),Math.max(.9,1.1*fs),i%2?C.a1:'#ffe2a0',`opacity="${F(.5 + R() * .5)}"`);}
fire+=`<g class="sparks">${sp}</g>`;
stones.filter((p)=>p[1]>=fy+1.5*fs).forEach((p)=>{fire+=stoneSvg(p[0],p[1],p[2]);});
L.push({cls:'glow',inner:fglow});
L.push({cls:'cfar',inner:crowdFar});
L.push({cls:'fire',inner:fire});
L.push({cls:'cnear',inner:crowd(nearF,true)});
{
const b=boards[1],P=b.P;
const lu=wide? .34:.16;
const fbx=P(lu,1)[0];
const baseX=fbx-4*s,baseY=hy+(yFo-hy)*(Math.abs(vpx-fbx)/Math.abs(vpx-(w-xo)))+8*s;
const topP=P(lu+.05,.22);
const wid=8*s;
const r1=[[baseX-wid,baseY],[topP[0]-wid*.8,topP[1]]],r2=[[baseX+wid,baseY],[topP[0]+wid*.8,topP[1]]];
let ld=bar(r1[0],r1[1],2*s,'#0a0d12',[fx,fy],lw,.6)+bar(r2[0],r2[1],2*s,'#0a0d12',[fx,fy],lw,.6);
const nR=wide?14:13;
for(let i=1;i<nR;i+=1){const t=i/nR;ld+=line([lerp(r1[0][0],r1[1][0],t),lerp(r1[0][1],r1[1][1],t)],[lerp(r2[0][0],r2[1][0],t),lerp(r2[0][1],r2[1][1],t)],_w,lw,.5);}
const t0=.5,pxm=lerp(baseX,topP[0],t0),pym=lerp(baseY,topP[1],t0);
const H=26*s*1.3;
const fxp=pxm,fyp=pym+4*s;
let pf='';
pf+=rect(fxp-H*.15,fyp-H*.8,H*.3,H*.46,C.a4,`rx="${F(H * .14)}"`)+rect(fxp-H*.15,fyp-H*.8,H*.1,H*.46,C.a1,`rx="${F(H * .05)}"`);
pf+=rect(fxp-H*.125,fyp-H*.36,H*.1,H*.36,C.a4)+rect(fxp+H*.025,fyp-H*.36,H*.1,H*.36,C.a4)+rect(fxp-H*.125,fyp-H*.36,H*.04,H*.36,C.a1);
pf+=circ(fxp-H*.13,fyp-H+H*.09,H*.088,C.a4)+circ(fxp-H*.155,fyp-H+H*.095,H*.06,C.a1);
const hand=[fxp+H*.36,fyp-H*.82],brush=[fxp+H*.6,fyp-H*.9];
pf+=strokeP(`M${F(fxp + H * .08)} ${F(fyp - H * .7)}L${F(hand[0])} ${F(hand[1])}`,C.a5,H*.075,'stroke-linecap="round"')+line([fxp+H*.08,fyp-H*.7],hand,C.a2,Math.max(.7,H*.02),.8);
pf+=line(hand,brush,'#0a0d12',Math.max(1,H*.04))+_p([[brush[0],brush[1]-H*.045],[brush[0]+H*.09,brush[1]-H*.05],[brush[0]+H*.09,brush[1]+H*.03],[brush[0],brush[1]+H*.035]],C.a2);
const pot=[baseX+20*s,baseY+2*s];
pf+=ell(pot[0]+4*s,pot[1]+1.2*s,7*s,1.8*s,'#05070a','opacity=".6"')+rect(pot[0]-4*s,pot[1]-6*s,8*s,6.5*s,'#10161f',`rx="${F(1 * s)}"`)+ell(pot[0],pot[1]-6*s,4*s,1.3*s,C.a2)+line([pot[0]-4*s,pot[1]-6*s],[pot[0]-4*s,pot[1]],C.a1,Math.max(.7,.6*s),.8);
L.push({cls:'ladder',inner:ld+K.shadow(fxp,fyp,H,fxp-fx,(fyp-fy)*.5,1.4,'#05070a',.5)+pf});
}
let pn='';
{
const fx0=wide?w*.13:w*.17,fy0=hy+(h-hy)*(wide? .53:.55),pw=26*s,ph2=38*s;
[[0,-.12,'#0e131b'],[10*s,-.05,'#10161f'],[20*s,.02,'#0b0f15']].forEach(([ox,lean,col])=>{
const x=fx0+ox,tl=[x+lean*ph2*.5,fy0-ph2],tr=[x+pw*.8+lean*ph2*.5,fy0-ph2*1.02];
pn+=_p([tl,tr,[x+pw*.8,fy0],[x,fy0]],col)+strokeP(pts([tl,tr,[x+pw*.8,fy0],[x,fy0]],true),_w,lw,'stroke-opacity=".3"')+line(tr,[x+pw*.8,fy0],C.a2,lw*1.4,.8)+line(tl,tr,C.a2,lw,.4);
});
pn+=ell(fx0+22*s,fy0+3*s,34*s,4*s,'#05070a','opacity=".5"');
pn+=circ(fx0+54*s,fy0-2*s,3.2*s,'#05070a')+rect(fx0+60*s,fy0-4.6*s,10*s,4.6*s,'#10161f')+line([fx0+60*s,fy0-4.6*s],[fx0+70*s,fy0-4.6*s],_w,lw,.4)+rect(fx0+62*s,fy0-6.2*s,6*s,1.8*s,'#10161f');
for(let i=0;i<7;i+=1){const x=R()*w,y=hy+(h-hy)*(.45+R()*.5),r=(2+R()*3.5)*s;if(Math.abs(x-fx)<w*.15)continue;pn+=ell(x,y,r*1.5,r*.6,'#0b0f15')+strokeP(`M${F(x - r * 1.5)} ${F(y)}Q${F(x)} ${F(y - r * 1.3)} ${F(x + r * 1.5)} ${F(y)}`,_w,lw,'stroke-opacity=".16"');}
let fp='';
for(let i=0;i<9;i+=1){const t=(i+1)/10,y=lerp(h*.98,fy+9*fs,Math.pow(t,1.15)),x=lerp(w*.47,fx,Math.pow(t,1.1))+(i%2?1:-1)*lerp(8*s,1.5*fs,t);fp+=`M${F(x)} ${F(y)}m${F(-1.4 * s * (1 - t * .7))} 0a${F(1.4 * s * (1 - t * .7))} ${F(2.4 * s * (1 - t * .7) * .5)} 0 1 0 ${F(2.8 * s * (1 - t * .7))} 0a${F(1.4 * s * (1 - t * .7))} ${F(2.4 * s * (1 - t * .7) * .5)} 0 1 0 ${F(-2.8 * s * (1 - t * .7))} 0`;}
pn+=strokeP(fp,_w,lw*.8,'stroke-opacity=".2"');
}
L.push({cls:'props',inner:pn});
let fo='';
const FG='#090c10';
fo+=fillP(`M0 ${F(h)}L0 ${F(h * .9)}Q${F(w * .2)} ${F(h * .87)} ${F(w * .4)} ${F(h * .93)}L${F(w * .42)} ${F(h)}Z`,FG)+fillP(`M${F(w)} ${F(h)}L${F(w)} ${F(h * .9)}Q${F(w * .8)} ${F(h * .87)} ${F(w * .62)} ${F(h * .94)}L${F(w * .6)} ${F(h)}Z`,FG);
for(let i=0;i<(wide?70:34);i+=1){
const left=i%2===0,x=left?R()*w*.28:w-R()*w*.28,y=h*(wide? .9:.86)+R()*h*.1,hh=(30+R()*70)*(wide?2:kv),bend=(R()-.5)*26*s*(wide? .8:1);
fo+=strokeP(`M${F(x)} ${F(y + 6)}Q${F(x + bend * .25)} ${F(y - hh * .5)} ${F(x + bend)} ${F(y - hh)}`,FG,(1.6+R()*1.4)*(wide?1.6:1))+line([x-.9,y],[x+bend*.25-.9,y-hh*.5],_w,.7,.2);
if(i%5===0)fo+=circ(x+bend,y-hh,1.1*s,C.a2,'opacity=".75"');
}
for(let i=0;i<(wide?50:26);i+=1){
const x=R()*w,y=hy+(h-hy)*(.3+R()*.7),hh=(4+R()*7)*s*(y-hy)/(h-hy)*1.2+2;
fo+=strokeP(`M${F(x)} ${F(y)}l${F((R() - .5) * 3 * s)} ${F(-hh)}M${F(x + 1.2 * s)} ${F(y)}l${F((R() - .5) * 4 * s)} ${F(-hh * .8)}`,_w,.7,'stroke-opacity=".12"');
}
L.push({cls:'fore',inner:fo});
return{layers:L,kind:'twosigns',fire:[fx,fy],lamps:lampSpecs};
},
enter(plate,d,ctx){
const lamps=plate.querySelectorAll('.lamp');
lamps.forEach((l,i)=>ctx.anim(l,[{opacity:0},{opacity:1,offset:.1},{opacity:.15,offset:.18},{opacity:1,offset:.3},{opacity:parseFloat(l.dataset.f)||.5}],{delay:d+i*160,duration:1000,easing:'linear'}));
ctx.anim(plate.querySelector('.flame'),[{transform:'scale(.15)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.65},{transform:'scale(1)',opacity:1}],{delay:d+350,duration:1100,easing:'cubic-bezier(.3,.7,.3,1)'});
ctx.anim(plate.querySelector('.fglow'),[{opacity:0},{opacity:1}],{delay:d+500,duration:900,easing:'linear'});
ctx.anim(plate.querySelector('.sparks'),[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{delay:d+900,duration:800});
plate.querySelectorAll('.lf').forEach((g)=>{
const r=parseFloat(g.dataset.css.split(':')[1])||0;
ctx.anim(g,[{opacity:0},{opacity:1}],{delay:d+700+r*(ctx.wide?4:8),duration:300,easing:'linear'});
});
const fp=(plate.__at||((p)=>p))((plate.__scene&&plate.__scene.fire)||[ctx.w/2,ctx.h/2]);
const bw=plate.clientWidth||ctx.w,bh=plate.clientHeight||ctx.h,reach=Math.ceil(Math.hypot(Math.max(fp[0],bw-fp[0]),Math.max(fp[1],bh-fp[1])))+2;
ctx.anim(ctx.lay('rays'),[{clipPath:`circle(0px at ${Math.round(fp[0])}px ${Math.round(fp[1])}px)`},{clipPath:`circle(${reach}px at ${Math.round(fp[0])}px ${Math.round(fp[1])}px)`}],{delay:d+800,duration:1300,easing:'cubic-bezier(.3,.2,.3,1)'});
return d+2200;
},
});
S.register('barge',{
build(w,h){
const wide=w>=760;
const cs=wide?h/425:1,u=Math.max(.8,K.unit(w,h)*(wide?1.2:1));
const lw=Math.max(.7,u*.85);
const R=K.rnd(63);
const hy=h*.22;
const sun=wide?{x:w*.68,y:hy-3,r:92}:{x:w*.33,y:hy-2,r:40};
const A=wide?[w*.619,h*.62]:[w*.18,h*.7],B=wide?[w*.936,h*.235]:[w*1.12,h*.39];
const Wl=(t)=>[lerp(A[0],B[0],t),lerp(A[1],B[1],t)];
const HQ0=54*cs,HQ1=36*cs;
const Hq=(t)=>lerp(HQ0,HQ1,t);
const Wt=(t)=>{const p=Wl(t);return[p[0],p[1]-Hq(t)];};
const persp=(t)=>lerp(1,.62,t);
const QT=(t,d)=>{const e=Wt(t),k=persp(t)*cs;return[e[0]+d*.22*k,e[1]-d*.5*k];};
const a0=wide? .1:.1,a1=wide? .84:.86;
const Wb0=wide?206:88,Wb1=wide?145:60;
const nv=[-.26,.96];
const Hd=10*cs,Hb=8*cs;
const tOf=(a)=>lerp(a0,a1,a);
const Wbt=(a)=>lerp(Wb0,Wb1,a);
const Fd=(a)=>{const p=Wl(tOf(a));return[p[0],p[1]-Hd];};
const Nw=(a)=>{const p=Wl(tOf(a)),wb=Wbt(a);return[p[0]+nv[0]*wb,p[1]+nv[1]*wb];};
const D=(a,b)=>{const f=Fd(a),n=Nw(a);return[lerp(f[0],n[0],b),lerp(f[1],n[1]-Hd,b)];};
const L=[];
L.push({cls:'sky',inner:K.skyBands(w,hy*1.02,[1.5,1.25,1.05,.95,.85,.8,.75])+K.stars(R,w,hy,wide?60:16,{x:sun.x,y:sun.y,r:sun.r*2.2},u)+K.birds(wide?[[w*.62,hy*.5,1],[w*.66,hy*.38,0],[w*.7,hy*.56,0]]:[[w*.6,hy*.55,0],[w*.66,hy*.42,1]],u)});
L.push({cls:'sun',inner:K.glow(sun.x,sun.y,sun.r,.55,1)+K.streaks(R,w,hy,sun.x,sun.r,u,wide?7:4,w*.7)+K.sunDiscs(sun.x,sun.y,sun.r,u)});
const far=K.ridge(w,hy+1,9*cs,22,{sharp:.3,rough:.05});
const far2=K.ridge(w,hy+3*cs,4*cs,35,{rough:.05});
let wat=K.fillRidge(far,hy+4,C.n3)+K.rims(far,sun,u,{reach:sun.r*4})+K.fillRidge(far2,hy+6,'#161e2b')+K.rims(far2,sun,u,{reach:sun.r*4});
{const lx=w*(wide? .16:.08),ly=hy-1,lh=17*cs;wat+=_p([[lx-2.2*cs,ly],[lx-1.2*cs,ly-lh],[lx+1.2*cs,ly-lh],[lx+2.2*cs,ly]],INK)+rect(lx-2*cs,ly-lh-2.4*cs,4*cs,2.4*cs,C.a2)+_p([[lx-2.6*cs,ly-lh-2.4*cs],[lx,ly-lh-5*cs],[lx+2.6*cs,ly-lh-2.4*cs]],INK)+strokeP(`M${F(lx - 2.2 * cs)} ${F(ly)}L${F(lx - 1.2 * cs)} ${F(ly - lh)}`,_w,lw,'stroke-opacity=".3"');}
for(let i=0;i<6;i+=1)wat+=rect(w*(.3+R()*.4),hy+1+R()*2*cs,1.4*cs,1.1*cs,C.a2,`opacity="${F(.4 + R() * .4)}"`);
const wb=wide?['#3b495c','#334154','#2d394a','#263240','#202a37','#1b2430','#151d28']:['#10161f','#0f151d','#0e131b','#0d1219','#0c1117','#0b0f15','#0a0e13'];
wb.forEach((c,i)=>{const y0=hy+3+(h-hy)*Math.pow(i/wb.length,1.5),y1=hy+3+(h-hy)*Math.pow((i+1)/wb.length,1.5);wat+=rect(0,y0,w,y1-y0+1,c);});
for(let i=0;i<20;i+=1){
const t=i/19,y=hy+4+Math.pow(t,1.5)*(h-hy)*.92;
const ww=(10+210*Math.pow(t,1.05)*(wide?1.15:.52))*(wide?1.3:1)*(.8+R()*.4);
const th=(1.2+t*8.5)*(wide?1.5:1);
const col=t<.3?(i%2?C.a1:C.a2):t<.6?(i%2?C.a2:C.a3):(i%2?C.a3:C.a4);
wat+=rect(sun.x-ww/2+(R()-.5)*8*cs*t,y,ww,th,col,`opacity="${F(.95 - t * .45)}"`);
if(i%2===0)wat+=rect(sun.x-ww*.3,y+th*.15,ww*.6,Math.max(.5,th*.25),'#ffe2a0',`opacity="${F(.5 * (1 - t))}"`);
}
let rip='';
for(let k=0;k<(wide?70:38);k+=1){
const t=Math.pow(R(),1.4),y=hy+6+t*(h-hy-8),x=R()*w,len=(6+t*40+R()*20)*cs*(wide? .6:1);
if(wide&&x<w*.55&&y>h*.44)continue;
rip+=`M${F(x)} ${F(y)}h${F(len)}`;
}
wat+=strokeP(rip,_w,.7,'stroke-opacity=".09"');
L.push({cls:'water',inner:wat});
const bspec=wide
?[[.42,.365],[.18,.34],[.51,.335],[.26,.302],[.59,.30],[.37,.27],[.67,.245],[.09,.265],[.31,.235]]
:[[.13,.63],[.05,.49],[.27,.44],[.17,.37],[.42,.30],[.30,.27],[.56,.235],[.09,.285],[.46,.25]];
const fin=[.7,.5,.22,.08,0,0,0,0,0];
const qref=Wl(.55);
let boats='';
bspec.forEach(([fxr,fyr],bi)=>{
const bx=fxr*w,by=fyr*h;
const Lb=(7+(by-hy)*.125*(wide?1.3:1))*(wide?1.75:1);
const dirq=[qref[0]-bx,qref[1]-by],dql=Math.hypot(dirq[0],dirq[1])||1,wx=dirq[0]/dql,wy=dirq[1]/dql*.55;
const X0=bx,Y0=by;
const hullP=[[X0-.5*Lb,Y0-.15*Lb],[X0-.25*Lb,Y0-.085*Lb],[X0+.05*Lb,Y0-.06*Lb],[X0+.3*Lb,Y0-.08*Lb],[X0+.5*Lb,Y0-.12*Lb],[X0+.4*Lb,Y0+.08*Lb],[X0+.1*Lb,Y0+.13*Lb],[X0-.3*Lb,Y0+.1*Lb],[X0-.43*Lb,Y0+.02*Lb]];
const topEdge=hullP.slice(0,5);
const sx0=X0+.5*Lb,sy0=Y0-.02*Lb;
let g='';
g+=line([sx0,sy0],[sx0+wx*Lb*3.2,sy0+wy*Lb*3.2-wx*0],_w,lw*.8,F(.3-bi*.015))+line([sx0,sy0+Lb*.07],[sx0+wx*Lb*2.6,sy0+Lb*.07+wy*Lb*2.6+Lb*.12],_w,lw*.8,F(.2-bi*.01));
g+=strokeP(`M${F(X0 - .55 * Lb)} ${F(Y0 + .1 * Lb)}h${F(.18 * Lb)}M${F(X0 + .32 * Lb)} ${F(Y0 + .1 * Lb)}h${F(.2 * Lb)}`,_w,lw*.8,'stroke-opacity=".4"')+rect(X0-.3*Lb,Y0+.2*Lb,.6*Lb,Math.max(.8,.05*Lb),'#05070a','opacity=".5"');
g+=_p(hullP,'#07090d')+strokeP(pts(hullP,true),_w,lw*.8,'stroke-opacity=".28" stroke-linejoin="round"')+strokeP(pts(topEdge),_w,lw*1.3,'stroke-opacity=".6"');
const rc=[X0+.02*Lb,Y0-.06*Lb],rh=Lb*.42;
const oarEnd=[X0-.17*Lb,Y0+.17*Lb];
const oar=line([X0-.03*Lb,Y0-.1*Lb],oarEnd,_w,lw*.9,.65)+_p([oarEnd,[oarEnd[0]-.05*Lb,oarEnd[1]+.015*Lb],[oarEnd[0]-.045*Lb,oarEnd[1]+.05*Lb]],_w,'opacity=".6"');
const fig=(body,head,st)=>rect(rc[0]-rh*.17,rc[1]-rh*.62,rh*.34,rh*.62,body,`rx="${F(rh * .14)}" ${st || ''}`)+circ(rc[0]-rh*.02,rc[1]-rh*.76,rh*.13,head,st||'');
g+=fig('#1a2331','#1a2331',`stroke="#fff" stroke-opacity=".38" stroke-width="${F(Math.max(.4, lw * .6))}"`)+oar;
const am=fig(C.a3,C.a1)+strokeP(pts(topEdge),C.a2,lw*1.4,'stroke-opacity=".9"')+line([sx0,sy0],[sx0+wx*Lb*1.2,sy0+wy*Lb*1.2],C.a3,lw*.8,.5);
g+=`<g class="bl" data-f="${fin[bi]}" opacity="${fin[bi]}">${am}</g>`;
const toQ=[qref[0]-bx,qref[1]-by],tl=Math.hypot(toQ[0],toQ[1])||1,dd=(wide?70:30)-bi*(wide?3:1.6);
boats+=`<g class="bt" data-css="--v:${F(toQ[0] / tl * dd)},${F(toQ[1] / tl * dd)}">${g}</g>`;
});
L.push({cls:'boats',inner:boats});
let qw='';
qw+=_p([Wl(0),Wl(1),Wt(1),Wt(0)],'#101720');
{const e=[nv[0]*20*cs,nv[1]*20*cs];qw+=_p([Wl(0),Wt(0),[Wt(0)[0]+e[0],Wt(0)[1]+e[1]],[Wl(0)[0]+e[0],Wl(0)[1]+e[1]]],'#0a0e14')+strokeP(pts([[Wt(0)[0]+e[0],Wt(0)[1]+e[1]],[Wl(0)[0]+e[0],Wl(0)[1]+e[1]],Wl(0)]),_w,lw,'stroke-opacity=".3"');}
for(let k=1;k<7;k+=1){const f=k/7;qw+=strokeP(pts([0,.25,.5,.75,1].map((t)=>{const a=Wl(t),b=Wt(t);return[lerp(a[0],b[0],f),lerp(a[1],b[1],f)];})),_w,.8,'stroke-opacity=".16"');}
let jt='';
for(let k=0;k<=60;k+=1){const t=k/60,a=Wl(t),b=Wt(t),f0=(k%2)*.14,f1=f0+.14;for(let r=0;r<7;r+=1){if((k+r)%2)continue;const f=(r+f0*7)/7;jt+=`M${F(lerp(a[0], b[0], f))} ${F(lerp(a[1], b[1], f))}L${F(lerp(a[0], b[0], Math.min(1, f + .1)))} ${F(lerp(a[1], b[1], Math.min(1, f + .1)))}`;}void f1;}
qw+=strokeP(jt,_w,.7,'stroke-opacity=".12"');
[[0,1,C.a5,.65],[0,.6,C.a4,.4]].forEach(([f0,f1,col,op])=>{const tA=.12,tB=.9;qw+=_p([Wl(tA),Wl(tB),[lerp(Wl(tB)[0],Wt(tB)[0],.55*f1),lerp(Wl(tB)[1],Wt(tB)[1],.55*f1)],[lerp(Wl(tA)[0],Wt(tA)[0],.55*f1),lerp(Wl(tA)[1],Wt(tA)[1],.55*f1)]],col,`opacity="${op}"`);void f0;});
qw+=line(Wt(0),Wt(1),_w,Math.max(1,u*1.3),.55);
const dmax=72;
const topPoly=[Wt(0),Wt(1),QT(1,dmax),QT(0,dmax)];
qw+=_p(topPoly,'#0f141c')+_p([Wt(0),Wt(1),QT(1,7),QT(0,7)],'#1b2432')+line(QT(0,7),QT(1,7),_w,lw,.2);
let pv='';
for(let k=0;k<=30;k+=1){const t=k/30;pv+=`M${F(Wt(t)[0])} ${F(Wt(t)[1])}L${F(QT(t, dmax)[0])} ${F(QT(t, dmax)[1])}`;}
for(let k=1;k<=8;k+=1){const d=7+k*k*1.6;pv+=`M${F(QT(0, d)[0])} ${F(QT(0, d)[1])}L${F(QT(1, d)[0])} ${F(QT(1, d)[1])}`;}
qw+=strokeP(pv,_w,.7,'stroke-opacity=".06"');
[[.5,30,'#201509',80],[.5,30,'#2a1c0c',58],[.5,30,'#36240d',38]].forEach(([t,d,col,rr])=>{const c=QT(t,d);qw+=ell(c[0],c[1],rr*cs*1.2,rr*cs*.38,col,'opacity=".8"');});
{
const sh=[];
for(let k=0;k<14;k+=1){const t=.18+k*.058,e=QT(t,dmax),hh=(10+((k*7)%5)*5)*cs*persp(t),ww=(30+((k*3)%4)*8)*cs*persp(t);sh.push([e,hh,ww,k]);}
sh.forEach(([e,hh,ww,k])=>{
qw+=rect(e[0]-ww/2,e[1]-hh,ww,hh+2,INK)+(k%3===0?_p([[e[0]-ww/2,e[1]-hh],[e[0],e[1]-hh-ww*.22],[e[0]+ww/2,e[1]-hh]],INK):'')+line([e[0]-ww/2,e[1]-hh],[e[0]+ww/2,e[1]-hh],_w,lw,.22)+line([e[0]-ww/2,e[1]-hh],[e[0]-ww/2,e[1]],_w,lw,.2);
if(k%2===0)qw+=rect(e[0]-ww*.15,e[1]-hh*.55,ww*.12,hh*.2,C.a2,'opacity=".8"')+rect(e[0]+ww*.1,e[1]-hh*.55,ww*.12,hh*.2,C.a3,'opacity=".8"');
});
const cb=QT(.34,dmax-8);
qw+=K.pylon(cb[0],cb[1],52*cs*persp(.34),_w,.45);
}
L.push({cls:'quay',inner:qw});
let bg='';
const outline=[];
for(let i=0;i<=12;i+=1)outline.push(i/12*.88);
{
const lowE=[];for(let i=0;i<=12;i+=1){const n=Nw(outline[i]);lowE.push([n[0],n[1]+3*cs]);}
const bowP=[];for(let i=0;i<=8;i+=1){const u2=i/8,a=.88+.12*u2,b=1-.55*Math.pow(u2,1.5);const f=Fd(a),n=Nw(a);bowP.push([lerp(f[0],n[0],b),lerp(f[1]+Hd,n[1],b)+3*cs]);}
const sPoly=lowE.concat(bowP).concat([Wl(tOf(1))]).concat(outline.slice().reverse().map((a)=>Wl(tOf(a))));
bg+=_p(sPoly.map((p)=>[p[0]-5*cs,p[1]+6*cs]),'#05070a','opacity=".7"');
[[1.5,'#14100b'],[1.25,'#1c140a'],[1.0,'#281b0c']].forEach(([k,col])=>{const c0=Nw(.45),rx=(Wl(tOf(.9))[0]-Wl(tOf(.0))[0])*.5*k;bg+=ell(c0[0]+rx*.5,c0[1]-6*cs,rx,Wbt(.5)*.55*k,col,'opacity=".55"');});
for(let k=0;k<6;k+=1){const a=.08+k*.15,n=Nw(a);bg+=rect(n[0]-16*cs+(k%2)*6*cs,n[1]+(5+k%3*3)*cs,30*cs,1.8*cs,k%2?C.a4:C.a3,`opacity="${F(.55 - k * .04)}"`);}
bg+=strokeP(pts(lowE.map((p)=>[p[0]-2,p[1]-2*cs])),_w,lw,'stroke-opacity=".3"');
let fo='';
for(let i=0;i<12;i+=1){const n=Nw(i/12*.85+.03);fo+=`M${F(n[0] - 10 * cs)} ${F(n[1] + 2.2 * cs)}h${F(16 * cs)}`;}
bg+=strokeP(fo,_w,lw*.8,'stroke-opacity=".22"');
}
const deckPts=[];
for(let i=0;i<=12;i+=1)deckPts.push(D(i/12*.88,0));
for(let i=0;i<=8;i+=1){const u2=i/8,a=.88+.12*u2,b=.55*Math.pow(u2,1.5);deckPts.push(D(a,b));}
for(let i=8;i>=0;i-=1){const u2=i/8,a=.88+.12*u2,b=1-.55*Math.pow(u2,1.5);deckPts.push(D(a,b));}
for(let i=12;i>=0;i-=1)deckPts.push(D(i/12*.88,1));
bg+=_p(deckPts,'#3a260e')+_p(deckPts,C.a4,'opacity=".6"');
let pk='';
for(let j=1;j<9;j+=1){const b=j/9;pk+=`M${F(D(0, b)[0])} ${F(D(0, b)[1])}L${F(D(.86, b)[0])} ${F(D(.86, b)[1])}`;}
bg+=strokeP(pk,C.a3,.7,'stroke-opacity=".45"');
let pk2='';
for(let i=1;i<30;i+=1){const a=i/30;if(a>.88)break;pk2+=`M${F(D(a, 0)[0])} ${F(D(a, 0)[1])}L${F(D(a, 1)[0])} ${F(D(a, 1)[1])}`;}
bg+=strokeP(pk2,'#050608',.6,'stroke-opacity=".3"');
const farTop=deckPts.slice(0,12+1+9).map((p)=>[p[0],p[1]-Hb]);
const farBase=deckPts.slice(0,12+1+9);
bg+=_p(farBase.concat(farTop.slice().reverse()),'#2a1c0c')+_p(farBase.concat(farTop.slice().reverse()),C.a4,'opacity=".55"');
bg+=strokeP(pts(farBase.map((p,i)=>[p[0],lerp(p[1],farTop[i][1],.5)])),C.a3,lw,'stroke-opacity=".5"');
let ps='';
for(let i=0;i<farBase.length;i+=2)ps+=`M${F(farBase[i][0])} ${F(farBase[i][1])}L${F(farTop[i][0])} ${F(farTop[i][1])}`;
bg+=strokeP(ps,'#05070a',lw*1.3,'stroke-opacity=".6"')+strokeP(pts(farTop),_w,lw*1.2,'stroke-opacity=".6"');
let bench='';
const NR=8,NC=3;
for(let i=0;i<NR;i+=1){const a=.05+(i+.5)/NR*.8+.03;const p=D(a+.03,.06),q=D(a+.03,.9);bench+=_p([p,q,[q[0],q[1]-2*cs],[p[0],p[1]-2*cs]],'#1a1208')+line([p[0],p[1]-2*cs],[q[0],q[1]-2*cs],C.a3,lw*.7,.4);}
bg+=bench;
const people=[];
for(let i=0;i<NR;i+=1)for(let j=0;j<NC;j+=1){
const a=.05+(i+.5)/NR*.8+(R()-.5)*.006,b=.16+j*.31+(R()-.5)*.04;
const p=D(a,b),sc=lerp(1,.74,a);
people.push({p,H:21*cs*sc,dir:j===1?-1:1});
}
people.sort((m,n)=>m.p[1]-n.p[1]);
let ppl='';
people.forEach((q)=>{ppl+=_s(q.p[0],q.p[1],q.H,q.dir,'lit');});
bg+=ppl;
{
const nearTop=[],nearBase=[];
for(let i=0;i<=12;i+=1){const a=i/12*.88,n=Nw(a);nearBase.push(n);nearTop.push([n[0],n[1]-Hd-Hb]);}
for(let i=1;i<=8;i+=1){const u2=i/8,a=.88+.12*u2,b=1-.55*Math.pow(u2,1.5);const f=Fd(a),n=Nw(a);const p=[lerp(f[0],n[0],b),lerp(f[1]+Hd,n[1],b)];nearBase.push(p);nearTop.push([p[0],p[1]-Hd-Hb-u2*5*cs]);}
bg+=_p(nearBase.concat(nearTop.slice().reverse()),'#0b0f15');
const lev=(f)=>nearBase.map((p,i)=>[p[0],lerp(p[1],nearTop[i][1],f)]);
bg+=_p(lev(.62).concat(nearTop.slice().reverse()),'#131a24');
bg+=strokeP(pts(lev(.62)),'#05070a',lw*1.4,'stroke-opacity=".8"')+strokeP(pts(lev(.3)),_w,lw*.7,'stroke-opacity=".12"')+strokeP(pts(lev(.82)),_w,lw*.7,'stroke-opacity=".12"');
bg+=strokeP(pts(lev(.97)),C.a2,lw*1.2,'stroke-opacity=".6"')+strokeP(pts(nearTop),_w,lw*1.5,'stroke-opacity=".7"');
let st='';
for(let i=0;i<nearBase.length;i+=2)st+=`M${F(nearTop[i][0])} ${F(nearTop[i][1])}v${F(-4 * cs)}`;
bg+=strokeP(st,_w,lw,'stroke-opacity=".45"')+strokeP(pts(nearTop.map((p)=>[p[0],p[1]-4*cs])),_w,lw*.9,'stroke-opacity=".4"');
const s0=nearTop[0],s1=farTop[0];
bg+=strokeP(pts([[s0[0],s0[1]-4*cs],[s1[0],s1[1]]]),_w,lw*1.1,'stroke-opacity=".5"')+line(nearBase[0],nearTop[0],_w,lw,.35);
}
const lantS=D(.03,.3),lantB=D(.95,.45);
let lamps='';
const lan=(p,hgt)=>{
const top=[p[0],p[1]-hgt];
lamps+=`<g class="lant">`+ell(top[0],top[1]+6*cs,40*cs,17*cs,C.a5,'opacity=".5"')+ell(top[0],top[1]+6*cs,25*cs,10.5*cs,C.a4,'opacity=".5"')+circ(top[0],top[1],8*cs,C.a4,'opacity=".6"')
+circ(top[0],top[1],5.2*cs,C.a3)+circ(top[0],top[1],3.4*cs,C.a1)+rect(top[0]-4*cs,top[1]-6.5*cs,8*cs,1.2*cs,'#0a0d12')+`</g>`;
return strokeP(`M${F(p[0])} ${F(p[1])}V${F(top[1])}`,_w,lw*1.5,'stroke-opacity=".8"');
};
bg+=lan(lantS,36*cs)+lan(lantB,32*cs);
{
const ga=.42,dq=D(ga,.12),dq2=D(ga+.05,.12),qq=QT(tOf(ga),10),qq2=QT(tOf(ga+.05),10);
bg+=_p([dq,dq2,qq2,qq],'#1c140a')+strokeP(`M${F(dq[0])} ${F(dq[1])}L${F(qq[0])} ${F(qq[1])}M${F(dq2[0])} ${F(dq2[1])}L${F(qq2[0])} ${F(qq2[1])}`,_w,lw,'stroke-opacity=".55"');
let cr='';
for(let i=1;i<7;i+=1){const t=i/7;cr+=`M${F(lerp(dq[0], qq[0], t))} ${F(lerp(dq[1], qq[1], t))}L${F(lerp(dq2[0], qq2[0], t))} ${F(lerp(dq2[1], qq2[1], t))}`;}
bg+=strokeP(cr,C.a3,.8,'stroke-opacity=".7"');
const hr=(a,b)=>`M${F(a[0])} ${F(a[1] - 7 * cs)}L${F(b[0])} ${F(b[1] - 7 * cs)}`;
bg+=strokeP(hr(dq,qq)+hr(dq2,qq2),_w,lw*.9,'stroke-opacity=".55"');
}
L.push({cls:'barge',inner:bg});
let pr='';
const bol=(t,d)=>{const p=QT(t,d),r=3.8*cs*persp(t);return{p,r};};
[[.14,5],[.36,5],[.62,5],[.86,5]].forEach(([t,d])=>{
const{p,r}=bol(t,d);
pr+=ell(p[0]+r*.6,p[1]+r*.6,r*1.4,r*.5,'#05070a','opacity=".6"')+rect(p[0]-r,p[1]-r*1.7,r*2,r*1.7,'#0a0d12')+ell(p[0],p[1],r,r*.45,'#0a0d12')+ell(p[0],p[1]-r*1.7,r,r*.45,'#222d3d')
+line([p[0]-r,p[1]-r*1.7],[p[0]-r,p[1]],_w,lw,.45)+line([p[0]+r,p[1]-r*1.7],[p[0]+r,p[1]],C.a2,lw*.9,.5);
});
const moor=(a,t,d)=>{const c=D(a,.12),c2=[c[0],c[1]-Hb],p=bol(t,d).p,p2=[p[0],p[1]-4*cs];const mx=(c2[0]+p2[0])/2,my=Math.max(c2[1],p2[1])+5*cs;return strokeP(`M${F(c2[0])} ${F(c2[1])}Q${F(mx)} ${F(my)} ${F(p2[0])} ${F(p2[1])}`,_w,Math.max(.9,u*1.1),'stroke-opacity=".65"');};
pr+=moor(.84,.86,5)+moor(.1,.14,5);
{
const base=QT(wide?.714:.78,40),mh=(wide?66:92)*cs*persp(wide?.714:.78);
pr+=K.pylon(base[0],base[1],mh*1.25,_w,.6);
const top=[base[0],base[1]-mh*1.25*.8];
const jib=[top[0]-64*cs,top[1]+10*cs];
pr+=line(top,jib,_w,Math.max(1,u*1.3),.75)+line([top[0],top[1]-13*cs],jib,_w,lw*.8,.45)+line([top[0],top[1]-13*cs],top,_w,lw,.5);
const hk=[jib[0],jib[1]+40*cs];
pr+=line(jib,hk,_w,lw,.55)+`<path d="M${F(hk[0] - 2.4 * cs)} ${F(hk[1])}v${F(4 * cs)}a${F(3 * cs)} ${F(3 * cs)} 0 1 0 ${F(5 * cs)} 0" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="${F(Math.max(1, u * 1.2))}"/>`;
pr+=rect(top[0]-4*cs,top[1]-2.5*cs,8*cs,5*cs,'#0a0d12')+circ(top[0]+6*cs,top[1]-13*cs,1.5*cs,C.a2);
}
const crate=(x,y,sz,lit)=>{
const dx=sz*.55,dy=sz*.3;
return _p([[x,y-sz],[x+sz,y-sz],[x+sz,y],[x,y]],lit?'#241809':'#0b0f15')+_p([[x+sz,y-sz],[x+sz+dx,y-sz-dy],[x+sz+dx,y-dy],[x+sz,y]],'#06080b')
+_p([[x,y-sz],[x+dx,y-sz-dy],[x+sz+dx,y-sz-dy],[x+sz,y-sz]],'#1c2635')
+strokeP(pts([[x,y-sz],[x+sz,y-sz],[x+sz,y],[x,y],[x,y-sz]])+`M${F(x)} ${F(y)}L${F(x + sz)} ${F(y - sz)}`,_w,lw*.8,'stroke-opacity=".28"')+line([x,y-sz],[x+dx,y-sz-dy],_w,lw,.45)+line([x+dx,y-sz-dy],[x+sz+dx,y-sz-dy],_w,lw,.45)+(lit?line([x,y-sz],[x,y],C.a2,lw*1.3,.8):'');
};
{const c1=QT(.66,22),c2=QT(.74,30);pr+=crate(c1[0],c1[1],17*cs,true)+crate(c1[0]+21*cs,c1[1]+2*cs,14*cs,false)+crate(c1[0]+2*cs,c1[1]-18*cs,12*cs,false)+crate(c2[0]+10*cs,c2[1]+6*cs,11*cs,true);}
{
const hp=QT(.26,18),H=21*cs;
pr+=K.shadow(hp[0],hp[1],H,1,.4,1.6,'#05070a',.55);
const lx=hp[0],ly=hp[1];
pr+=rect(lx-H*.12,ly-H*.34,H*.09,H*.34,C.a3)+rect(lx+H*.03,ly-H*.34,H*.09,H*.34,C.a3);
pr+=_p([[lx-H*.16,ly-H*.34],[lx+H*.12,ly-H*.34],[lx+H*.32,ly-H*.62],[lx+H*.06,ly-H*.68]],C.a3)+_p([[lx-H*.16,ly-H*.34],[lx-H*.04,ly-H*.34],[lx+H*.1,ly-H*.66],[lx+H*.06,ly-H*.68]],C.a1);
pr+=circ(lx+H*.4,ly-H*.68,H*.085,C.a1);
pr+=strokeP(`M${F(lx + H * .14)} ${F(ly - H * .52)}L${F(lx + H * .5)} ${F(ly - H * .22)}`,C.a3,H*.06,'stroke-linecap="round"');
const cx0=lx+H*.6,cy0=ly-H*.08;
pr+=ell(cx0,cy0,H*.3,H*.12,'#2a1c0c')+ell(cx0,cy0,H*.22,H*.085,'none',`stroke="${C.a3}" stroke-width="${F(Math.max(.8, H * .03))}"`)+ell(cx0,cy0,H*.13,H*.05,'none',`stroke="${C.a3}" stroke-width="${F(Math.max(.8, H * .03))}"`)+strokeP(`M${F(cx0 - H * .3)} ${F(cy0)}Q${F(cx0 - H * .5)} ${F(cy0 + H * .1)} ${F(cx0 - H * .8)} ${F(cy0 + H * .05)}`,C.a3,Math.max(.8,H*.03));
}
{const lp=QT(.7,46),hh=40*cs;pr+=line(lp,[lp[0],lp[1]-hh],_w,lw*1.2,.6)+circ(lp[0],lp[1]-hh,3*cs,C.a2)+ell(lp[0],lp[1]-hh+2,9*cs,4*cs,C.a5,'opacity=".5"');}
L.push({cls:'props',inner:pr});
L.push({cls:'lants',inner:lamps});
let piles='';
[[.05,.78,1],[.12,.86,1.15],[.2,.93,1.3]].forEach(([fx2,fy2,k])=>{
const x=w*(wide?fx2*3.4:fx2),y=h*(wide?fy2*.96:fy2),pw=3.4*cs*k,ph=26*cs*k;
if(wide||x>w*.3)return;
piles+=ell(x+pw*.3,y+1.5*cs,pw*3.4,pw*.8,'none',`stroke="#fff" stroke-opacity=".16" stroke-width="${F(lw)}"`)+ell(x+pw*.3,y+1.5*cs,pw*5.6,pw*1.3,'none',`stroke="#fff" stroke-opacity=".08" stroke-width="${F(lw)}"`)+rect(x-pw/2,y-ph,pw,ph,'#0a0d12')+line([x-pw/2,y-ph],[x-pw/2,y],_w,lw,.4)+ell(x,y-ph,pw/2,pw*.22,'#222d3d')+strokeP(`M${F(x - pw / 2)} ${F(y - ph * .3)}q${F(pw / 2)} ${F(pw * .5)} ${F(pw)} 0`,C.a3,lw*1.2,'stroke-opacity=".6"');
});
L.push({cls:'fore',inner:piles+fillP(`M0 ${F(h)}L0 ${F(h * .88)}Q${F(w * .12)} ${F(h * .93)} ${F(w * .26)} ${F(h)}Z`,'#090c10')+strokeP(`M0 ${F(h * .88)}Q${F(w * .12)} ${F(h * .93)} ${F(w * .26)} ${F(h)}`,_w,lw,'stroke-opacity=".14"')});
return{layers:L,kind:'barge'};
},
enter(plate,d,ctx){
plate.querySelectorAll('.bt').forEach((b,i)=>{
const v=(b.dataset.css.split(':')[1]||'0,0').split(',').map(parseFloat);
ctx.anim(b,[{transform:`translate(${v[0]}px,${v[1]}px)`},{transform:'none'}],{delay:d+100+i*120,duration:800,easing:'cubic-bezier(.3,.6,.3,1)'});
const bl=b.querySelector('.bl');
if(bl)ctx.anim(bl,[{opacity:1},{opacity:parseFloat(bl.dataset.f)||0}],{delay:d+100+i*120,duration:800,easing:'linear'});
});
plate.querySelectorAll('.lant').forEach((l,i)=>ctx.anim(l,[{opacity:0},{opacity:1,offset:.5},{opacity:.6,offset:.65},{opacity:1}],{delay:d+1500+i*180,duration:700,easing:'linear'}));
return d+2300;
},
});
})(window.Scenes);
