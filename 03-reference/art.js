/* Tidewell · every visible prop is drawn here with Canvas paths. No image or font requests. */
(function(make){
 if(typeof module==='object') module.exports=make(require('./engine.js'));
 else globalThis.WellArt=make(Tidewell);
})(function(E){
'use strict';
const {PI,sin,cos,abs,floor}=Math,TAU=2*PI;
const sea='#123a43',ice='#a3efdc',amber='#ffc45f',pale='#fff2ce',ink='#082634';
const rnd=(i)=>{const v=sin(24.732*i+4.12)*73291.624;return v-floor(v)};
function artist(c){
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const round=(x,y,w,h,r,col)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()};
 const disc=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()};
 const oval=(x,y,rx,ry,col)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill()};
 const ring=(x,y,r,col,w=1)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 const path=(pts,col,w=0)=>{c.beginPath();for(let i=0;i<pts.length;i+=2)i?c.lineTo(pts[i],pts[i+1]):c.moveTo(pts[i],pts[i+1]);if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}};
 const text=(v,x,y,size,col=pale,wt=700,align='center')=>{c.fillStyle=col;c.font=wt+' '+size+'px "Microsoft YaHei","PingFang SC",Arial,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(v,x,y)};
 const light=(x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(16,111,120,0)');box(x-r,y-r,2*r,2*r,g)};
 const grad=(a,b,top,bottom)=>{const g=c.createLinearGradient(0,a,0,b);g.addColorStop(0,top);g.addColorStop(1,bottom);return g};
 function spark(x,y,r,col){path([x,y-r,x+r*.19,y-r*.19,x+r*.76,y,x+r*.19,y+r*.19,x,y+r,x-r*.19,y+r*.19,x-r*.76,y,x-r*.19,y-r*.19],col)}
 function arch(x,y,r,h,fill,stroke,bw=4){
  c.beginPath();c.moveTo(x-r,y+h);c.lineTo(x-r,y);c.arc(x,y,r,PI,TAU);c.lineTo(x+r,y+h);
  if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=bw;c.strokeStyle=stroke;c.stroke()}
 }
 function wheel(x,y,r,spin,main,trim,spokes){
  c.save();c.translate(x,y);c.rotate(spin);
  for(let z=0;z<spokes;z++){c.rotate(TAU/spokes);box(-r*.038,0,r*.076,r*.97,main);box(-r*.099,-r*1.075,r*.198,r*.20,main)}
  ring(0,0,r*.9,main,r*.17);ring(0,0,r*.89,trim,1.35);disc(0,0,r*.24,main);ring(0,0,r*.195,trim,1.5);
  c.restore()
 }
 function back(s,t){
  const a=s.cam,day=1-a/992;
  const sky=c.createLinearGradient(0,0,0,640);sky.addColorStop(0,day>.85?'#327777':'#19565e');sky.addColorStop(.52,'#103f4d');sky.addColorStop(1,'#092c3c');box(0,0,480,640,sky);
  light(226,99,300,'rgba(71,210,183,.21)');
  c.save();c.translate(0,-(a*.48%324));
  for(let i=0;i<4;i++){
    const y=-148+i*324;
    arch(240,y+140,185,185,'#103744','#24525b',10);
    arch(240,y+143,169,184,grad(y-35,y+312,'#21616a','#0e3844'),'#0b333e',6);
    arch(240,y+135,125,180,grad(y+10,y+324,'#378580','#134b58'),'#285e62',3);
    for(let j=-3;j<=3;j++){
      const x=240+32*j,h=Math.sqrt(125**2-(32*j)**2);
      box(x-1.2,y+136-h,2.4,h+175,'rgba(6,45,55,.24)');
      disc(x,y+138-h,3.5,'#23565b');
    }
    for(let j=0;j<19;j++){
      const x=j*26,w=17+rnd(i*13+j)*32,h=45+rnd(i*26+j)*112;
      box(x,y+316-h,w,h,'#174854');
      box(x-3,y+312-h,w+5,5,'#1b5460');
      if(j%4===0)box(x+6,y+331-h,3,14,'#397471');
    }
    for(let z=0;z<3;z++){
      const x=68+z*97;box(x,y+275,8,61,'#0c3642');box(x+82,y+268,33,56,'#0c3642');
    }
    box(25,y+283,430,29,'#0d3642');box(25,y+280,430,6,'#296069');
    for(let j=1;j<17;j++)box(20+j*26,y+251,3,29,'#143f49');
    box(32,y+252,413,3,'#194954');
  }c.restore();
  c.save();c.translate(0,-a*.73);
  for(let j=0;j<6;j++){
   const y=161+j*259;
   if(y-a*.73 < -145||y-a*.73>785)continue;
   const x=j%2?407:66;
   wheel(x,y,81,t*.058*(j%2?1:-1),'#113d46','#225660',12);
   wheel(x+(j%2?-94:94),y+62,36,-t*.123*(j%2?1:-1),'#133f47','#285a60',10);
  }c.restore();
  for(let i=0;i<3;i++){
   const dx=64+i*125+sin(t*.12+i)*8;
   path([dx,-10,dx+31+i*14,-10,dx-70,605,dx-202,605],'rgba(184,255,216,.036)');
  }
  if(a<290){
    c.save();c.globalAlpha=Math.max(0,1-a/290);light(102,8,230,'rgba(255,205,117,.76)');
    path([48,0,150,0,283,420,17,374],'rgba(255,221,147,.08)');c.restore();
  }
  for(let i=0;i<57;i++){
    const x=35+rnd(i+47)*403+sin(t*.5+i)*8,y=((rnd(33*i+92)*720-t*(3+i%7)-a*.3)%720+720)%720-30;
    disc(x,y,.65+1.12*rnd(i+992),'rgba(172,249,218,'+(.17+.29*rnd(i+339))+')');
    if(i%11===3)spark(x,y,2.7+sin(t*1.5+i),'rgba(254,226,153,.76)')
  }
 }
 function edges(cam,t){
  for(const right of [0,1]){
   c.save();if(right){c.translate(480,0);c.scale(-1,1)}
   box(0,0,28,640,'#071e29');box(24,0,5,640,'#0f3b43');box(26,0,2,640,'#3e6965');
   for(let j=-1;j<20;j++){
    const n=floor(cam/40)+j,y=n*40-cam,r=rnd(n+right*42);
    const length=21+floor(7*r);
    round(-3,y+1,length,38,3,r>.5?'#16414a':'#153942');box(0,y+2,length-4,2,'#2c5457');box(length-5,y+4,2,31,'#1c464a');
    if(n%4===1){round(0,y+5,32,9,2,'#0b2932');box(1,y+5,29,3,'#46746a');disc(16,y+10,2,'#567c70')}
    for(let k=0;k<4;k++)box(27,y+1+k*10,k?3:7,k?1:1.8,k?'#426b65':'#84b8a3');
    if((n+right*3)%7===0){
     const len=25+floor(38*r);path([4,y+17,25,y+8,39,y+24,32,y+len,23,y+16,16,y+len*.78,10,y+12],'#0d4b48');
     for(let q=0;q<5;q++){const x=21+3*q;path([x,y+17,x+10,y+10+q*6,x+4,y+21+q*5],q%2?'#2e8065':'#1f6257')}
    }
   }
   c.restore()
  }
 }
 function lantern(x,y,t){
   light(x,y,37,'rgba(255,190,87,.22)');
   round(x-5,y-7,10,15,3,'#784632');round(x-3,y-5,6,10,2,'#ffcb69');disc(x,y,2.7,'#fff4b1');
   box(x-6,y-8,12,3,'#522f2c');box(x-6,y+5,12,3,'#593831');
   if(sin(t*2)>.15)spark(x+5,y-4,2.5,'#ffe291');
 }
 function liftRail(d,s,t){
  const y=d.base-s.cam,center=(d.left+d.right)/2,ht=d.amplitude+16;
  for(const x of [d.left+13,d.right-13]){
    round(x-3,y-ht-4,6,ht*2+11,2,'#092c39');box(x-1,y-ht,2,ht*2,'#4c7166');
    for(const q of [-1,1]){disc(x,y+q*ht,5,'#092731');ring(x,y+q*ht,3.2,'#ae8852',1.6);disc(x,y+q*ht,1,'#f4c473')}
    for(let j=-1;j<=1;j++)disc(x,y+j*d.amplitude/2,1.45,'#7b9882')
  }
  const left=d.left,right=d.right,cy=E.top(d.id,s.k)-s.cam;
  const up=E.top(d.id,s.k+1)<E.top(d.id,s.k);
  round(left+2,cy+3,right-left-4,17,5,'#072936');round(left+6,cy+4,right-left-12,12,3,'#8d552f');
  for(let x=left+11;x<right-8;x+=12)path([x-2,cy+7,x+3,cy+7,x,cy+13,x-5,cy+13],'#e3a44a');
  round(left-2,cy-1,right-left+4,7,3,'#dd893d');box(left+1,cy-1,right-left-2,3,'#ffdc82');
  for(const x of [left+8,right-8]){round(x-7,cy-4,14,15,3,'#66442e');round(x-5,cy-3,10,8,2,'#ffc65e');box(x-2,cy-2,4,3,'#ffefb3')}
  round(center-16,cy+3,32,16,5,'#593e30');
  for(const x of [center-6,center+6]){
    const dir=up?-1:1;path([x-3.4,cy+11-dir*2,x,cy+11+dir*2,x+3.4,cy+11-dir*2],'#ffdb87',2)
  }
 }
 function stone(d,y,t){
  const x=d.left,w=d.right-x,gate=d.kind==='gate';
  if(d.left<70||d.right>415){
    const a=d.left<70?26:454,k=d.left<70?1:-1;
    path([a,y+3,a+k*98,y+4,a+k*24,y+53,a,y+53],'#0b2a34');
    path([a,y+16,a+k*74,y+16,a+k*18,y+46,a,y+46],'#31565a');
    path([a,y+25,a+k*49,y+24,a+k*15,y+39,a,y+39],'#13343f');
    box(Math.min(a,x),y+2,Math.max(a,x+w)-Math.min(a,x),7,'#183943')
  }
  round(x+1,y+4,w-2,19,5,'#071f2e');
  round(x+4,y+5,w-8,13,2,'#31555b');
  const count=Math.round(w/30),step=(w-6)/count;
  for(let j=0;j<count;j++){
   const sx=x+3+j*step;
   round(sx,y+5,step-2,13,2,j%2?'#27535a':'#2d585b');
   box(sx+3,y+7,step-7,2,'#416564');
   if(j%2===0)box(sx+4,y+15,step-10,1.6,'#1b3b45')
  }
  round(x-2,y-1,w+4,7,3,gate?'#bc773b':'#6ca89c');box(x+1,y-1,w-2,3,gate?'#ffe09a':'#bfebd6');
  for(const xx of [x+8,x+w-8]){round(xx-4,y+4,8,9,2,'#203d42');disc(xx,y+8,2,'#ba9362')}
  for(let j=0;j<5;j++){
   const xx=x+15+(w-27)*rnd(421+d.id*23+j),k=3+12*rnd(d.id*39+j);
   path([xx-3,y+17,xx+4,y+17,xx+sin(t*.6+xx)*1.6,y+18+k],'#145253')
  }
  if(d.id===0){box(x+10,y-40,3,40,'#7c5a3a');path([x+12,y-40,x+36,y-35,x+12,y-26],'#e88643');disc(x+11,y-41,3,amber)}
 }
 function gate(d,y,s,t){
  const x=d.switchX,closed=!!(s.gates&d.bit);
  round(x-12,y-30,24,29,4,'#112e37');round(x-9,y-28,18,28,3,'#356160');
  for(let j=-1;j<=1;j++)box(x+4*j-1,y-12,2,11,'#183a43');
  light(x,y-31,42,closed?'rgba(74,245,196,.32)':'rgba(255,177,65,.25)');
  if(!closed){
    disc(x,y-27,20,'#482e26');wheel(x,y-27,19,t*.28,'#df8842','#ffda7f',6);disc(x,y-27,6,'#82452e');disc(x,y-27,3,'#ffe79f');
  }else{
    round(x-17,y-43,34,32,7,'#0c353d');round(x-14,y-40,28,26,6,'#248474');
    path([x-7,y-27,x-2,y-22,x+8,y-33],'#b9ffe6',3)
  }
  const ty=y-59+(closed?0:sin(t*3)*2.3);
  round(x-11,ty-10,22,20,6,closed?'#0e544f':'#ffcd75');
  text(d.bit===1?'A':'B',x,ty+.3,13,closed?'#acffe7':'#60361e',800)
 }
 function door(d,y,s,t){
  const x=d.doorX,open=s.gates===3;
  light(x,y-27,86,open?'rgba(255,216,135,.46)':'rgba(49,183,169,.18)');
  arch(x,y-36,31,38,'#15343b','#bf8446',6);
  arch(x,y-35,25,36,open?grad(y-60,y,'#fffbd6','#ffa64b'):'#19434a','#eecc7c',2.2);
  if(open){
    path([x-9,y-34,x,y-43,x+9,y-34],'#985729',3);path([x,y-41,x,y-19],'#985729',3);
    for(let j=0;j<5;j++)spark(x-18+10*j,y-9-((t*15+21*j)%43),2,'#fff5bb');
  }else{
    for(let j=-2;j<=2;j++)box(x+j*9-1,y-43,2.5,42,'#71918a');
    ring(x,y-32,7,'#efc378',3);round(x-10,y-31,20,16,3,'#e5a757');disc(x,y-24,2.5,'#51382f')
  }
  for(const u of [-1,1]){box(x+u*30-4,y-36,8,36,'#987545');box(x+u*30-5,y-11,10,11,'#dfaa67')}
 }
 function water(s,t){
  const yl=s.water-s.cam;
  if(yl>655)return;
  const v=x=>yl+sin(t*2.6+x*.042)*2.8+cos(t*1.8+x*.11)*1.35;
  for(let q=0;q<2;q++){
   c.beginPath();c.moveTo(0,650);
   for(let x=0;x<=484;x+=4)c.lineTo(x,v(x+q*28)+q*6-4);
   c.lineTo(484,650);c.closePath();c.fillStyle=q?grad(yl,yl+85,'rgba(21,175,160,.92)','rgba(6,59,84,.97)'):'rgba(62,221,192,.62)';c.fill()
  }
  c.beginPath();for(let x=0;x<=484;x+=3)x?c.lineTo(x,v(x)):c.moveTo(x,v(x));c.lineWidth=2.6;c.strokeStyle='#aff8da';c.stroke();
  for(let j=0;j<29;j++){
   const x=(rnd(j*91)*510+sin(t*1.35+j)*10+510)%510-15;
   if(j%3)round(x,v(x)+6+27*rnd(j*3),4+19*rnd(j*6),1.8,1,'rgba(134,242,220,.48)');
   else ring(x,yl+14+((j*11-t*14)%63+63)%63,1.7+2*rnd(j*4),'rgba(159,255,234,.59)',1.1)
  }
 }
 function character(s,t){
  const x=s.x,y=s.y-s.cam;
  const run=s.on>=0&&abs(s.vx)>12,mid=s.on<0,step=run?sin(t*19):0,land=Math.max(0,1-(s.k-s.lastLand)/10);
  if(s.on>=0)oval(x,y+1,16,3.4,'rgba(3,22,30,.47)');
  c.save();c.translate(x,y);c.scale(s.face*(1+.07*land),1-.1*land);
  if(s.safeTicks>0){c.strokeStyle='rgba(179,255,227,.62)';ring(0,-21,25+2*sin(t*6),'rgba(185,255,219,.47)',1.8)}
  for(const j of [-1,1]){
   const dx=6*j+(mid?3*j:step*4*j),dy=mid?(j===1?4:0):Math.max(0,step*j)*4;
   round(dx-3.5,-12-dy,7,10,2,'#723b28');round(dx-4.5,-6.6-dy,11,6.5,2.6,'#122c37');box(dx-3.5,-3.6-dy,8.5,1.8,'#6a8c83')
  }
  const bob=mid?0:run?abs(step)*1.1:sin(t*2.8)*.55;
  c.translate(0,-bob);
  const tip=-17+sin(t*6.5)*2.8+(run?0:-3);
  path([-6,-20,-19,-20,-28,tip,-23,tip+2,-24,tip+6,-7,-14],'#d95534');
  path([-7,-18,-17,-18,-24,tip+1,-14,-16],'#ffa75b');
  round(-12,-24,23,17,6,'#402c25');round(-10,-23,20,14,5,'#ed8831');round(-10,-20,19,3,1,'#ffd066');
  round(-6,-15,15,4,1,'#784a2d');round(-2,-16,5,5,1,'#ffe69d');
  round(-15,-23,7,14,3,'#224f57');round(-13,-21,3,8,1,'#66bbb0');
  disc(-10,-12,4.8,'#482d24');disc(-10,-13,3.6,'#ffc05c');disc(10,mid?-19:-13,4.8,'#4e3324');disc(10,mid?-20:-14,3.5,'#ffd470');
  c.save();c.translate(0,-31);c.rotate(mid?-.085:.028*step);
  box(-4,-17,6,6,'#835239');round(-7,-18,12,5,2,'#ffd069');round(-4,-20,6,3,1,'#ffe4a5');
  disc(0,0,16.2,'#583629');disc(0,-.7,14.7,'#f6912e');disc(-2,-3,12,'#ffc556');
  round(-11,-10,26,21,9,'#a05a33');round(-10,-9,25,18.5,8,'#ffdc83');round(-8.4,-7.7,22.4,15.5,6.8,'#102d39');
  path([-7,-4,-3,-7,8,-7,0,0,-7,1],'#20505b');
  for(const dx of [0,8]){if((t%4.3)>4.16)round(dx-1.7,0,3.6,1.3,.6,pale);else round(dx-1.5,-3,3.2,6.2,1.6,'#ddfff0')}
  disc(-13,1,4.8,'#76402b');disc(-13,1,3.1,'#ffbd50');disc(-13,1,1.4,'#fff3c1');round(9,-6,3,1.8,.8,'#92e3cd');
  c.restore();c.restore();
  if(s.k-s.lastJump<16&&s.lastJump>0){
    const n=s.k-s.lastJump;for(let j=0;j<3;j++)disc(x-14*s.face+j*5,y+7+n*(.8+j*.32),Math.max(.3,(16-n)*.125),'rgba(159,242,213,.62)')
  }
  const age=s.k-s.lastLand;
  if(age>=0&&age<16)for(let j=-1;j<=1;j+=2)for(let i=0;i<3;i++)disc(x+j*(8+age*(.5+i*.42)),y-1-(i+1)*sin(age/16*PI)*3,(16-age)/9,'#d7f3d1')
 }
 function paint(s,t,options={}){
  c.save();c.setTransform(c.canvas.width/480,0,0,c.canvas.height/640,0,0);c.lineCap='round';c.lineJoin='round';
  back(s,t);edges(s.cam,t);
  for(const d of E.D){
    const y=E.top(d.id,s.k)-s.cam;if(y<-90||y>758)continue;
    if(d.kind==='lift')liftRail(d,s,t);
    else{
     if(d.kind==='gate')gate(d,y,s,t);
     if(d.kind==='exit')door(d,y,s,t);
     if(d.kind==='stone'&&[2,6,8,12,14].includes(d.id)){
       const x=d.left<100?d.left+13:d.right-12;
       box(x-1.5,y-30,3,30,'#70482e');lantern(x,y-29,t)
     }
     stone(d,y,t)
    }
  }
  character(s,t);water(s,t);
  if(s.restore>0){
   for(let i=0;i<7;i++)spark(s.x+sin(i*4)*(30-s.restore),s.y-s.cam-21+cos(i*4)*(30-s.restore),1+s.restore/9,ice)
  }
  for(const [bit,i]of [[1,0],[2,1]]){
    const age=s.k-s.gateTicks[i];if(s.gateTicks[i]<0||age>76)continue;
    const d=E.D.find(d=>d.bit===bit);
    c.save();c.globalAlpha=1-age/76;
    for(let j=0;j<15;j++)spark(d.switchX+sin(j*2.4)*(14+age*.67),d.base-s.cam-30+cos(j*2.4)*(14+age*.5)-age*.28,2.4+rnd(j)*2.2,j%2?ice:amber);
    c.restore()
  }
  if(options.ready){
   const x=s.x+1,y=s.y-s.cam-73+sin(t*3)*2;
   path([x-7,y,x,y+6,x+7,y],amber,2.8);path([x-5,y-7,x,y-3,x+5,y-7],'#ffe6ac',1.8);
  }
  if(s.water-s.cam>=643){
    const gap=Math.max(0,Math.round((s.water-s.cam-640)/10)/10);
    round(177,610,126,22,11,'rgba(5,35,46,.83)');
    text((options.en?'TIDE':'潮线')+'  ↓  '+gap.toFixed(1)+' m',240,621,12,ice,650)
  }
  if(s.water-s.y<54&&s.safeTicks===0&&!s.won){
   const k=.45+.16*sin(t*10);box(0,0,480,640,grad(505,640,'rgba(237,100,43,0)','rgba(237,100,43,'+k+')'));
   round(319,602,130,24,12,'#873e2c');text(options.en?'RISING TIDE':'潮水逼近',384,614,13,'#fff1c8',800)
  }
  c.restore()
 }
 return {paint};
}
return {artist};
});
