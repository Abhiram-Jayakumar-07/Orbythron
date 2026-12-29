const $=s=>document.querySelector(s),c=$('canvas'),g=c.getContext('2d'),dlg=$('dialog'),PI=Math.PI,T=2*PI,H=Math.hypot
let items=[],run=true,time=0,z=1,dx=0,dy=0,selected,pending,drag,W,L,X,Y,K,stars
for(let [id,name,sym,color,on] of [['grav','Gravity','◎','#b09afa',1],['em','Electromagnetism','ϟ','#69ceff',1],['strong','Strong interaction','✣','#ffa067',1],['weak','Weak decay','∿','#6ce3bf',0],['trail','Motion trails','☄','#aab4d0',1],['names','Body labels','Aa','#aab4d0',1],['grid','3D spacetime grid','⊞','#aab4d0',0],['bend','Curvature overlay','∿','#d8acff',1]]){
$(id=='weak'||['grav','em','strong'].includes(id)?'#forces':'#display').insertAdjacentHTML('beforeend','<div class=row><i style="color:'+color+'">'+sym+'</i>'+name+'<input aria-label="'+name+'" type=checkbox id='+id+(on?' checked':'')+'></div>')}
const types={Star:[10000,0,51,'#ff9a30'],Planet:[1,0,15,'#419cff'],Moon:[.1,0,8,'#bab7b3'],Proton:[2,1,12,'#ff7466'],Neutron:[2,0,12,'#b4acff'],Electron:[.05,-1,6,'#65dfff'],Positron:[.05,1,6,'#ff91ce'],'Up quark':[.5,2/3,9,'#7bf9c1'],'Down quark':[.5,-1/3,9,'#ffbd66']}
Object.assign(types,{'Dark matter':[280,0,19,'#9777ff'],Asteroid:[.015,0,6,'#c69a78']})
const ids=['scene','mode','em','grav','strong','weak','trail','names','grid','cosmic','speed','state','count','summary','info','hint','play','step','menu','fit','plus','minus','reset','add','help','constants']
const [scene,mode,em,grav,strong,weak,trail,names,grid,cosmic,speed,state,count,summary,info,hint,play,step,menu,fit,plus,minus,reset,add,help,constants]=ids.map(i=>$('#'+i))
for(let [i,t,k] of [['expand','Space expansion',1],['vacuum','Dark energy',1],['flow','Expansion vectors',1]])cosmic.insertAdjacentHTML('beforeend','<div class=row>'+t+'<input type=checkbox id='+i+' aria-label="'+t+'" '+(k?'checked':'')+'></div>')
const expand=$('#expand'),vacuum=$('#vacuum'),flow=$('#flow')
let yaw=.18,pitch=.56,A=1,sky,depth=0,launch=0,elapsed=0
const M=()=>mode.selectedIndex,cosmo=()=>M()==5
const defaults={'G':6.67430e-11,'c':299792458,'Λ':1.1056e-52,'κ / κ₀':1,'kB':1.380649e-23,'ℏ':1.054571817e-34,'e⁻ charge magnitude':1.602176634e-19,'π':PI,'e':Math.E,'H₀':67.4}
let C={...defaults}
const ratio=k=>C[k]/defaults[k],G=()=>16*ratio('G'),q2=()=>ratio('e⁻ charge magnitude')**2,light=()=>ratio('c')*210,bohr=()=>55*ratio('ℏ')**2/q2(),temp=()=>2.72548/A
function rates(a=A){
let matter=.315/a**3,radiation=.00009/a**4,source=ratio('G')*ratio('π')*C['κ / κ₀']*ratio('H₀')**2
let de=vacuum.checked?.68491*ratio('Λ')*ratio('c')**2:0
return {h:Math.sqrt(source*(matter+radiation)+de),de,acc:de-source*(matter/2+radiation)}}
function format(n){return Math.abs(n)>9999||Math.abs(n)<.001&&n?n.toExponential(2):+n.toFixed(3)}
function dialog(html){$('article').innerHTML=html;dlg.showModal()}
constants.onclick=()=>{
dialog('<b>Natural constants</b><p>SI reference values · H₀ in km/s/Mpc</p><form>'+Object.entries(C).map(([k,v],i)=>'<div class=row>'+k+'<input aria-label="'+k+'" type=number step=any required min="'+(i==8?1.01:[0,2,3].includes(i)?0:defaults[k]*.05)+'" max="'+defaults[k]*20+'" value="'+v+'"></div>').join('')+'<div class=row><button type=button id=restore>Defaults</button><button class=primary>Apply live</button></div></form><p><small>Λ is the cosmological constant. κ / κ₀ independently scales the matter source in ΛCDM. G sets local gravity. c controls relativity and Λ. ℏ and charge set the cloud radius. kB is a reference value only. π and Euler’s e are mathematical constants. These experimental overrides scale the cosmological matter source and nuclear falloff base only. Extreme inputs can destabilize orbits.</small></p>')
let fields=[...dlg.querySelectorAll('input')]
$('#restore').onclick=()=>fields.forEach((f,i)=>f.value=Object.values(defaults)[i])
dlg.querySelector('form').onsubmit=e=>{e.preventDefault();Object.keys(C).forEach((k,i)=>C[k]=+fields[i].value);if(solar())updateSolar();dlg.close()}}
function make(type,x,y,u=0,v=0,name=type,r,col){
let [m,q,size,color]=types[type],p={Z:0,w:0,ax:0,ay:0,az:0,pn:0,type,x,y,u:u*m,v:v*m,m,q,name,r:r||size,color:col||color,path:[],age:0};items.push(p);return p}
function insert(type,x,y,u,v){
if(type=='Hydrogen'){let a=make('Proton',x,y,u,v-(M()==4&&em.checked?0:1.4)),b=make('Electron',x+85,y,u,v+56);a.partner=b;b.partner=a}
else make(type,x,y,u,v)}
function scenario(){return solar()?6:scene.selectedIndex}
const target=$('#target')
target.innerHTML=['Overview','Sun',...elements.map(e=>e[0])].map(n=>'<option>'+n+'</option>').join('')
target.onchange=()=>{selected=items[target.selectedIndex-1];info.classList.remove('folded');$('#mini').textContent='Fold';$('aside').classList.remove('open')}
$('#inner').onclick=()=>{dx=dy=0;z=17}
$('#outer').onclick=()=>fit.click()
$('#snapshot').onclick=exportSolar
$('#methods').onclick=()=>dialog('<b>Solar System · methods</b><p>Initial epoch JD 2451545.0 TDB. JPL Table 1 mean elements converted to approximate Keplerian states, then shifted to the nine-body barycenter in J2000 ecliptic orientation. The Earth marker includes the Moon. Other satellite systems are represented by their planetary centers of mass.</p><p>Default Newtonian pair gravity with DE440 GM values, velocity Verlet, fixed 10,800 s steps. Point masses. Lagrangian uses kick–drift, special relativity limits drift speed, and Einstein gravity adds a solar test-particle 1PN correction. No full GR or resolved moons. |ΔE/E₀| is relative energy drift, not position accuracy. The calculation is illustrative and unsuitable for navigation. Overrides to G and c scale the corresponding terms. Only gravity acts on neutral astronomical point masses. Nuclear, quantum and expansion models are outside this solver. Changes reset the energy reference.</p><p>Trails include faint initial reference ellipses. CSV vectors use the simulated barycenter. 1 au = 149,597,870.7 km.</p><a target="_blank" href="https://ssd.jpl.nasa.gov/planets/approx_pos.html">JPL elements ↗</a> · <a target="_blank" href="https://ssd.jpl.nasa.gov/astro_par.html">JPL parameters ↗</a>')
function restart(){
chosen=null;$("#selection").hidden=true;
document.body.classList.toggle('solar',solar());$('#solarPanel').hidden=!solar();$('#scenarios').hidden=solar();target.selectedIndex=0

A=1;elapsed=0;yaw=.18;pitch=.56;sample=0;items=[];selected=pending=null;hint.hidden=true;time=dx=dy=0;z=1
if(solar()){compressed=true;initSolar();pitch=1.08;cosmic.hidden=true;return}
if(!scenario()){make('Star',0,0,0,0,'Sol')
;[[108,2.9,'Cinder',8,'#e79a66'],[177,4.2,'Vela',13,'#e6b183'],[250,.3,'Terra',20,'#398dec'],[337,2.35,'Ares',12,'#e66b44'],[429,5.65,'Zephyr',31,'#d99e78'],[550,1.5,'Lyra',23,'#83cced']].forEach(([d,a,n,r,col])=>{
let tilt=.19*Math.sin(d),ct=cos(tilt),st=sin(tilt)
let speed=Math.sqrt(G()*(items[0].m+types.Planet[0])*d*d/Math.pow(d*d+4,1.5))
let p=make('Planet',d*cos(a),d*sin(a)*ct,-speed*sin(a),speed*cos(a)*ct,n,r,col)
p.Z=d*sin(a)*st;p.w=p.m*speed*cos(a)*st})
// Center the initial state on its barycenter without changing relative velocities.
let total=items.reduce((s,p)=>s+p.m,0)
for(let k of ['u','v','w']){
let v=items.reduce((s,p)=>s+p[k],0)/total
for(let p of items)p[k]-=v*p.m}
for(let k of ['x','y','Z']){
let x=items.reduce((s,p)=>s+p.m*p[k],0)/total
for(let p of items)p[k]-=x}
}
if(scenario()==1&&M()==4)insert("Hydrogen",-42,0,0,0);else if(scenario()==1){insert('Hydrogen',-180,-60,0,0);insert('Hydrogen',100,60,0,0);make('Neutron',0,-230,0,7)}
if(scenario()==2)for(let i=0;i<3;i++){let a=T*i/3;make(i==2?'Down quark':'Up quark',80*Math.cos(a),80*Math.sin(a),-32*Math.sin(a),32*Math.cos(a))}
if(scenario()==4)for(let i=0;i<38;i++){
let a=i*2.4,r=90+310*(i%11)/11,b=Math.asin(1-2*(i+.5)/38)
let p=make(i%5?'Planet':'Dark matter',r*Math.cos(a)*Math.cos(b),r*Math.sin(a)*Math.cos(b),0,0,i%5?'Galaxy '+i:'Halo '+i,i%5?6:13,i%5?'#8fc6ff':'#aa86ff');p.Z=r*Math.sin(b);p.tracer=true}
if(scenario()==5){make('Star',0,0,0,0,'Primary',32);let p=make('Asteroid',95,0,0,46,'Probe',10);p.w=6*p.m;selected=p}
cosmic.hidden=!cosmo()
}
function nuclear(p){return ['Proton','Neutron'].includes(p.type)}
function quark(p){return p.type.endsWith('quark')}
function mass(p){return M()==2?H(p.m,p.u/light(),p.v/light(),p.w/light()):p.m}
function bound(p){return M()==4&&em.checked&&p.partner&&p.type=='Electron'}
function sync(){
for(let p of items)if(p.partner&&p.type=='Electron'){
let a=p.partner
if(bound(p)){p.cloud=true;p.x=a.x;p.y=a.y;p.Z=a.Z;p.u=p.v=p.w=0}
else if(p.cloud){p.cloud=false;p.x+=85;p.u=a.u*p.m/a.m;p.v=(a.v/a.m+56)*p.m;p.w=a.w*p.m/a.m}}}
let pnLimit=false
function kick(dt){
pnLimit=false
for(let p of items)p.ax=p.ay=p.az=p.pn=p.du=p.dv=p.dw=p.newton=0
for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
let a=items[i],b=items[j];if(bound(a)||bound(b))continue
let x=b.x-a.x,y=b.y-a.y,l=b.Z-a.Z,d=H(x,y,l),s=d*d+(a.type=='Star'||b.type=='Star'?4:100),r=Math.sqrt(s)
let F=grav.checked?G()*a.m*b.m/(s*r):0
for(let [p,h] of [[a,F/a.m],[b,-F/b.m]]){p.ax+=x*h;p.ay+=y*h;p.az+=l*h}
if(M()==3&&F&&((a.type=='Star')!==(b.type=='Star'))){
let [p,t,sig]=a.type=='Star'?[b,a,-1]:[a,b,1],u=p.u/p.m-t.u/t.m,v=p.v/p.m-t.v/t.m,w=p.w/p.m-t.w/t.m,mu=G()*t.m
// Only apply the test-mass expansion within the weak-field regime.
if(mu/(r*light()**2)>.1||(u*u+v*v+w*w)>.25*light()**2){pnLimit=true}else{
let h=mu*sig/(s*r*light()**2),B=4*mu/r-u*u-v*v-w*w,D=4*(x*u+y*v+l*w)
let U=h*(B*x+D*u),V=h*(B*y+D*v),Q=h*(B*l+D*w)
p.newton+=mu*d/(s*r);p.ax+=U;p.ay+=V;p.az+=Q;p.pn+=H(U,V,Q)
p.du+=p.m*U;p.dv+=p.m*V;p.dw+=p.m*Q}}
let f=F-(em.checked&&!bound(a.partner||{})&&!bound(b.partner||{})?14000*q2()*a.q*b.q/(s*r):0)
if(strong.checked){if(quark(a)&&quark(b))f+=.034*(1-60/r)
if(nuclear(a)&&nuclear(b))f+=4*C.e**(-d/42)*(1-34/r)}
a.du+=x*f;a.dv+=y*f;a.dw+=l*f;b.du-=x*f;b.dv-=y*f;b.dw-=l*f}
if(dt)for(let p of items){p.u+=dt*p.du;p.v+=dt*p.dv;p.w+=dt*p.dw}}
function safeStep(maximum){
if(!grav.checked||!G())return maximum
let h=maximum
for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
let a=items[i],b=items[j];if(bound(a)||bound(b))continue
let r=Math.sqrt((a.x-b.x)**2+(a.y-b.y)**2+(a.Z-b.Z)**2+((a.type==='Star'||b.type==='Star')?4:100))
let m=mass(a),n=mass(b),v=H(a.u/m-b.u/n,a.v/m-b.v/n,a.w/m-b.w/n)
h=Math.min(h,.02*Math.sqrt(r**3/(G()*(a.m+b.m))),.035*r/Math.max(v,1e-12))}
return h}
function integrate(duration){
let left=duration,steps=0
while(left>1e-12){
let h=safeStep(Math.min(.01,left))
if(!(h>1e-10)||++steps>1800){pause(false);hint.hidden=false;hint.textContent='Time step too small. Reduce speed or gravity. Click to dismiss.';return}
if(tick(h)===false)return
left-=h}}

function tick(dt){
time+=dt;sync();let lag=M()==1
kick(lag?dt:dt/2)
let scale=1
if(cosmo()&&expand.checked&&A<1e5){let da=.026*dt;scale=1+da*rates(A*(1+da*rates().h/2)).h;A*=scale;elapsed+=da*14.51;if(A>=1e5)expand.checked=false}
for(let p of items.slice()){
if(bound(p))continue
let m=mass(p);p.x=p.x*scale+dt*p.u/m;p.y=p.y*scale+dt*p.v/m;p.Z=p.Z*scale+dt*p.w/m
p.u/=scale;p.v/=scale;p.w/=scale
if(weak.checked&&p.type=='Neutron'&&!items.some(b=>b!==p&&nuclear(b)&&strong.checked&&H(b.x-p.x,b.y-p.y,b.Z-p.Z)<95)&&(p.age+=dt)>8){
p.type=p.name='Proton';p.color=types.Proton[3];p.q=1;make('Electron',p.x+14,p.y,230,0).Z=p.Z;p.u-=11.5;p.decay=true}}
if(!lag)kick(dt/2);sync()
if(items.some(p=>!Number.isFinite(p.x+p.y+p.Z+p.u+p.v+p.w)||H(p.x,p.y,p.Z)>1e12)){
restart();pause(false);hint.hidden=false;hint.textContent="Model exceeded its numerical range. Scenario reset. Click to dismiss.";return false}}
function resize(){
W=innerWidth;L=innerHeight;let dpi=W<=880?Math.min(devicePixelRatio,2):devicePixelRatio;c.width=W*dpi;c.height=L*dpi;g.setTransform(dpi,0,0,dpi,0,0)
stars=document.createElement('canvas');stars.width=W;stars.height=L;let b=stars.getContext('2d')
for(let i=0;i<380;i++){let x=Math.random()*W,y=L*.85-x*.38+(Math.random()+Math.random()-1)*360,r=Math.random()*175+5,j=b.createRadialGradient(x,y,0,x,y,r);j.addColorStop(0,i%2?'#404aa509':'#60409b08');j.addColorStop(1,'#12183300');b.fillStyle=j;b.fillRect(x-r,y-r,2*r,2*r)}
for(let i=0;i<W*L/340;i++){b.fillStyle='rgba(205,220,255,'+Math.random()*.8+')';let r=Math.random()**6*1.65+.4;b.fillRect(Math.random()*W,Math.random()*L,r,r)}}
function disc(x,y,r,color){g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=color;g.fill()}
function glow(x,y,r,col){let j=g.createRadialGradient(x,y,0,x,y,r);j.addColorStop(0,col);j.addColorStop(1,col.slice(0,7)+'00');disc(x,y,r,j)}
const {sin,cos}=Math
function rotate(x,y,l){let h=x*sin(yaw)+y*cos(yaw);return [x*cos(yaw)-y*sin(yaw),h*sin(pitch)-l*cos(pitch),h*cos(pitch)+l*sin(pitch)]}
function invert(x,y,d){let h=y*sin(pitch)+d*cos(pitch);return [x*cos(yaw)+h*sin(yaw),-x*sin(yaw)+h*cos(yaw),d*sin(pitch)-y*cos(pitch)]}
function project(x,y,l=0){let [u,v,d]=rotate(x,y,l),f=1800/(1800-d*Math.min(1,z));return [X+K*u*f,Y+K*v*f,d,f]}
function line(a,b,col,width=1){g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=col;g.lineWidth=width;g.stroke()}
let points=Array.from({length:4400},()=>{let t=T*Math.random(),v=2*Math.random()-1,r=-.5*Math.log(Math.random()*Math.random()*Math.random()),s=r*Math.sqrt(1-v*v);return [s*cos(t),s*sin(t),r*v]})
function cloud(p){
let r=bohr();g.fillStyle='#75dfff80'
for(let [i,j,k] of points){let [x,y,d]=project(p.x+i*r,p.y+j*r,p.Z+k*r);if(d*Math.min(z,1)<1760)g.fillRect(x,y,1.5,1.5)}}
function sprite(p){
let a=document.createElement('canvas');a.width=a.height=240;let b=a.getContext('2d'),sun=p.type=='Star'
b.translate(120,120);b.beginPath();b.arc(0,0,110,0,T);b.clip();b.fillStyle=p.color;b.fillRect(-120,-120,240,240)
for(let i=0;i<6000;i++){let x=Math.random()*220-110,y=Math.random()*220-110;b.fillStyle=i%2?'#fff6c72a':'#63182820';if((p.name=='Zephyr'||p.name=='Saturn'))b.fillRect(-110,y,220,Math.random()*4);else b.fillRect(x,y,Math.random()*10,Math.random()*6)}
let j=b.createRadialGradient(sun?0:-45,sun?0:-48,0,0,0,111)
; (sun?['#ffffd9ed','#ffdf6580','#ff8c2644','#fff4a6']:['#ffffff99','#ffffff00','#020624d9','#151934']).forEach((s,i)=>j.addColorStop([0,.4,.91,1][i],s));b.fillStyle=j;b.fillRect(-120,-120,240,240);return a}
function body(p){
let [x,y,d,f]=project(p.x,p.y,p.Z);if(d*Math.min(z,1)>1740||bound(p))return;let r=Math.max(3,p.r*Math.sqrt(K)*f);if(solar())r=Math.max(2,p.r*(compressed?1.12:1)*(p.type==="Star"?z:Math.pow(z,.63)));p.sx=x;p.sy=y;p.sr=r;if(solar())solarHits.push({p,x,y,r:p.name==="Saturn"?r*1.94:r})
if(p.type=='Star'){glow(x,y,r*4.4,'#ff591588');glow(x,y,r*2,'#ff971adc')}
else glow(x,y,r*1.8,p.color+'44')
if(p.decay){p.img=null;p.decay=false}
if(['Planet','Moon','Star','Asteroid'].includes(p.type))globe(g,p,x,y,r,yaw,pitch)
else g.drawImage(p.img||=sprite(p),x-r*1.09,y-r*1.09,r*2.18,r*2.18)
if(selected==p){g.beginPath();g.arc(x,y,r+6,0,T);g.strokeStyle='#ccc4ff';g.lineWidth=1;g.stroke()}
if(names.checked&&(!solar()||compressed||z>=5||p===selected||p===items[0]||items.indexOf(p)>=5)&&(!p.tracer||p==selected)){g.fillStyle='#d0d6ec';g.font='12px Arial';g.textAlign='center';g.fillText(p.name,x,y+r+20);if(solar())solarHits.push({p,x,y:y+r+16,w:g.measureText(p.name).width/2+4})}}
let last=0,sample=0
const bend=$('#bend')
let previousModel=-1
const axisColors=['#ff9498','#80ecc6','#84b5ff']
function curvatureAt(star,r){
return 48*(G()*star.m/light()**2)**2/r**6
}
function renderFrameGrid(){
if(previousModel!==M()){
previousModel=M()
bend.parentElement.style.display=M()===3?'flex':'none'
if(M()===3){grid.checked=true;bend.checked=true}
}

if(!grid.checked)return ''
const step=2**Math.round(Math.log2(Math.max(132,W/12,L/9)/K))
const D=1800/Math.min(z,1),depthLimit=Math.min(3.8*step,D*.48)
const sources=M()===3&&bend.checked&&grav.checked&&G()>0?items.filter(p=>p.type==='Star'):[]
const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
// Enclose the visible frustum in world coordinates, including a margin for warped lines.
for(let d of [-depthLimit,depthLimit])for(let u of [-100,W+100])for(let v of [-100,L+100]){
let p=invert((u-X)*(1-d/D)/K,(v-Y)*(1-d/D)/K,d)
for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i])}}
const basis=[[1,0,0],[0,1,0],[0,0,1]].map(v=>rotate(...v))
g.save()
g.font='bold 12px monospace';g.textAlign='center'
for(let i=0;i<3;i++){
const j=(i+1)%3,k=(i+2)%3,b=basis[i]
function span(u,v,axis){
let p=[0,0,0];p[j]=u;p[k]=v
let base=rotate(...p),a=lo[i],e=hi[i]
if(Math.abs(b[2])<1e-9){if(Math.abs(base[2])>depthLimit)return}
else{
let s=(-depthLimit-base[2])/b[2],t=(depthLimit-base[2])/b[2]
a=Math.max(a,Math.min(s,t));e=Math.min(e,Math.max(s,t))}
if(e<=a)return
function point(t){
let x=base[0]+b[0]*t,y=base[1]+b[1]*t,d=base[2]+b[2]*t
if(!axis&&sources.length){
p[i]=t
for(let star of sources){
let dx=p[0]-star.x,dy=p[1]-star.y,dz=p[2]-star.Z
let r2=dx*dx+dy*dy+dz*dz
let strength=Math.min(.78,1700*G()*star.m/(light()**2*(r2+5600)))
if(strength<.002)continue
let h=rotate(dx,dy,dz)
x-=strength*h[0];y-=strength*h[1];d-=strength*h[2]
}}
let f=K/(1-d/D)
return [X+x*f,Y+y*f]}
let start=point(a),end=point(e)
if(Math.max(start[0],end[0])< -100||Math.min(start[0],end[0])>W+100||Math.max(start[1],end[1])< -100||Math.min(start[1],end[1])>L+100)return

let h=Math.abs((base[2]+b[2]*(a+e)/2)/depthLimit)
g.globalAlpha=((u===0||v===0) ? .31 : .13)*(1-.8*h)
g.strokeStyle=axisColors[i];g.lineWidth=.9;g.beginPath();g.moveTo(...start)
if(sources.some(star=>{let s=[star.x,star.y,star.Z];return (s[j]-u)**2+(s[k]-v)**2<Math.min(3000000,400000*K)})){
let n=Math.min(200,Math.ceil((e-a)*K/12))
for(let m=1;m<n;m++)g.lineTo(...point(a+(e-a)*m/n))}
g.lineTo(...end);g.stroke()
}
if(grid.checked){
for(let u=Math.ceil(lo[j]/step);u<=Math.floor(hi[j]/step);u++)
for(let v=Math.ceil(lo[k]/step);v<=Math.floor(hi[k]/step);v++)span(u*step,v*step,false)
}
g.globalAlpha=1

}
g.restore()
if(!grid.checked)return ''
let text='<br>3D grid · '+(solar()?(step/solarScale).toPrecision(4)+' au':step+' lu')+' spacing'
if(solar()&&compressed)text='<br>Grid · display units only';if(M()!==3||!bend.checked)return text
if(!sources.length)return text+(!grav.checked||!G()?'<br>Gravity off · flat grid':'<br>Add a star for curvature')
let p=selected||items.find(p=>p.type!=='Star')
text+='<br>Illustrative warp · exaggerated'
if(!p||p.type==='Star')return text+'<br>Select a nonstellar probe'
let star=sources.reduce((a,b)=>distance(a)<distance(b)?a:b)
function distance(s){return H(p.x-s.x,p.y-s.y,p.Z-s.Z)}
let r=distance(star)
if(!solar()&&r<=2*G()*star.m/light()**2)return text+'<br>Outside weak-field regime'
if(solar())return text+'<br>Solar 𝒦 '+(48*(star.mu*ratio('G')/(299792.458*ratio('c'))**2)**2/Math.hypot(...p.pos.map((x,k)=>x-star.pos[k]))**6).toExponential(3)+' km⁻⁴'
return text+'<br>𝒦 ≈ '+curvatureAt(star,r).toExponential(3)+' lu⁻⁴<br>'+p.name+' · relative to '+star.name
}
bend.onchange=()=>{if(bend.checked)grid.checked=true}

function draw(now){
if(isWide()){drawUniverse(now);requestAnimationFrame(draw);return}
let dt=Math.max(0,Math.min(.06,(now-last)/1000))*parseFloat(speed.value);last=now
if(solar()){if(run)advanceSolar(dt*10)}else{if(run)integrate(dt)
sync();kick(0)}
let side=W>880&&!document.body.classList.contains("fold")?290:0;X=(W+side)/2+dx;Y=L/2+dy;K=Math.max(.001,Math.min((W-side)/1090,Math.max(180,L-130)/760)*z)
g.clearRect(0,0,W,L);if(!solar())g.drawImage(stars,0,0)
let gridText=renderFrameGrid()
solarHits=[];if(solar())drawLayers()

let R=rates()
for(let p of items){
p.sr=0;p.d=rotate(p.x,p.y,p.Z)[2]
if(bound(p)){cloud(p);continue}
if(time-sample>.09||sample>time){p.path.push([p.x,p.y,p.Z]);if(p.path.length>750)p.path.shift()}
if(solar()&&trail.checked&&p.reference){g.beginPath();for(let q of p.reference)g.lineTo(...project(...scaled(q)));g.strokeStyle=p.color+'48';g.lineWidth=1;g.stroke()}
if(trail.checked){g.beginPath();for(let q of p.path){let [x,y,d]=project(...q);if(d*Math.min(z,1)<1740)g.lineTo(x,y)}if(p.d*Math.min(z,1)<1740)g.lineTo(...project(p.x,p.y,p.Z));g.strokeStyle=p.color+'75';g.lineWidth=1;g.stroke()}
if(cosmo()&&expand.checked&&flow.checked&&p.d*Math.min(z,1)<1300){
let a=project(p.x,p.y,p.Z),s=1+.14*R.h,b=project(p.x*s,p.y*s,p.Z*s),t=Math.atan2(b[1]-a[1],b[0]-a[0]),col=R.acc>0?'#e4a0ff':'#67d9ff'
line(a,b,col);for(let i of [-.5,.5])line(b,[b[0]-7*cos(t+i),b[1]-7*sin(t+i)],col)}
}
if(time-sample>.09||sample>time)sample=time
let order=items.slice().sort((a,b)=>a.d-b.d);order.forEach(body)
if(drag&&pending)line(drag,drag.end,'#c5bbff',2)
state.textContent=run?'● RUNNING':'Ⅱ PAUSED';count.textContent=items.length+' bodies · '+mode.value.split(' ·')[0]
let p=selected||items.find(a=>a.type!='Star'&&!bound(a))
let metrics=p?p.name+' · |g| '+format(H(p.ax,p.ay,p.az))+' lu/tu²':'Empty space'
if(pnLimit)metrics+='<br>1PN limit · affected pairs use Newtonian gravity'
if(M()==3&&p)metrics+='<br>1PN correction '+format(p.pn)+' lu/tu²'+(p.pn?'<br>|δg| / |gₙ| ≈ '+format(100*p.pn/p.newton)+'%':'')
if(M()==2&&p)metrics+='<br>v/c '+format(H(p.u,p.v,p.w)/mass(p)/light())
if(M()==4)metrics+=em.checked?'<br>1s · a₀ = '+format(bohr())+' lu':'<br>Electric binding off'
if(cosmo())metrics='a = '+format(A)+' · +'+format(elapsed)+' Gyr<br>H = '+format(expand.checked?67.4*R.h:0)+' km/s/Mpc<br>'+(expand.checked?(R.acc>0?'Accelerating ↗':'Decelerating ↘'):'Expansion frozen')+' · ΩΛ '+format(R.de/(R.h**2||1))
if(solar()){target.selectedIndex=items.indexOf(selected)+1
metrics='JD '+(2451545+time).toFixed(3)+' TDB<br>'+(compressed?'Compressed distances':'Linear distances')+' · 3 h step<br>'+(M()<2&&grav.checked&&G()&&baseline?'|ΔE/E₀| '+Math.abs(energy()/baseline-1).toExponential(3):'Non-reference dynamics')+(edited?' · edited':'')}
summary.innerHTML=metrics+gridText
$('output').textContent=solar()?time.toFixed(3)+' d':time.toFixed(1)+' tu'
info.hidden=!selected||solar()
if(solar()&&selected&&chosen!==selected)viewDetails(selected)
if(solar()&&!selected&&chosen?.pos){chosen=null;$('#selection').hidden=true}
if(solar()&&selected)$('#selectionTitle').innerHTML=solarStats(selected)
if(selected){let p=selected,b=p.partner,d=b?H(b.x-p.x,b.y-p.y,b.Z-p.Z):0
$('#stats').innerHTML=solar()?solarStats(p):'<b>'+p.name+'</b><br>XYZ　'+[p.x,p.y,p.Z].map(format).join(' · ')+'<br>Mass '+p.m+' · Charge '+format(p.q*ratio('e⁻ charge magnitude'))+'<br>Speed '+format(H(p.u,p.v,p.w)/mass(p))+' lu/tu<br>|g| '+format(H(p.ax,p.ay,p.az))+' lu/tu²<br>'+ (b?(bound(b)||bound(p)?'Hydrogen · 1s density':'Pair distance '+format(d)+'<br>'+(d>220?'Separated':em.checked?'Within atomic range':'Electric binding off')):quark(p)?strong.checked?'Confinement enabled':'Confinement off':p.type=='Neutron'&&weak.checked?'Free decay clock '+p.age.toFixed(1)+' / 8':p.type=='Dark matter'?'Gravity only':'')}
requestAnimationFrame(draw)}
info.innerHTML='<div id=stats></div><div class=row><button id=inspect>Explore ↗</button><button id=mini>Fold</button><button id=removeBody>Remove</button><button id=dismiss>Close</button></div>'
dismiss.onclick=()=>selected=null
removeBody.onclick=()=>{if(selected.partner)selected.partner.partner=null;items.splice(items.indexOf(selected),1);selected=null}
menu.onclick=()=>innerWidth>880?document.body.classList.toggle('fold'):$('aside').classList.toggle('open')
function pause(v){run=v;play.textContent=v?'Ⅱ':'▶'}
play.onclick=()=>pause(!run)
step.onclick=()=>{pause(false);if(solar()){advanceSolar(solarStep);return}integrate(.1)}
reset.onclick=restart
scene.onchange=()=>{if(solar())mode.selectedIndex=0;else if(scenario()==4)mode.selectedIndex=5;else if(scenario()==5)mode.selectedIndex=3;else if(cosmo())mode.selectedIndex=0;restart();$('aside').classList.remove('open')}
mode.onchange=()=>{
if(solar()){updateSolar();return}
cosmic.hidden=!cosmo()
if(cosmo()&&!scenario()&&items.length==7&&items[0].name=="Sol"){scene.selectedIndex=4;restart()}
else if(M()==4&&!scenario()&&items.length==7&&items[0].name=="Sol"){scene.selectedIndex=1;restart()}
else if(!cosmo()){A=1;elapsed=0}
$('aside').classList.remove('open')}
minus.onclick=()=>z=Math.max(.002,z/1.25)
plus.onclick=()=>z=Math.min(20,z*1.25)
fit.onclick=()=>{dx=dy=0;yaw=.18;pitch=.56;z=550/Math.max(550,...items.map(p=>H(p.x,p.y,p.Z)))}
c.onwheel=e=>{if(isWide()){zoomAtlas(e.deltaY>0?.8:1.25,e.x,e.y);return}e.deltaY>0?minus.click():plus.click()}
$('#close').onclick=()=>dlg.close()
add.onclick=()=>{
if(solar())return addSolar()
dialog('<b>Add matter</b><p>Tap or click to place, drag to launch in the camera plane.</p><div class=row>Depth (lu)<input type=number id=dep value=0 min=-1200 max=1200></div><div class=row>Depth speed<input type=number id=vel value=0></div><div id=choices></div>')
for(let t of ['Hydrogen',...Object.keys(types)]){
let btn=document.createElement('button');btn.innerHTML='<span style="color:'+(types[t]?.[3]||'#fff')+'">●</span>'+t;btn.onclick=()=>{depth=Math.min(1200,Math.max(-1200,+$('#dep').value));launch=+$('#vel').value;pending=t;hint.hidden=false;hint.textContent=t+' · Tap or click to place, drag to launch · Tap here to cancel';dlg.close();$('aside').classList.remove('open')};$('#choices').append(btn)}}
hint.onclick=()=>{pending=null;hint.hidden=true}
help.onclick=()=>solar()?$("#methods").click():dialog('<b>Orbythron · Model guide</b><p>Drag to orbit, Shift-drag to pan, scroll to zoom. Click a body to inspect it. The crosshair resets the camera. Length (lu), mass and time (tu) use illustrative scales. |g| measures local gravitational acceleration. Trails record simulated motion only. Initial circular speeds use the current G. A live gravity change preserves existing momentum. Gravity uses Plummer softening (2 lu for stellar pairs, 10 lu otherwise) and a smaller step during close encounters. In 1PN mode the test-body correction is omitted for star–star pairs, compactness above 0.1 or relative speed above 0.5 c.</p><p>Under Display, toggle the 3D grid. Grid colors follow X (red), Y (green), Z (blue). Spacing adapts to zoom. Each frame shows a spatial slice at the current time.</p><p>Einstein gravity enables an exaggerated radial warp around stars. This visual convention does not alter trajectories or solve the metric. The readout uses the isolated Schwarzschild exterior estimate 𝒦 = 48(GM/c²)²/r⁶ for the nearest star, treating simulation distance as areal radius. It omits other fields and stellar interiors. Units are inverse fourth powers of sandbox length. Special relativity alone has flat spacetime.</p><p>Choose Relativistic orbit for a close stellar pass. Reset between comparisons. Newtonian leapfrog and discrete Lagrangian kick–drift approximate the same classical laws. Special relativity changes the momentum–velocity relation. Einstein gravity uses a first post-Newtonian test-body correction near stars, valid only at low compactness and low v/c. No full spacetime evolution.</p><p>Quantum mode uses the analytic hydrogen ground state, sampling |ψ|² ∝ exp(−2r/a₀). Add Hydrogen or use Atomic laboratory. The cloud follows its proton. Other bodies stay classical. No many-body quantum dynamics.</p><p>ΛCDM uses a flat Friedmann background, starting today at a = 1. Matter 0.315, radiation 0.00009 and vacuum 0.68491. Expansion stretches positions and redshifts peculiar momentum. Arrows show expansion, purple for acceleration and cyan for deceleration. Dark energy changes the vacuum term. Local gravity is a separate scaled approximation. Tracers do not change background density. </p><p>Strong forces use springs and a short-range potential. Weak decay is a timed neutron conversion without an antineutrino. No collisions, chemistry or quantitative predictions. Extreme constants can exceed model validity.</p>')
c.onpointerdown=e=>{if(flightMode()){c.setPointerCapture(e.pointerId);startRotation(e);return}if(isWide()){c.setPointerCapture(e.pointerId);dragSky=[e.x,e.y,cam.a,cam.e,panX,panY,e.shiftKey];return}c.setPointerCapture(e.pointerId);drag=[e.x,e.y,dx,dy,yaw,pitch];drag.end=[e.x,e.y];drag.pan=e.shiftKey}
c.onpointermove=e=>{if(flightMode()){rotateFlight(e);return}if(isWide()){if(dragSky?.[6]){panX=dragSky[4]+e.x-dragSky[0];panY=dragSky[5]+e.y-dragSky[1]}else if(dragSky){cam.a=dragSky[2]+.006*(e.x-dragSky[0]);cam.e=Math.max(-1.57,Math.min(1.57,dragSky[3]+.006*(e.y-dragSky[1])))}return}if(!drag)return;drag.end=[e.x,e.y];if(pending)return
let u=e.x-drag[0],v=e.y-drag[1]
if(drag.pan){dx=drag[2]+u;dy=drag[3]+v}else{yaw=drag[4]+u*.006;pitch=Math.max(-PI/2,Math.min(PI/2,drag[5]+v*.006))}}
c.onpointercancel=()=>{drag=flyDrag=dragSky=null}
c.onpointerup=e=>{if(flightMode()){if(flyDrag&&H(e.x-flyDrag[0],e.y-flyDrag[1])<6)pickSky(e.x,e.y);flyDrag=null;return}if(isWide())return wideClick(e);if(!drag)return
let [x,y]=drag;drag=null;if(H(e.x-x,e.y-y)<5){info.classList.remove('folded');$('#mini').textContent='Fold'}
if(pending){let k=(1-depth*Math.min(1,z)/1800)/K,[a,b,d]=invert((x-X)*k,(y-Y)*k,depth),[u,v,w]=invert((e.x-x)*k,(e.y-y)*k,launch),n=items.length
insert(pending,a,b,u,v);for(let p of items.slice(n)){p.Z=d;p.w=w*p.m}selected=items[n];hint.click()}
else if(H(e.x-x,e.y-y)<5&&solar())pickSolar(x,y);else if(H(e.x-x,e.y-y)<5)selected=items.filter(p=>p.sr&&H(p.sx-x,p.sy-y)<p.sr+10).sort((a,b)=>b.d-a.d)[0]}
buildAtlas();initFlight();initAtlas();skyInit();onresize=resize;resize();restart();requestAnimationFrame(draw)
