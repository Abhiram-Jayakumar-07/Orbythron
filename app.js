const $=s=>document.querySelector(s),c=$('canvas'),g=c.getContext('2d'),dlg=$('dialog'),PI=Math.PI,T=2*PI,H=Math.hypot
let items=[],run=true,time=0,z=1,dx=0,dy=0,selected,pending,drag,W,L,X,Y,K,stars
for(let [id,name,sym,color,on] of [['grav','Gravity','◎','#b09afa',1],['em','Electromagnetism','ϟ','#69ceff',1],['strong','Strong interaction','✣','#ffa067',1],['weak','Weak decay','∿','#6ce3bf',0],['axialRotation','Axial rotation','↻','#80ecc6',1],['trail','Motion trails','☄','#aab4d0',1],['names','Body labels','Aa','#aab4d0',1],['grid','3D spacetime grid','⊞','#aab4d0',1],['bend','Curvature · visual','∿','#d8acff',1]]){
$(id=='weak'||['grav','em','strong'].includes(id)?'#forces':'#display').insertAdjacentHTML('beforeend','<div class=row><i style="color:'+color+'">'+sym+'</i>'+name+'<input aria-label="'+name+'" type=checkbox id='+id+(on?' checked':'')+'></div>')}
const types={Star:[10000,0,51,'#ff9a30'],Planet:[1,0,15,'#419cff'],Moon:[.1,0,8,'#bab7b3'],Proton:[2,1,12,'#ff7466'],Neutron:[2,0,12,'#b4acff'],Electron:[.05,-1,6,'#65dfff'],Positron:[.05,1,6,'#ff91ce'],'Up quark':[.5,2/3,9,'#7bf9c1'],'Down quark':[.5,-1/3,9,'#ffbd66']}
Object.assign(types,{'Dark matter':[280,0,19,'#9777ff'],Asteroid:[.015,0,6,'#c69a78']})
// Sandbox presets use scaled mass, elementary charge, display radius and color.
// They mix astronomical and particle scales for exploration, not SI predictions.
Object.assign(types,{
 'Brown dwarf':[500,0,25,'#c85338'],'Red giant':[16000,0,72,'#ff6736'],
 'White dwarf':[6000,0,14,'#dbeeff'],'Neutron star':[14000,0,31,'#86e7ff'],
 'Black hole':[50000,0,42,'#ffac60'],Quasar:[90000,0,54,'#ffe1ab'],
 Muon:[.4,-1,7,'#4dcddd'],Tau:[1.2,-1,8,'#9cafff'],
 'Electron neutrino':[.001,0,4,'#76edc8'],'Muon neutrino':[.001,0,4,'#76dfe1'],'Tau neutrino':[.001,0,4,'#b9c2ff'],
 'Charm quark':[1.2,2/3,10,'#a5f09a'],'Strange quark':[.8,-1/3,9,'#c3a3ff'],
 'Top quark':[5,2/3,12,'#8bf2dc'],'Bottom quark':[2,-1/3,10,'#fc8caf'],
 'Higgs boson':[4,0,12,'#ffe38a'],Photon:[0,0,6,'#fff39d'],Gluon:[0,0,6,'#afef76'],
 'W+ boson':[3,1,10,'#ffa49d'],'W− boson':[3,-1,10,'#8ccaff'],'Z boson':[3.3,0,10,'#bbadff'],
 Graviton:[0,0,6,'#d6adff']
})
// Menu groups describe navigation. Subtypes distinguish planets, companions and active nuclei.
const matterGroups=[
 ['Planets',['Planet','Moon','Asteroid']],
 ['Stars',['Star','Red giant','Brown dwarf']],
 ['Condensed matter objects',['Black hole','Quasar','Neutron star','White dwarf']],
 ['Leptons',['Electron','Positron','Muon','Tau','Electron neutrino','Muon neutrino','Tau neutrino']],
 ['Quarks',['Up quark','Down quark','Charm quark','Strange quark','Top quark','Bottom quark']],
 ['Bosons',['Higgs boson','Photon','Gluon','W+ boson','W− boson','Z boson']],
 ['Graviton',['Graviton']],
 ['Other matter',['Hydrogen','Proton','Neutron','Dark matter']]
]
const matterNotes={
 'Red giant':'Expanded, evolved star','Brown dwarf':'Substellar object','White dwarf':'Dense stellar remnant',
 'Neutron star':'Stellar remnant shown as a pulsar','Black hole':'Illustrative accretion disk',
 Quasar:'Active galactic nucleus powered by a supermassive black hole',
 'Higgs boson':'Scalar · spin 0',Photon:'Vector · spin 1 · light ray',Gluon:'Vector · spin 1 · illustrative tracer only',
 'W+ boson':'Vector · spin 1','W− boson':'Vector · spin 1','Z boson':'Vector · spin 1',
 Graviton:'Hypothetical · spin 2 · massless tracer'
}
const matterSymbols={Electron:'e⁻',Positron:'e⁺',Muon:'μ⁻',Tau:'τ⁻','Electron neutrino':'νₑ','Muon neutrino':'νμ','Tau neutrino':'ντ',
 'Up quark':'u','Down quark':'d','Charm quark':'c','Strange quark':'s','Top quark':'t','Bottom quark':'b',
 'Higgs boson':'H',Photon:'γ',Gluon:'g','W+ boson':'W⁺','W− boson':'W⁻','Z boson':'Z',Graviton:'G',Hydrogen:'H',Proton:'p⁺',Neutron:'n'}
const compactKinds={'Black hole':'hole',Quasar:'quasar','Neutron star':'pulsar'}
const stellarPeriods={Star:36,'Red giant':90,'Brown dwarf':5,'White dwarf':3,'Neutron star':1.4,'Black hole':12,Quasar:18}
function stellar(type){return Object.hasOwn(stellarPeriods,type)}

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
// Signed sidereal hours and effective tilt (retrograde sign already in period).
// Fixed poles with a common node and arbitrary zero meridian, no tidal torques.
const rotationData={Sun:[609.1,7.25],Mercury:[1407.6,.034],Venus:[-5832.5,2.64],
 'Earth–Moon':[23.93447,23.44],Mars:[24.623,25.19],Jupiter:[9.925,3.13],
 Saturn:[10.7,26.73],Uranus:[-17.24,82.23],Neptune:[16.11,28.32]}
function spinPeriod(p){
 if(p.tracer)return 0
 if(solar())return (rotationData[p.name]?.[0]??({Planet:24,Moon:96,Asteroid:8}[p.type]||0))/24
 return stellarPeriods[p.type]||({Planet:9,Moon:18,Asteroid:5}[p.type]||0)
}
// Separate spin time from orbital time so resuming never skips ahead.
const spinControl=$('#axialRotation')
let frozenAt=null,skippedSpinTime=0
function simulationTime(){return time+(solar()?carry:0)}
function spinTime(){return (frozenAt??simulationTime())-skippedSpinTime}
spinControl.onchange=()=>{
 if(!spinControl.checked&&frozenAt===null)frozenAt=simulationTime()
 else if(spinControl.checked&&frozenAt!==null){
  skippedSpinTime+=simulationTime()-frozenAt
  frozenAt=null
 }
}
function spinPhase(p){
 const period=spinPeriod(p)
 return period?T*((spinTime()-p.born)%period)/period:0
}
let autoOrbit=true
function circularLaunch(type,x,y,z){
 if(!grav.checked||G()<=0||cosmo()||(!stellar(type)&&!['Planet','Moon','Asteroid'].includes(type)))return
 let best=0,result
 for(const host of items){
  if(!spinPeriod(host))continue
  const a=x-host.x,b=y-host.y,c=z-host.Z,r=H(a,b,c)
  if(!r)continue
  const soft=stellar(type)||stellar(host.type)?4:100
  const factor=G()/(r*r+soft)**1.5
  const pull=host.m*r*factor
  if(pull<=best)continue
  best=pull
  let speed=r*Math.sqrt((host.m+types[type][0])*factor)
  if(M()===2){
   const half=speed**2/(2*light()**2)
   speed/=Math.sqrt(H(1,half)+half)
  }
  const h=H(a,b),m=mass(host)
  result=[host.u/m+(h?-b/h:1)*speed,host.v/m+(h?a/h:0)*speed,host.w/m]
 }
 return result
}
function make(type,x,y,u=0,v=0,name=type,r,col){
let [m,q,size,color]=types[type],p={born:spinTime(),Z:0,w:0,ax:0,ay:0,az:0,pn:0,type,x,y,u:u*m,v:v*m,m,q,name,r:r||size,color:col||color,path:[],age:0}
if(m===0){
 // A massless marker stores a direction vector. Its magnitude is arbitrary.
 p.u=u;p.v=v
 if(!u&&!v)p.u=1
}
if(compactKinds[type])p.compact=compactKinds[type]
if(matterNotes[type])p.description=matterNotes[type]+'. Sandbox model with illustrative scales.'
items.push(p);return p}
function insert(type,x,y,u,v){
if(type=='Hydrogen'){let a=make('Proton',x,y,u,v-(M()==4&&em.checked?0:1.4)),b=make('Electron',x+85,y,u,v+(M()==4&&em.checked?0:56));a.partner=b;b.partner=a}
else make(type,x,y,u,v)}
function launchMatter(type,x,y,z,u,v,w){
 const start=items.length
 insert(type,x,y,u,v)
 for(let p of items.slice(start)){
 p.Z=z
 if(!p.m){
  p.u=u;p.v=v;p.w=w
  if(!H(u,v,w))[p.u,p.v,p.w]=invert(1,0,0)
  continue
 }
 p.w=w*p.m
 if(M()===2){
 let beta=H(p.u,p.v,p.w)/(p.m*light())
 if(!(beta<1)){items.length=start;return false}
 let gamma=1/Math.sqrt(1-beta*beta)
 p.u*=gamma;p.v*=gamma;p.w*=gamma
 }
 }
 return true
}
function scenario(){return solar()?6:scene.selectedIndex}
const target=$('#target')
target.innerHTML=['Overview','Sun',...elements.map(e=>e[0])].map(n=>'<option>'+n+'</option>').join('')
target.onchange=()=>{selected=items[target.selectedIndex-1];info.classList.remove('folded');$('#mini').textContent='Fold';$('aside').classList.remove('open')}
$('#inner').onclick=()=>{dx=dy=0;z=17}
$('#outer').onclick=()=>fit.click()
$('#snapshot').onclick=exportSolar
$('#methods').onclick=()=>dialog('<b>Solar System · methods</b><p>Initial epoch JD 2451545.0 TDB. JPL Table 1 mean elements converted to approximate Keplerian states, then shifted to the nine-body barycenter in J2000 ecliptic orientation. The Earth marker includes the Moon. Other satellite systems are represented by their planetary centers of mass.</p><p>Default Newtonian pair gravity with DE440 GM values, velocity Verlet, fixed 10,800 s steps. Point masses. Lagrangian uses kick–drift, special relativity limits drift speed, and Einstein gravity adds a solar test-particle 1PN correction. No full GR or resolved moons. |ΔE/E₀| is relative energy drift, not position accuracy. The calculation is illustrative and unsuitable for navigation. Overrides to G and c scale the corresponding terms. Only gravity acts on neutral astronomical point masses. Nuclear, quantum and expansion models are outside this solver. Changes reset the energy reference.</p><p>Trails include faint initial reference ellipses. CSV vectors use the simulated barycenter. 1 au = 149,597,870.7 km.</p><a target="_blank" href="https://ssd.jpl.nasa.gov/planets/approx_pos.html">JPL elements ↗</a> · <a target="_blank" href="https://ssd.jpl.nasa.gov/astro_par.html">JPL parameters ↗</a>')
function restart(){if(grab)c.onpointercancel();motion=null;
if(!solar())$('#guide').textContent=innerWidth<=880?'Drag to move · Tap to cycle · Pinch to zoom':'Drag body · Right-drag orbit · Middle pan · F center · Del remove'
skippedSpinTime=0;frozenAt=spinControl.checked?null:0
chosen=null;$("#selection").hidden=true;
document.body.classList.toggle('solar',solar());$('#solarPanel').hidden=!solar();$('#scenarios').hidden=solar();target.selectedIndex=0

A=1;elapsed=0;yaw=.18;pitch=.56;sample=0;items=[];selected=pending=null;hint.hidden=true;time=dx=dy=0;z=1
if(solar()){compressed=true;initSolar();pitch=1.08;cosmic.hidden=true;return}
if(!scenario()){make('Star',0,0,0,0,'Sol')
;[[108,2.9,'Cinder',8,'#e79a66'],[177,4.2,'Vela',13,'#e6b183'],[250,.3,'Terra',20,'#398dec'],[337,2.35,'Ares',12,'#e66b44'],[429,5.65,'Zephyr',31,'#d99e78'],[550,1.5,'Lyra',23,'#83cced']].forEach(([d,a,n,r,col])=>{
let tilt=.19*Math.sin(d),ct=cos(tilt),st=sin(tilt)
let speed=grav.checked?Math.sqrt(G()*(items[0].m+types.Planet[0])*d*d/Math.pow(d*d+4,1.5)):0
// Circular motion with transverse force requires gamma*v² = GM r²/(r²+eps²)^(3/2).
if(M()===2){
 const half=speed**2/(2*light()**2)
 speed*=Math.sqrt(H(1,half)+half)
}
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
function mass(p){if(!p.m)return H(p.u,p.v,p.w)/light();return M()==2?H(p.m,p.u/light(),p.v/light(),p.w/light()):p.m}
function bound(p){return M()==4&&em.checked&&p.partner&&p.type=='Electron'}
function sync(){
for(let p of items)if(p.partner&&p.type=='Electron'){
let a=p.partner
if(bound(p)){
 if(!p.cloud){
 // Store relative momentum for a reversible change of representation.
 p.relative=['u','v','w'].map(k=>p[k]/p.m-a[k]/a.m)
 p.offset=[p.x-a.x,p.y-a.y,p.Z-a.Z]
 p.cloud=true
 }
 for(let k of ['u','v','w']){
 let v=(a[k]+p[k])/(a.m+p.m)
 a[k]=a.m*v;p[k]=p.m*v
 }
 p.x=a.x;p.y=a.y;p.Z=a.Z
}else if(p.cloud){
 p.cloud=false
 for(let [i,k] of ['u','v','w'].entries()){
 let impulse=p.relative[i]*a.m*p.m/(a.m+p.m)
 a[k]-=impulse;p[k]+=impulse
 }
 p.x=a.x+p.offset[0];p.y=a.y+p.offset[1];p.Z=a.Z+p.offset[2]
}}}
function gravityMass(p){return p.m+(p.partner&&bound(p.partner)?p.partner.m:0)}
let pnLimit=false
function kick(dt){
pnLimit=false
for(let p of items)p.ax=p.ay=p.az=p.pn=p.du=p.dv=p.dw=p.newton=0
for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
let a=items[i],b=items[j];if(!a.m||!b.m||bound(a)||bound(b))continue
let x=b.x-a.x,y=b.y-a.y,l=b.Z-a.Z,d=H(x,y,l),s=d*d+(stellar(a.type)||stellar(b.type)?4:100),r=Math.sqrt(s)
let ma=gravityMass(a),mb=gravityMass(b),F=grav.checked?G()*ma*mb/(s*r):0
for(let [p,h] of [[a,F/ma],[b,-F/mb]]){p.ax+=x*h;p.ay+=y*h;p.az+=l*h}
if(M()==3&&F&&(stellar(a.type)!==stellar(b.type))){
let [p,t,sig]=stellar(a.type)?[b,a,1]:[a,b,-1],u=p.u/p.m-t.u/t.m,v=p.v/p.m-t.v/t.m,w=p.w/p.m-t.w/t.m,mu=G()*t.m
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
if((!grav.checked||!G())&&!em.checked&&!strong.checked)return maximum
let h=maximum
for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
let a=items[i],b=items[j];if(!a.m||!b.m||bound(a)||bound(b))continue
let r=Math.sqrt((a.x-b.x)**2+(a.y-b.y)**2+(a.Z-b.Z)**2+((stellar(a.type)||stellar(b.type))?4:100))
let m=mass(a),n=mass(b),v=H(a.u/m-b.u/n,a.v/m-b.v/n,a.w/m-b.w/n)
let strength=grav.checked?G()*(gravityMass(a)+gravityMass(b)):0
if(em.checked&&a.q&&b.q&&!bound(a.partner||{})&&!bound(b.partner||{}))
 strength+=14000*q2()*Math.abs(a.q*b.q)*(1/a.m+1/b.m)
// Resolve spring oscillations even when gravity and charge are off.
if(strong.checked&&quark(a)&&quark(b))h=Math.min(h,.025/Math.sqrt(.034*(1/a.m+1/b.m)))
if(strong.checked&&nuclear(a)&&nuclear(b))h=Math.min(h,.025/Math.sqrt(4*(1/a.m+1/b.m)))
if(strength||strong.checked&&(quark(a)&&quark(b)||nuclear(a)&&nuclear(b)))
 h=Math.min(h,.02*Math.sqrt(r**3/(strength||1e-30)),.035*r/Math.max(v,1e-12))}
return h}
function integrate(duration){
sync();let left=duration,steps=0
while(left>1e-12){
let h=safeStep(Math.min(.01,left))
if(left-h<1e-10)h=left
if(!(h>1e-10)||++steps>1800){pause(false);hint.hidden=false;hint.textContent='Time step too small. Reduce speed or interaction strength. Click to dismiss.';return}
if(tick(h)===false)return
left-=h}}

function tick(dt){
time+=dt;sync();let lag=M()==1
kick(lag?dt:dt/2);if(M()===4)sync()
let scale=1
if(cosmo()&&expand.checked&&A<1e5){let da=.026*dt;scale=Math.exp(da*rates(A*Math.exp(da*rates().h/2)).h);A*=scale;elapsed+=da*14.51;if(A>=1e5)expand.checked=false}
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
// Keep projection and pointer events in CSS pixels. Only the backing buffer scales.
W=innerWidth;L=innerHeight
c.style.width=W+'px';c.style.height=L+'px'
let dpi=W<=880?Math.min(devicePixelRatio,2):devicePixelRatio
c.width=Math.round(W*dpi);c.height=Math.round(L*dpi)
g.setTransform(c.width/W,0,0,c.height/L,0,0)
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
function body(p){
let [x,y,d,f]=project(p.x,p.y,p.Z);if(d*Math.min(z,1)>1740||bound(p))return;let r=Math.max(3,p.r*Math.sqrt(K)*f);if(solar())r=Math.max(2,p.r*(compressed?1.12:1)*(p.type==="Star"?z:Math.pow(z,.63)));p.sx=x;p.sy=y;p.sr=r;if(solar())solarHits.push({p,x,y,r:p.name==="Saturn"?r*1.94:r})
if(p.compact)drawEngine(g,p,x,y,r,yaw+spinPhase(p),pitch)
else if(stellar(p.type)){glow(x,y,r*3.9,p.color+'71');glow(x,y,r*2,p.color+'ae')}
else glow(x,y,r*1.8,p.color+'44')
if(p.decay){p.img=null;p.decay=false}
if(!p.compact)globe(g,p,x,y,r,yaw,pitch,!!motion,spinPhase(p),solar()?(rotationData[p.name]?.[1]||0)*PI/180:0)
if(selected==p){g.beginPath();g.arc(x,y,r+6,0,T);g.strokeStyle='#ccc4ff';g.lineWidth=1;g.stroke()}
if((labelMode==='on')&&(!solar()||compressed||z>=5||p===selected||p===items[0]||items.indexOf(p)>=5)&&(!p.tracer||p==selected)){g.fillStyle='#d0d6ec';g.font='12px Arial';g.textAlign='center';g.fillText(p.name,x,y+r+20);if(solar())solarHits.push({p,x,y:y+r+16,w:g.measureText(p.name).width/2+4})}}
let last=0,sample=0
const bend=$('#bend')
let previousModel=-1
const axisColors=['#ff9498','#80ecc6','#84b5ff']
function curvatureAt(star,r){
return 48*(G()*gravityMass(star)/light()**2)**2/r**6
}
function renderFrameGrid(){
if(previousModel!==M()){
previousModel=M()

if(M()===3){grid.checked=true;bend.checked=true}
}

if(!grid.checked)return ''
const step=2**Math.round(Math.log2(Math.max(132,W/12,L/9)/K))
const D=1800/Math.min(z,1),depthLimit=Math.min(3.8*step,D*.48)
// Visual scale adapts to the grid. Only the scalar below uses physical distances.
const massOf=p=>solar()?p.mu:gravityMass(p)
const sources=bend.checked&&grav.checked&&G()>0?items.filter(p=>!bound(p)&&massOf(p)>0).sort((a,b)=>massOf(b)-massOf(a)).slice(0,12):[]
const peak=sources.length?massOf(sources[0]):1
const warp=sources.map(p=>({p,weight:(massOf(p)/peak)**.42}))
const gain=Math.min(2,ratio('G')/ratio('c')**2)
const drop=rotate(0,0,1)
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
let well=0,inward=0,sideways=0
for(const {p:star,weight} of warp){
 const r2=((p[0]-star.x)**2+(p[1]-star.y)**2+(p[2]-star.Z)**2)/(step*step)
 const influence=weight/(1+r2*.75)
 well+=influence
 inward+=influence*(p[0]-star.x)
 sideways+=influence*(p[1]-star.y)
}
const sag=Math.min(step*1.45,D*.32)*Math.tanh(gain*well)
const pull=.44*Math.abs(drop[2])*Math.tanh(gain*well)/Math.max(1,well)
x-=pull*(inward*basis[0][0]+sideways*basis[1][0])
y-=pull*(inward*basis[0][1]+sideways*basis[1][1])
x-=drop[0]*sag;y-=drop[1]*sag;d-=drop[2]*sag
}
let f=K/(1-d/D)
return [X+x*f,Y+y*f]}
let start=point(a),end=point(e)
if(Math.max(start[0],end[0])< -100||Math.min(start[0],end[0])>W+100||Math.max(start[1],end[1])< -100||Math.min(start[1],end[1])>L+100)return

let h=Math.abs((base[2]+b[2]*(a+e)/2)/depthLimit)
g.globalAlpha=((u===0||v===0) ? .42 : .15)*(1-.8*h)
g.strokeStyle=axisColors[i];g.lineWidth=.9;g.beginPath();g.moveTo(...start)
if(sources.some(star=>{let s=[star.x,star.y,star.Z];return (s[j]-u)**2+(s[k]-v)**2<36*step*step})){
let n=Math.min(200,Math.ceil((e-a)*K/18))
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
if(solar()&&compressed)text='<br>Grid · display units only';if(!bend.checked)return text
if(!sources.length)return text+(!grav.checked||!G()?'<br>Gravity off · flat grid':'<br>Add matter for curvature')
let p=selected||items.find(p=>p!==sources[0]&&!bound(p))
text+='<br>Illustrative warp · exaggerated'
if(!p||p===sources[0])return text+'<br>Select another body for 𝒦'
let star=sources[0]
function distance(s){return H(p.x-s.x,p.y-s.y,p.Z-s.Z)}
let r=distance(star)
if(solar()?H(...p.pos.map((x,k)=>x-star.pos[k]))<=2*star.mu*ratio('G')/(299792.458*ratio('c'))**2:r<=2*G()*gravityMass(star)/light()**2)return text+'<br>Outside weak-field regime'
if(solar())return text+'<br>Solar 𝒦 ≈ '+(48*(star.mu*ratio('G')/(299792.458*ratio('c'))**2)**2/Math.hypot(...p.pos.map((x,k)=>x-star.pos[k]))**6).toExponential(3)+' km⁻⁴'
return text+'<br>𝒦 ≈ '+curvatureAt(star,r).toExponential(3)+' lu⁻⁴<br>'+p.name+' · relative to '+star.name
}
grid.onchange=()=>{bend.checked=grid.checked}
bend.onchange=()=>{if(bend.checked)grid.checked=true}

let motion=null
function smoothOrbit(now){
 if(!motion)return
 let m=motion
 if(scope!==m.scope||m.camera!==cam){motion=null;return}
 let k=1-Math.exp(-Math.max(1,now-m.last)/35)
 m.last=now
 m.u+=(m.x-m.u)*k;m.v+=(m.y-m.v)*k
 if(H(m.x-m.u,m.y-m.v)<.15){m.u=m.x;m.v=m.y;motion=null}
 if(flightMode()){rotateFlight({x:m.u,y:m.v},m.base);idleAt=now+110;return}
 let scale=3.6/Math.max(440,Math.min(W,L)),a=m.base[2]+(m.u-m.base[0])*scale,e=Math.max(-PI/2,Math.min(PI/2,m.base[3]-(m.v-m.base[1])*scale))
 if(isWide()){cam.a=a;cam.e=e}else{yaw=a;pitch=e}
}
function draw(now){
if(document.getElementById("rift")?.open){last=flyLast=now;requestAnimationFrame(draw);return}
smoothOrbit(now)
if(isWide()){closeBody.hidden=true;drawUniverse(now);hoverLabel();requestAnimationFrame(draw);return}
let dt=Math.max(0,Math.min(.06,(now-last)/1000))*parseFloat(speed.value);last=now
if(solar()){if(run)advanceSolar(dt*10)}else{if(run&&!grab)integrate(dt)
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
if(cosmo()&&expand.checked&&R.h>0&&flow.checked&&p.d*Math.min(z,1)<1300){
let a=project(p.x,p.y,p.Z),s=1+.14*R.h,b=project(p.x*s,p.y*s,p.Z*s),t=Math.atan2(b[1]-a[1],b[0]-a[0]),col=R.acc>0?'#e4a0ff':'#67d9ff'
line(a,b,col);for(let i of [-.5,.5])line(b,[b[0]-7*cos(t+i),b[1]-7*sin(t+i)],col)}
}
if(time-sample>.09||sample>time)sample=time
let order=items.slice().sort((a,b)=>a.d-b.d);order.forEach(body)
if(drag&&pending&&!gesture.pan&&!gesture.cameraOnly)line(drag,drag.end,'#c5bbff',2)
state.textContent=grab?'✦ HOLDING':run?'● RUNNING':'Ⅱ PAUSED';count.textContent=items.length+' bodies · '+mode.value.split(' ·')[0]
let p=selected||items.find(a=>!stellar(a.type)&&!bound(a))
let metrics=p?p.name+' · |g| '+format(H(p.ax,p.ay,p.az))+' lu/tu²':'Empty space'
if(pnLimit)metrics+='<br>1PN limit · affected pairs use Newtonian gravity'
if(M()==3&&p)metrics+='<br>1PN correction '+format(p.pn)+' lu/tu²'+(p.pn?'<br>|δg| / |gₙ| ≈ '+format(100*p.pn/p.newton)+'%':'')
if(M()==2&&p)metrics+='<br>v/c '+format(H(p.u,p.v,p.w)/mass(p)/light())
if(M()==4)metrics+=em.checked&&items.some(bound)?'<br>1s · a₀ = '+format(bohr())+' lu':em.checked?'<br>Add Hydrogen for a 1s cloud':'<br>Electric binding off'
if(cosmo())metrics='a = '+format(A)+' · +'+format(elapsed)+' Gyr<br>H = '+format(expand.checked?defaults['H₀']*R.h:0)+' km/s/Mpc<br>'+(expand.checked?(R.h===0?'Static':R.acc>0?'Accelerating ↗':'Decelerating ↘'):'Expansion frozen')+' · ΩΛ '+format(R.de/(R.h**2||1))
if(solar()){target.selectedIndex=items.indexOf(selected)+1
metrics='JD '+(2451545+time).toFixed(3)+' TDB<br>'+(compressed?'Compressed distances':'Linear distances')+' · 3 h step<br>'+(M()<2&&grav.checked&&G()&&baseline?'|ΔE/E₀| '+Math.abs(energy()/baseline-1).toExponential(3):'Non-reference dynamics')+(edited?' · edited':'')}
if(p&&spinPeriod(p))metrics+=!spinControl.checked?'<br>Axial rotation · off':(p.compact&&p.compact!=='pulsar'?'<br>Disk animation · ':'<br>Spin · ')+format(Math.abs(spinPeriod(p))*(solar()?24:1))+(solar()?' h':' tu')+(spinPeriod(p)<0?' · retrograde':'')
summary.innerHTML=metrics+gridText
$('output').textContent=solar()?time.toFixed(3)+' d':time.toFixed(1)+' tu'
info.hidden=!selected||solar();positionClose()
if(solar()&&selected&&chosen!==selected)viewDetails(selected)
if(solar()&&!selected&&chosen?.pos){chosen=null;$('#selection').hidden=true}
if(solar()&&selected)$('#selectionTitle').innerHTML=solarStats(selected)
if(selected){let p=selected,b=p.partner,d=b?H(b.x-p.x,b.y-p.y,b.Z-p.Z):0
$('#stats').innerHTML=solar()?solarStats(p):'<b>'+p.name+'</b>'+(matterNotes[p.type]?'<br>'+matterNotes[p.type]:'')+(!p.m?'<br>Free tracer · c · no interactions':'')+'<br>XYZ　'+[p.x,p.y,p.Z].map(format).join(' · ')+'<br>Mass '+p.m+' · Charge '+format(p.q*ratio('e⁻ charge magnitude'))+'<br>Speed '+format(H(p.u,p.v,p.w)/mass(p))+' lu/tu<br>|g| '+format(H(p.ax,p.ay,p.az))+' lu/tu²<br>'+ (b?(bound(b)||bound(p)?'Hydrogen · 1s density':'Pair distance '+format(d)+'<br>'+(d>220?'Separated':em.checked?'Within atomic range':'Electric binding off')):quark(p)?strong.checked?'Confinement enabled':'Confinement off':p.type=='Neutron'&&weak.checked?'Free decay clock '+p.age.toFixed(1)+' / 8':p.type=='Dark matter'?'Gravity only':'')}
hoverLabel();requestAnimationFrame(draw)}
info.innerHTML='<div id=stats></div><div class=row><button id=inspect>Explore ↗</button><button id=mini>Fold</button><button id=removeBody>Remove</button><button id=dismiss>Close</button></div>'
const closeBody=$('#dismiss')
document.body.append(closeBody)
closeBody.hidden=true
closeBody.textContent='×'
closeBody.setAttribute('aria-label','Remove selected body')
closeBody.title='Remove selected body (Del)'
function clearSelection(){selected=null;closeBody.hidden=info.hidden=true}
const panelClose=document.createElement('button')
panelClose.id='panelClose';panelClose.textContent='Close';panelClose.title='Close details (Esc)'
panelClose.onclick=clearSelection
info.querySelector('.row').append(panelClose)
const polish=document.createElement('style')
polish.textContent=`
body :is(aside,dialog,#selection,#info,.bar){background:linear-gradient(145deg,#1c2441f7,#12182cf7);border-color:#869df04a;box-shadow:0 12px 32px #04071540}
body :is(button,select){border-radius:13px;border-color:#94acf24a}
body summary,body header b{color:#e1ddff}
body button:focus-visible{outline:2px solid #88f6de}
body button:hover{border-color:#81dfea;color:#fff}
body button.primary,body #add{background:linear-gradient(115deg,#614ed0,#4565c9);color:white}
body #dismiss{position:fixed;z-index:4;left:0;top:0;justify-content:center;width:40px;height:40px;min-height:40px;padding:0;border-radius:50%;font:24px system-ui;color:#fff;background:#263558f5;border:1px solid #a3e7ff;box-shadow:0 3px 16px #0009;touch-action:manipulation}
body:not(.solar) #guide:after{content:none}
@media(max-width:880px),(pointer:coarse){
 body:not(.solar) #guide:after{content:'Drag body to move · Drag space to orbit · Pinch to zoom';font:11px Arial}
}
body #dismiss{background:#421e32f5;border-color:#ff899e;color:#ffe2e5}
body #dismiss:hover,body #dismiss:focus-visible{background:#a92e50}
body #removeBody{color:#ffb2c0}
dialog:has(#matterPicker){width:min(710px,95vw);padding:22px;max-height:90dvh;scrollbar-color:#505e88 #151c30}
dialog:has(#matterPicker) #close{position:sticky;top:0;z-index:3;width:36px;height:36px;justify-content:center}
#matterPicker h2{margin:0;font-size:23px;letter-spacing:-.5px}
#matterPicker p{margin:3px 32px 12px 0;font-size:14px;color:#cad5f0}
#matterSearch{height:42px;cursor:text;width:100%;padding:9px 14px;font:16px system-ui;background:#0b1124;color:white;border:1px solid #47577e;border-radius:12px}
#matterSearch:before{display:none}
#matterSearch::placeholder{color:#9cafcc}
#launchSettings{margin:6px 0;padding:5px;border:none;background:none}
#launchSettings summary{font-size:14px;color:#92d9ff}
#launchSettings .row{justify-content:space-between}
#matterPicker #choices{display:block;margin-bottom:16px}
#choices section:not([hidden]){display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
#choices h3{display:flex;align-items:center;gap:12px;grid-column:1/-1;margin:12px 0 2px;font-size:15px;color:#eceaff}
#choices h3:after{content:"";height:1px;flex:1;background:#95aae137}
#matterPicker #choices button:not([hidden]){display:flex;gap:10px;align-items:center;justify-content:flex-start;background:#0b112489;border:1px solid #91aaff30;min-height:53px;text-align:left;font:600 14px/1.25 system-ui;padding:9px 10px;margin:0;color:white}
#matterPicker [hidden]{display:none!important}
#matterPicker #choices button:is(:hover,:focus-visible){background:#253251;border-color:var(--tone)}
#matterPicker small{display:block;color:#adbedc;font:400 12px/1.35 system-ui;margin-top:3px}
.matterIcon{width:26px;height:26px;position:relative;flex:none;border-radius:50%;background:radial-gradient(circle at 32% 30%,#fff9,var(--tone) 25%,#080b1b 87%);box-shadow:0 0 12px color-mix(in srgb,var(--tone) 28%,transparent)}
.matterIcon[data-symbol]{display:grid;place-items:center;color:var(--tone);background:color-mix(in srgb,var(--tone) 12%,#10182c);font:600 16px system-ui;box-shadow:none}
.matterIcon[data-symbol]:before{content:attr(data-symbol)}
.matterIcon:is(.hole,.quasar){background:#050511;border:2px solid var(--tone);transform:scale(.8) rotate(-22deg)}
.matterIcon:is(.hole,.quasar):before{content:"";position:absolute;inset:7px -9px;border-radius:50%;border:2px solid var(--tone)}
.matterIcon.quasar:after{content:"";position:absolute;inset:-10px 10px;background:linear-gradient(transparent,#67daff 22%,transparent 25% 75%,#67daff 78%,transparent)}
@media(max-width:600px){
 dialog:has(#matterPicker){padding:14px}
 #choices section:not([hidden]){grid-template-columns:repeat(2,minmax(0,1fr))}
 #matterPicker #choices button:not([hidden]){padding:8px;gap:7px;font-size:13px}
 #matterPicker small{font-size:11px}
 #choices section:last-of-type{margin-bottom:10px}
}

body #dismiss[hidden],body.solar #dismiss,body.wideSky #dismiss{display:none!important}
@media(pointer:coarse){body #dismiss{width:46px;height:46px}}
`
document.head.append(polish)
function positionClose(){
 const p=selected
 closeBody.hidden=!p||info.hidden
 if(closeBody.hidden)return
 const box=info.getBoundingClientRect(),pad=26
 const radius=(p.sr||0)+36
 const left=W>880&&!document.body.classList.contains('fold')?318:pad
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
 let x,y
 for(const [a,b] of [[.707,-.707],[-.707,-.707],[.707,.707],[-.707,.707],[0,-1]]){
  x=clamp((p.sx??W/2)+a*radius,left,W-pad)
  y=clamp((p.sy??L/2)+b*radius,86,L-94)
  if(x<box.left-pad||y<box.top-pad||y>box.bottom+pad)break
  y=Math.max(86,box.top-pad)
 }
 closeBody.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px)'
}
function hitBody(e){
 const extra=e.pointerType==='touch'?16:7
 const distance=p=>H(p.sx-e.x,p.sy-e.y)
 const near=items.filter(p=>p.sr&&distance(p)<=p.sr+extra)
 const direct=near.filter(p=>distance(p)<=p.sr)
 return (direct.length?direct:near).sort((a,b)=>distance(a)-distance(b)||b.d-a.d)
}
// External repositioning at fixed camera depth, preserving all momenta.
let grab=null
function moveBody(e){
 const {p,start,x,y,k}=grab
 if(!grab.moved&&H(e.x-x,e.y-y)<(e.pointerType==='touch'?7:4))return
 grab.moved=true
 const delta=invert((e.x-x)*k,(e.y-y)*k,0)
 ;[p.x,p.y,p.Z]=start.map((v,i)=>v+delta[i])
}
function endGrab(cancel){
 if(!grab)return
 const {p,start,moved}=grab
 if(cancel)[p.x,p.y,p.Z]=start
 else{
  const hits=grab.hits,index=hits.indexOf(selected)
  selected=!moved&&index>=0?hits[(index+1)%hits.length]:p
  info.classList.remove('folded');$('#mini').textContent='Fold'
  if(moved){p.path=[];if(p.partner&&bound(p.partner))p.partner.path=[]}
 }
 grab=null;drag=null;c.style.cursor='';sync()
}

function deleteSelected(){
 const index=items.indexOf(selected)
 if(solar()||index<0||grab)return
 if(selected.partner){selected.partner.partner=null;selected.partner.cloud=false}
 items.splice(index,1)
 clearSelection()
}
const removeControl=$('#removeBody')
// Both controls remove exactly the body on which the press began.
for(const control of [removeControl,closeBody]){
 let press=null
 control.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  press={id:e.pointerId,x:e.clientX,y:e.clientY,body:selected}
  control.setPointerCapture(e.pointerId)
 }
 control.onpointercancel=()=>{press=null}
 control.onpointerup=e=>{
  const start=press
  press=null
  if(!start||start.id!==e.pointerId||start.body!==selected||
     H(start.x-e.clientX,start.y-e.clientY)>12)return
  deleteSelected()
 }
 // Keyboard and assistive technology can send clicks without pointer events.
 control.onclick=e=>{if(e.detail===0)deleteSelected()}
}
c.oncontextmenu=e=>{if(!solar())e.preventDefault()}
function cameraCenter(){
 return [(W+(W>880&&!document.body.classList.contains('fold')?290:0))/2,L/2]
}
function frameBody(){
 if(!selected||!selected.sr)return fit.click()
 motion=null
 const [cx,cy]=cameraCenter()
 dx+=cx-selected.sx;dy+=cy-selected.sy
}
window.addEventListener('keydown',e=>{
 if(solar()||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||dlg.open||$('#rift')?.open||
    e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return
 if(e.key==='Escape'){
  if(pointer!==null)c.onpointercancel()
  else if(pending)hint.click()
  else clearSelection()
 }else if(pointer!==null||pending||e.repeat)return
 else if(e.key==='Delete'&&selected)deleteSelected()
 else if(e.key==='Home')fit.click()
 else if(e.key.toLowerCase()==='f')frameBody()
 else return
 e.preventDefault()
})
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
fit.onclick=()=>{motion=null;dx=dy=0;yaw=.18;pitch=.56;z=550/Math.max(550,...items.map(p=>H(p.x,p.y,p.Z)))}
c.onwheel=e=>{
 if(pointer!==null||e.ctrlKey)return
 if(!solar()){
  e.preventDefault()
  const [cx,cy]=cameraCenter()
  const units=e.deltaMode===1?16:e.deltaMode===2?L:1
  const next=Math.max(.002,Math.min(20,z*Math.exp(-Math.max(-1,Math.min(1,e.deltaY*units*.002)))))
  // Anchor the cursor at the picked depth, or at the world origin plane.
  const d=hitBody(e)[0]?.d||0
  const factor=next/z*(1800-d*Math.min(z,1))/Math.max(60,1800-d*Math.min(next,1))
  dx+=(1-factor)*(e.x-cx-dx);dy+=(1-factor)*(e.y-cy-dy)
  z=next;return
 }
 if(isWide()){zoomAtlas(e.deltaY>0?.8:1.25,e.x,e.y);return}e.deltaY>0?minus.click():plus.click()}
$('#close').onclick=()=>dlg.close()
function openMatter(){
 dialog(`<section id="matterPicker">
  <h2>Add matter</h2>
  <p>Choose a body, then tap to place or drag to launch.</p>
  <input id="matterSearch" type="search" aria-label="Find matter" placeholder="Find a body or particle…" autocomplete="off">
  <details id="launchSettings"><summary>Launch settings</summary>
   <label class="row">Auto-orbit on click<input id="autoOrbitBox" type="checkbox" ${autoOrbit?'checked':''}></label>
   <div class="row"><label for="dep">Depth (lu)</label><input id="dep" type="number" min="-1200" max="1200" step="any" value="0"></div>
   <div class="row"><label for="vel">Depth speed</label><input id="vel" type="number" step="any" value="0"></div>
   <small>Auto-orbit applies to astronomical bodies with gravity on. For massless tracers, drag sets direction and the speed is c.</small>
  </details>
  <div id="choices"></div>
  <p id="noMatter" hidden>No match. Try a category or a shorter name.</p>
  <small>Sandbox masses and radii use illustrative scales. Particle interactions are simplified. Free gluons and gravitons are visual aids.</small>
 </section>`)
 const box=$('#choices'),search=$('#matterSearch')
 function choose(t){
  for(const field of [$('#dep'),$('#vel')]){
   if(!field.checkValidity()){$('#launchSettings').open=true;field.reportValidity();return}
  }
  depth=+$('#dep').value;launch=+$('#vel').value
  autoOrbit=$('#autoOrbitBox').checked
  pending=t;hint.hidden=false
  hint.textContent=t+' · '+(types[t]?.[0]===0?'Drag for direction · Speed c':'Tap to place or drag to launch')+' · Tap here to cancel'
  dlg.close();$('aside').classList.remove('open')
 }
 for(const [title,list] of matterGroups){
  const group=document.createElement('section'),heading=document.createElement('h3')
  group.setAttribute('aria-label',title)
  heading.textContent=title;group.append(heading);box.append(group)
  for(const t of list){
   const button=document.createElement('button'),color=types[t]?.[3]||'#97e5ff'
   button.type='button';button.dataset.type=t;button.setAttribute('aria-label',t)
   button.style.setProperty('--tone',color)
   const icon=document.createElement('span')
   icon.className='matterIcon';icon.setAttribute('aria-hidden','true')
   if(matterSymbols[t])icon.dataset.symbol=matterSymbols[t]
   if(compactKinds[t])icon.classList.add(compactKinds[t])
   const label=document.createElement('span')
   label.textContent=t
   const detail=matterNotes[t]
   if(detail){
    button.title=detail
    const note=document.createElement('small')
    note.textContent=t==='Quasar'?'Active galactic nucleus':t==='Graviton'?'Hypothetical · spin 2':detail.split(' · ').slice(0,2).join(' · ')
    label.append(note)
   }
   button.append(icon,label);button.onclick=()=>choose(t);group.append(button)
   button.dataset.match=[title,t,detail||'',matterSymbols[t]||'',t==='W+ boson'?'w plus':t==='W− boson'?'w minus':''].join(' ').toLowerCase().replaceAll('−','-')
  }
 }
 search.oninput=()=>{
  const words=search.value.toLowerCase().trim().replaceAll('−','-').split(/\s+/)
  for(const group of box.children){
   for(const btn of group.querySelectorAll('button'))btn.hidden=!words.every(w=>btn.dataset.match.includes(w))
   group.hidden=!group.querySelector('button:not([hidden])')
  }
  $('#noMatter').hidden=!!box.querySelector('section:not([hidden])')
 }
 search.onkeydown=e=>{if(e.key==='Enter'){const found=box.querySelectorAll('button:not([hidden])');if(found.length===1)found[0].click()}}
 dlg.scrollTop=0
}
add.onclick=()=>solar()?addSolar():openMatter()
hint.onclick=()=>{pending=null;hint.hidden=true}
help.onclick=()=>solar()?$("#methods").click():dialog('<b>Orbythron · Model guide</b><p>Drag a body to move it at fixed depth. Time holds during the move and velocity stays unchanged. Tap overlapping bodies to cycle through them, then drag your selection. On touchscreens, use two fingers to pan or pinch to zoom.</p><p><b>Camera shortcuts</b><br>Right-drag, Shift + middle-drag or drag empty space to orbit. Middle-drag or Shift + left-drag to pan. Scroll to zoom at the pointer. F centers the selection. Home fits the scene. The floating ×, Remove and Delete remove the selected body. Close keeps it in the scene. Esc cancels a move or closes details. Click a body to inspect it. The crosshair resets the camera. Length (lu), mass and time (tu) use illustrative scales. |g| measures local gravitational acceleration. Trails record simulated motion only. Initial circular speeds use the current G. A live gravity change preserves existing momentum. Gravity uses Plummer softening (2 lu for stellar pairs, 10 lu otherwise) and a smaller step during close encounters. In 1PN mode the test-body correction is omitted for star–star pairs, compactness above 0.1 or relative speed above 0.5 c.</p><p>Under Display, toggle the 3D grid. Grid colors follow X (red), Y (green), Z (blue). Spacing adapts to zoom. Each frame shows a spatial slice at the current time.</p><p>Curvature shows an exaggerated gravity well for up to 12 dominant masses. Its depth is normalized for visibility, including in classical models. This visual convention does not alter trajectories or solve the metric. The readout uses the isolated Schwarzschild exterior estimate 𝒦 = 48(GM/c²)²/r⁶ for the most massive source, treating simulation distance as areal radius. It omits other fields and stellar interiors. Units are inverse fourth powers of sandbox length. Special relativity alone has flat spacetime.</p><p>Choose Relativistic orbit for a close stellar pass. Reset between comparisons. Newtonian leapfrog and discrete Lagrangian kick–drift approximate the same classical laws. Special relativity changes the momentum–velocity relation. Einstein gravity uses a first post-Newtonian test-body correction near stars, valid only at low compactness and low v/c. No full spacetime evolution.</p><p>Quantum mode uses the analytic hydrogen ground state, sampling |ψ|² ∝ exp(−2r/a₀). Add Hydrogen or use Atomic laboratory. The cloud follows its proton. Other bodies stay classical. No many-body quantum dynamics.</p><p>ΛCDM uses a flat Friedmann background, starting today at a = 1. Matter 0.315, radiation 0.00009 and vacuum 0.68491. Expansion stretches positions and redshifts peculiar momentum. Arrows show expansion, purple for acceleration and cyan for deceleration. Dark energy changes the vacuum term. Local gravity is a separate scaled approximation. Tracers do not change background density. </p><p>Strong forces use springs and a short-range potential. Massless tracers move at c without interacting. The gluon is a visual marker only. Gravitons are hypothetical. Quasars represent active galactic nuclei with compressed mass scales. Disks and jets are illustrative. No horizon capture or radiation transport is modeled. Weak decay is a timed neutron conversion without an antineutrino. No collisions, chemistry or quantitative predictions. Extreme constants can exceed model validity.</p>')
let pointer=null,gesture
c.onauxclick=e=>{if(e.button===1)e.preventDefault()}
c.onpointerdown=e=>{
 if(pointer!==null||e.button>(solar()?1:2))return
 e.preventDefault();pointer=e.pointerId;c.setPointerCapture(pointer);motion=null
 const cameraOnly=!solar()&&(e.button===2||e.button===1&&e.shiftKey)
 let pan=!cameraOnly&&(e.button===1||!solar()&&e.shiftKey)
 if(!solar()){
  c.tabIndex=-1
  c.focus({preventScroll:true})
 }
 if(!cameraOnly&&!pan&&!solar()&&!isWide()&&!pending){
  const hits=hitBody(e)
  // Preserve explicit overlap selections without stealing a nearby body.
  const p=hits.includes(selected)&&H(selected.sx-e.x,selected.sy-e.y)<=selected.sr?selected:hits[0]
  if(p){c.style.cursor='grabbing';grab={p,hits,x:e.x,y:e.y,k:(1-p.d*Math.min(z,1)/1800)/K,start:[p.x,p.y,p.Z]};return}
 }
 if(flightMode())startRotation(e)
 else if(isWide())dragSky=[e.x,e.y,cam.a,cam.e,panX,panY,pan]
 else {drag=[e.x,e.y,dx,dy,yaw,pitch];drag.end=[e.x,e.y];drag.pan=pan}
 gesture={pan,cameraOnly,x:e.x,y:e.y,u:e.x,v:e.y,last:performance.now(),scope,camera:cam,
 base:flightMode()?flyDrag:isWide()?dragSky:[e.x,e.y,yaw,pitch],px:isWide()?panX:dx,py:isWide()?panY:dy}
}
c.onpointermove=e=>{
 if(pointer===null&&e.pointerType==='mouse'){
  c.style.cursor=solar()?'':pending?'crosshair':hitBody(e).length?'grab':'default'
 }
 if(pointer!==e.pointerId)return
 if(grab)return moveBody(e)
 let m=gesture,u=e.x-m.base[0],v=e.y-m.base[1]
 if(m.pan){
 if(isWide()){panX=m.px+u;panY=m.py+v}else{dx=m.px+u;dy=m.py+v}
 return}
 if(drag){drag.end=[e.x,e.y];if(pending&&!m.cameraOnly)return}
 if(!m.moved&&H(u,v)<(flightMode()?(e.pointerType==='touch'?10:6):4))return
 if(!motion)m.last=performance.now()-8
 m.moved=true;m.x=e.x;m.y=e.y;motion=m
}
c.onpointercancel=()=>{endGrab(true);pointer=drag=flyDrag=dragSky=motion=null}
window.addEventListener('blur',c.onpointercancel)
c.onpointerup=e=>{
 if(pointer!==e.pointerId)return
 pointer=null
 if(grab){moveBody(e);endGrab(false);return}
 if(gesture.cameraOnly||gesture.pan||gesture.moved){drag=flyDrag=dragSky=null;return}
 if(flightMode()){flyDrag=null;pickSky(gesture.base[0],gesture.base[1]);return}if(isWide())return wideClick(e);if(!drag)return
let [x,y]=drag;drag=null;if(H(e.x-x,e.y-y)<5){info.classList.remove('folded');$('#mini').textContent='Fold'}
if(pending){let k=(1-depth*Math.min(1,z)/1800)/K,[a,b,d]=invert((x-X)*k,(y-Y)*k,depth),[u,v,w]=invert((e.x-x)*k,(e.y-y)*k,launch),n=items.length
if(autoOrbit&&!launch&&H(e.x-x,e.y-y)<5){
 const velocity=circularLaunch(pending,a,b,d)
 if(velocity)[u,v,w]=velocity
}
if(!launchMatter(pending,a,b,d,u,v,w)){
 hint.textContent='Launch speed must be below c. Shorten the drag or click here to cancel.';return
}
selected=items[n];hint.click()}
else if(H(e.x-x,e.y-y)<5&&solar())pickSolar(x,y);else if(H(e.x-x,e.y-y)<5)selected=items.filter(p=>p.sr&&H(p.sx-x,p.sy-y)<p.sr+10).sort((a,b)=>b.d-a.d)[0]}
installLabels();buildAtlas();initFlight();initAtlas();skyInit();onresize=resize;resize();restart();requestAnimationFrame(draw)
