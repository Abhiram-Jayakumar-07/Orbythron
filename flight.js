// Positions in thousands of light-years. Origin at the Galactic center,
// +X from Sun toward center, +Z toward Galactic north.
const vecAdd=(a,b,k=1)=>a.map((v,i)=>v+k*b[i])
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const homePos=[-8.277*3.261563777,0,0],galaxy={name:'Milky Way',pos3:[0,0,0],description:'Our barred spiral galaxy. The disk, dust and starlight are a procedural reconstruction.'}
const solarMark={...originMarker,pos3:homePos,description:'The Sun lies about 27,000 light-years from the Galactic center. This beacon identifies the Solar System.'}
const flightTargets=[galaxy,solarMark]
let eye=[0,0,0],bearing=0,elevation=0,field=.15,flySpeed=140,flyKeys=new Set(),flyLast=0,flyDrag=null,renderKey='',idleAt=0,flyFocus=galaxy
const flightMode=()=>solar()&&scope==='flight'
const dustSeed=(()=>{const rng0=rng(3823);return Float32Array.from({length:65536},rng0)})()
function cloudNoise(x,y){
let i=Math.floor(x),j=Math.floor(y),dx=x-i,dy=y-j
dx=dx*dx*(3-2*dx);dy=dy*dy*(3-2*dy)
let a=(j&255)*256,b=((j+1)&255)*256,h=i&255,k=(i+1)&255
return (dustSeed[a+h]*(1-dx)+dustSeed[a+k]*dx)*(1-dy)+(dustSeed[b+h]*(1-dx)+dustSeed[b+k]*dx)*dy}
function galaxyPixel(x,y,slope,height,out,i,grain){
let r=Math.sqrt(x*x+y*y),u=x*.89+y*.456,v=y*.89-x*.456
let bar=Math.sqrt(u*u*.22+v*v*2.6),core=Math.exp(-r*.166)+.46*Math.exp(-bar*.15)
let j=cloudNoise(x*.24,y*.24)-.5,k=cloudNoise(x*.76+5,y*.76)-.5
let grain2=cloudNoise(x*2.1,y*2.1)-.5
let n=j*.52+k*.32+grain2*.23+(cloudNoise(x*6.2,y*6.2)-.5)*.19+(cloudNoise(x*18,y*18)-.5)*.125
let a=Math.atan2(v,u)-3.3*Math.log(1+r*r/110)*.53+n*.32
let f=Math.cos(2*a),spiral=Math.exp(4*(f-1))+.54*Math.exp(6*(-f-1))
let taper=Math.min(1,Math.max(0,(r-6)/10))*Math.min(1,Math.max(0,(62-r+8*n)/20))
let disk=Math.exp(-r*.035)*taper
let blue=disk*(.17+spiral*1.7)*Math.max(.035,1+3*n+grain*1.4)
let dust=Math.max(0,(Math.cos(4*a+.95)+n*2.7-.14))*taper*.85
let warm=core*(1+.27*n+.12*grain)+disk*.36
let knots=Math.max(0,n+.23*grain-.32)*spiral*disk*4
let L=Math.exp(-dust*(1.2-height*.4)),D=1+grain*.14
out[i]=4+(warm*306+blue*117+knots*280)*L*D
out[i+1]=6+(warm*227+blue*151+knots*54)*L**1.22*D
out[i+2]=13+(warm*161+blue*237+knots*149)*L**1.5*D
}
function frameBasis(){
let a=bearing,e=elevation
return [[cos(a)*cos(e),sin(a)*cos(e),sin(e)],[sin(a),-cos(a),0],[-cos(a)*sin(e),-sin(a)*sin(e),cos(e)]]}
function aim(target){
setDisk(target)
let v=vecAdd(target.pos3,eye,-1)
bearing=Math.atan2(v[1],v[0]);elevation=Math.atan2(v[2],H(v[0],v[1]))
flyFocus=target;renderKey=''}
let diskTarget=galaxy,diskIndex=0,renderVolume=null,flightImage=null
const spiralIDs=[51,63,74,81,83,99,100,101]
function spiralIndex(p){return p===galaxy?0:spiralIDs.find(v=>p.name.split(' ')[0]==='M'+v)||-1}
function local(v){
let a=diskIndex*.77,b=diskIndex*.37,x=cos(a)*v[0]+sin(a)*v[1],y=cos(a)*v[1]-sin(a)*v[0]
return [x,cos(b)*y+sin(b)*v[2],cos(b)*v[2]-sin(b)*y]}
function world(v){
let a=diskIndex*.77,b=diskIndex*.37,y=cos(b)*v[1]-sin(b)*v[2]
return [cos(a)*v[0]-sin(a)*y,cos(a)*y+sin(a)*v[0],sin(b)*v[1]+cos(b)*v[2]]}
function setDisk(p){let i=spiralIndex(p);if(i>=0){diskIndex=i;diskTarget=p;renderKey=''}}
function frameTarget(){
let d=H(...vecAdd(flyFocus.pos3,eye,-1))
aim(flyFocus);field=spiralIndex(flyFocus)>=0?Math.max(.0001,Math.min(2.15,147/Math.max(d,1))):.15}
function relocate(){
let positions=flightTargets.filter(p=>spiralIndex(p)>0&&p!==diskTarget)
setDisk(positions[Math.floor(Math.random()*positions.length)])
let a=Math.random()*T,e=(.47+Math.random()*.55)*(Math.random()<.5?-1:1),r=350+Math.random()*700
eye=vecAdd(diskTarget.pos3,world([r*cos(a)*cos(e),r*sin(a)*cos(e),r*sin(e)]))
aim(diskTarget);frameTarget();chosen=null;$('#selection').hidden=true;flyKeys.clear();$('#lockOrbit').checked=true
}
function startRotation(e){
flyDrag=[e.x,e.y,bearing,elevation]
flyDrag.orbit=$('#lockOrbit').checked!==e.shiftKey
flyDrag.distance=H(...vecAdd(eye,flyFocus.pos3,-1))
if(flyDrag.orbit){
let v=vecAdd(flyFocus.pos3,eye,-1)
flyDrag[2]=Math.atan2(v[1],v[0]);flyDrag[3]=Math.atan2(v[2],H(v[0],v[1]))}}
function rotateFlight(e,flyDrag){
if(!flyDrag)return
let scale=flyDrag.orbit?3.6/Math.max(440,Math.min(W,L)):1/focal()
bearing=flyDrag[2]-(e.x-flyDrag[0])*scale/(flyDrag.orbit?1:Math.max(.1,cos(flyDrag[3])))
elevation=Math.max(-1.5707,Math.min(1.5707,flyDrag[3]-(e.y-flyDrag[1])*scale))
if(flyDrag.orbit)eye=vecAdd(flyFocus.pos3,frameBasis()[0],-flyDrag.distance)}
function focal(){return Math.min(L*.86,(W-(W>880&&!document.body.classList.contains('fold')?290:0))*.89)/(2*Math.tan(field/2))}
function projectFree(pos,basis,f){
let diff=vecAdd(pos,eye,-1),d=dot3(diff,basis[0])
if(d<=0)return null
return [skyX+f*dot3(diff,basis[1])/d,skyY-f*dot3(diff,basis[2])/d,d]}
const milkyImage=document.createElement('canvas')
function renderDisk(basis,f,quality,eye){
function projectFree(pt,B,f){let q=vecAdd(pt,eye,-1),d=dot3(q,B[0]);return d<=0?null:[skyX+f*dot3(q,B[1])/d,skyY-f*dot3(q,B[2])/d,d]}
let a=milkyImage,scale=Math.min(quality?Math.max(1,devicePixelRatio):1,Math.sqrt((quality?6500000:2600000)/(W*L)))
a.width=Math.max(1,Math.round(W*scale));a.height=Math.max(1,Math.round(L*scale))
let b=a.getContext('2d'),im=b.createImageData(a.width,a.height),pixels=im.data
const [front,right,up]=basis,rand=rng(67477)
let eyeZ=Math.abs(eye[2])<.02?.02:eye[2]
for(let y=0;y<a.height;y++){
let v=(skyY-y/scale)/f,zray=front[2]+up[2]*v
let t=-eyeZ/zray
if(!(t>0))continue
let x0=eye[0]+t*(front[0]+v*up[0]),y0=eye[1]+t*(front[1]+v*up[1])
for(let x=0;x<a.width;x++){
let u=(x/scale-skyX)*t/f,X=x0+right[0]*u,Y=y0+right[1]*u
if(X*X+Y*Y>4800)continue
let i=(y*a.width+x)*4
galaxyPixel(X,Y,0,Math.abs(zray),pixels,i,rand()-.5)
pixels[i+3]=Math.min(255,Math.max(0,(69-H(X,Y))*25))
}}
b.putImageData(im,0,0)
b.globalCompositeOperation='lighter'
let center=projectFree([0,0,0],basis,f)
if(center){
let [x,y,d]=center,R=Math.min(4*a.width,scale*f*12/d)
let j=b.createRadialGradient(x*scale,y*scale,0,x*scale,y*scale,R)
j.addColorStop(0,'#fff1c7de');j.addColorStop(.24,'#ffb87566');j.addColorStop(1,'#fa974b00')
b.fillStyle=j;b.fillRect(0,0,a.width,a.height)}
// Thin and thick stellar populations. These points form unresolved texture.
let random=rng(997)
for(let i=0;i<(quality?42000:6500);i++){
let arm=i%5!==0,r=arm?8+random()*45:Math.min(34,-Math.log(random())*6)
let ang=arm?1.749*Math.log(1+r*r/110)+.475+i%4*PI/2+(random()+random()-1)*.37:T*random()
let pt=[r*cos(ang),r*sin(ang),(random()+random()+random()-1.5)*(arm?1.6:8)]
let q=projectFree(pt,basis,f)
if(!q)continue
let x=q[0]*scale,y=q[1]*scale
if(x<0||y<0||x>a.width||y>a.height)continue
let lum=random()**7
b.globalAlpha=(.03+lum*.52)*Math.min(1,(56-r)/15)
b.fillStyle=arm?(i%3?'#92c8ff':'#ffd7af'):'#ffd1a2'
let R=.55+lum*.85;b.fillRect(x,y,R,R)}
b.globalAlpha=1;b.globalCompositeOperation='source-over'}
function flyZoom(f){field=Math.max(.00005,Math.min(2.25,field/f));idleAt=performance.now()+120}
function flyMove(fwd,right,up){
let B=frameBasis()
for(let i=0;i<3;i++)eye[i]+=B[0][i]*fwd+B[1][i]*right+B[2][i]*up
if($('#lockOrbit').checked)aim(flyFocus)
idleAt=performance.now()+130}
function flyDraw(now){
let dt=Math.min(.065,Math.max(0,(now-flyLast)/1000));flyLast=now
let key=s=>Number(flyKeys.has(s))
if(flyKeys.size&&!dlg.open)flyMove(...[key('w')-key('s'),key('d')-key('a'),key('e')-key('q')].map(x=>x*dt*flySpeed))
let B=frameBasis(),f=focal(),quality=performance.now()>idleAt&&!flyDrag
let hash=[...eye,bearing,elevation,field,skyX,skyY,W,L,quality].join('|')
if(hash!==renderKey){
let localB=B.map(local),camera=local(vecAdd(eye,diskTarget.pos3,-1))
flightImage=null
try{if(renderVolume)flightImage=renderVolume(camera,localB,f,quality)}catch(err){console.warn(err);renderVolume=null}
if(!flightImage){renderDisk(localB,f,quality,camera);flightImage=milkyImage}
renderKey=hash}
g.fillStyle='#04060d';g.fillRect(0,0,W,L);g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(flightImage,0,0,W,L)
let used=[],n=0,focusedDisk=null
for(let p of flightTargets.slice().sort((a,b)=>Number(b===flyFocus)-Number(a===flyFocus))){
let q=projectFree(p.pos3,B,f)
if(!q)continue
let [x,y,d]=q
if(focusedDisk&&H(x-focusedDisk.x,y-focusedDisk.y)<focusedDisk.size)continue
if(x<0||x>W||y<70||y>L)continue
n++
let marked=p===chosen||p===flyFocus||p===solarMark
let color=p.compact?engineColors[p.compact]:p===solarMark?'#ffda8c':p.burst?'#ffb8c1':p.planets?'#ffcfac':'#bfdcff'
let size=p===galaxy?6:marked?3:p.burst?1.3:p.planets?.6:1.25
if(p!==diskTarget){
if((p.group==='Galaxy'||p===galaxy)&&d>0){
let radius=Math.min(130,f*(p.name.startsWith('M31 ')?49:p.name.startsWith('M33 ')?25:12)/d)
if(radius>3){hits.push({p,x,y,r:radius,extended:true});
renderSource(p,x,y,radius,color,B)
}}
g.globalAlpha=marked?1:p.planets?.16:.65
if(!p.planets)glow(x,y,size*4,color+'a8')
if(p.compact){size=p===flyFocus?Math.min(W,L)*.15:marked?11:6;if(p===flyFocus)focusedDisk={x,y,size};g.globalAlpha=1;renderSource(p,x,y,size,color,B)}else if(p.planets||p===solarMark){size=Math.min(50,Math.max(2,f*.000005/d));g.globalAlpha=1;renderSource(p,x,y,size,color,B)}else disc(x,y,size,color);g.globalAlpha=1}
if(marked&&(labelMode==='on')){g.beginPath();g.arc(x,y,10,0,T);g.strokeStyle=color+'bc';g.lineWidth=1;g.stroke()}
hits.push({x,y,p,r:Math.max(14,size+2)})
if(!(labelMode==='on'))continue
let txt=p===solarMark?'Solar System':p.name,ww=g.measureText(txt).width/2+6
if(!marked&&used.some(([a,b,r])=>Math.abs(x-a)<ww+r&&Math.abs(y-b)<35))continue
let Y=y+(p===solarMark?37:-29)
g.textAlign='center';g.font='12px Arial';g.fillStyle='#040616b0';g.fillRect(x-ww,Y-14,ww*2,20);g.fillStyle='#ebefff'
g.fillText(txt,x,Y);hits.push({p,x,y:Y-5,w:ww+3,h:13});used.push([x,y,ww])}
state.textContent=$('#lockOrbit').checked?'ORBIT VIEW':'FREE FLIGHT'
count.textContent=(H(...eye)/1000).toFixed(3)+' Mly from Galactic center'
summary.innerHTML=flyFocus.name+'<br>Range '+(H(...vecAdd(eye,flyFocus.pos3,-1))/1000).toFixed(3)+' Mly<br>Field of view '+(field*180/PI).toPrecision(3)+'°<br>Illustrative galaxy model'
}
function initFlight(){
for(let p of atlasPoints){
let a=p.ra*PI/180,e=p.dec*PI/180,v=[cos(a)*cos(e),sin(a)*cos(e),sin(e)]
let dir=[[-.05487556,-.87343709,-.48383502],[.49410943,-.44482963,.74698224],[-.86766615,-.19807637,.45598378]].map(row=>dot3(row,v))
p.pos3=vecAdd(homePos,dir,p.mpc*3261.563777)
flightTargets.push(p)}
try{renderVolume=createVolume()}catch(err){console.warn(err)}
relocate()
$('#frameTarget').onclick=frameTarget;$('#lockOrbit').onchange=()=>{if($('#lockOrbit').checked)aim(flyFocus)}
$('#randomEye').onclick=()=>{relocate();$('#focus').value='';$('aside').classList.remove('open')}
$('#lookHome').onclick=()=>{aim(galaxy);frameTarget();chosen=null;$('#selection').hidden=true}
$('#flySpeed').onchange=e=>flySpeed=+e.target.value
for(let id of ['forward','backward'])$('#'+id).onclick=()=>flyMove((id==='forward'?1:-1)*flySpeed*.5,0,0)
window.addEventListener('keydown',e=>{if(flightMode()&&!dlg.open&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&['w','s','a','d','q','e'].includes(e.key.toLowerCase()))flyKeys.add(e.key.toLowerCase())})
window.addEventListener('keyup',e=>flyKeys.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>{flyDrag=null;flyKeys.clear()})
}
function insideDisk(x,y){
let [a,b,d]=frameBasis(),f=focal(),ray=local(vecAdd(vecAdd(a,b,(x-skyX)/f),d,(skyY-y)/f))
let pos=local(vecAdd(eye,diskTarget.pos3,-1))
return intersectsGalaxy(pos,ray)
}
function intersectsGalaxy([x,y,z],[u,v,w]){
 // Match the volume shader's outer radius and vertical extent, including edge-on views.
 let lo=0,hi=Infinity
 if(Math.abs(w)<1e-10){if(Math.abs(z)>6)return false}
 else{
 let a=(-6-z)/w,b=(6-z)/w
 lo=Math.max(0,Math.min(a,b));hi=Math.max(a,b)
 if(hi<lo)return false
 }
 let t=Math.max(lo,Math.min(hi,-(x*u+y*v)/(u*u+v*v||1)))
 return Math.hypot(x+t*u,y+t*v)<=67
}
