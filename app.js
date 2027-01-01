const $=s=>document.querySelector(s),c=$('canvas'),g=c.getContext('2d'),dlg=$('dialog'),PI=Math.PI,T=2*PI,H=Math.hypot
let items=[],run=true,time=0,z=1,dx=0,dy=0,selected,pending,drag,W,L,X,Y,K,stars
for(let [id,name,sym,color,on] of [['grav','Gravity','◎','#b09afa',1],['em','Electromagnetism','ϟ','#69ceff',1],['strong','Strong interaction','✣','#ffa067',1],['weak','Weak decay','∿','#6ce3bf',0],['axialRotation','Axial rotation','↻','#80ecc6',1],['trail','Motion trails','☄','#aab4d0',1],['names','Body labels','Aa','#aab4d0',1],['grid','3D spacetime grid','⊞','#d3d3d3',1],['bend','Curvature · visual','∿','#d8acff',1]]){
$(id=='weak'||['grav','em','strong'].includes(id)?'#forces':'#display').insertAdjacentHTML('beforeend','<div class=row><i style="color:'+color+'">'+sym+'</i>'+name+'<input aria-label="'+name+'" type=checkbox id='+id+(on?' checked':'')+'></div>')}
const types={Atom:[2,0,14,'#8fefff'],Star:[10000,0,51,'#ff9a30'],Planet:[1,0,15,'#419cff'],Moon:[.1,0,8,'#bab7b3'],Proton:[2,1,12,'#ff7466'],Neutron:[2*1.00866491606/protonU,0,12,'#b4acff'],Electron:[2*electronU/protonU,-1,6,'#65dfff'],Positron:[2*electronU/protonU,1,6,'#ff91ce'],'Up quark':[.5,2/3,9,'#7bf9c1'],'Down quark':[.5,-1/3,9,'#ffbd66']}
Object.assign(types,{'Dark matter':[280,0,19,'#9777ff'],Asteroid:[.015,0,6,'#c69a78']})
// Sandbox presets use scaled mass, elementary charge, display radius and color.
// They mix astronomical and particle scales for exploration, not SI predictions.
Object.assign(types,{
 'Brown dwarf':[500,0,25,'#c85338'],'Red giant':[16000,0,72,'#ff6736'],
 'White dwarf':[6000,0,14,'#dbeeff'],'Neutron star':[14000,0,31,'#86e7ff'],
 'Black hole':[50000,0,42,'#ffac60'],Quasar:[90000,0,54,'#ffe1ab'],
 Muon:[2*105.658376/938.272089,-1,7,'#4dcddd'],Tau:[2*1776.93/938.272089,-1,8,'#9cafff'],
 'Electron antineutrino':[0,0,4,'#84fff1'],
 'Electron neutrino':[.001,0,4,'#76edc8'],'Muon neutrino':[.001,0,4,'#76dfe1'],'Tau neutrino':[.001,0,4,'#b9c2ff'],
 'Charm quark':[1.2,2/3,10,'#a5f09a'],'Strange quark':[.8,-1/3,9,'#c3a3ff'],
 'Top quark':[5,2/3,12,'#8bf2dc'],'Bottom quark':[2,-1/3,10,'#fc8caf'],
 'Higgs boson':[4,0,12,'#ffe38a'],Photon:[0,0,6,'#fff39d'],Gluon:[0,0,6,'#afef76'],
 'W+ boson':[3,1,10,'#ffa49d'],'W− boson':[3,-1,10,'#8ccaff'],'Z boson':[3.3,0,10,'#bbadff'],
 Graviton:[0,0,6,'#d6adff'],Structure:[10000,0,70,'#a2b6ff']
})
// Column order follows the three fermion generations, gauge bosons and Higgs.
const particleRows=[
 ['Up quark','Charm quark','Top quark','Gluon','Higgs boson'],
 ['Down quark','Strange quark','Bottom quark','Photon'],
 ['Electron','Muon','Tau','Z boson'],
 ['Electron neutrino','Muon neutrino','Tau neutrino','W±']
]
// Sandbox mass, elementary charge, marker radius, color and rotation period.
// The map names below select representative surfaces from the existing atlas.
const planetPresets={
 'Rocky planet':[.7,0,13,'#cc815e',10,'Rock and metal','mars'],
 'Super-Earth':[5,0,22,'#77b497',12,'Higher mass than Earth'],
 'Ocean planet':[2,0,19,'#197cd9',7,'Water-rich world'],
 'Lava planet':[1.4,0,16,'#ff5524',14,'Molten surface'],
 'Gas giant':[280,0,39,'#ecbc91',4,'Hydrogen and helium','jupiter'],
 'Ice giant':[16,0,29,'#6aaafa',6,'Volatile-rich interior','neptune']
}
const starPresets={
 'Red dwarf':[1800,0,24,'#ff6745',57,'Cool main-sequence star'],
 'Orange dwarf':[7500,0,40,'#ffaf60',43,'K-type main sequence'],
 'Yellow dwarf':[10000,0,51,'#ffe9a9',36,'G-type main sequence'],
 'Blue giant':[120000,0,70,'#81adff',11,'Hot, luminous star'],
 'Red supergiant':[160000,0,98,'#ff6336',150,'Cool, extended atmosphere'],
 'Blue supergiant':[240000,0,84,'#a6caff',20,'Hot, massive star']
}
// Approximate relative rest masses on the sandbox nucleon scale (proton = 2).
// Hadrons are single bodies. The sandbox does not resolve their internal dynamics.
const mesons={
 'Positive pion':['π⁺',1,.298,'u d̄','pi+'],
 'Neutral pion':['π⁰',0,.288,'uū and dd̄ mixture','pi0'],
 'Negative pion':['π⁻',-1,.298,'d ū','pi-'],
 'Positive kaon':['K⁺',1,1.052,'u s̄','k+'],
 'Neutral kaon':['K⁰',0,1.061,'d s̄','k0'],
 'Negative kaon':['K⁻',-1,1.052,'s ū','k-'],
 'Neutral antikaon':['K̄⁰',0,1.061,'s d̄','anti-k0'],
 'Eta meson':['η',0,1.168,'Light quark mixture','eta'],
 'J/ψ meson':['J/ψ',0,6.601,'c c̄','j/psi charmonium']
}
const baryons={
 Proton:['p⁺',1,2,'uud'],Neutron:['n',0,2,'udd'],
 'Lambda baryon':['Λ⁰',0,2.378,'uds'],
 'Positive sigma':['Σ⁺',1,2.535,'uus'],
 'Neutral sigma':['Σ⁰',0,2.542,'uds'],
 'Negative sigma':['Σ⁻',-1,2.552,'dds'],
 'Neutral xi':['Ξ⁰',0,2.803,'uss'],
 'Negative xi':['Ξ⁻',-1,2.817,'dss'],
 'Omega minus':['Ω⁻',-1,3.565,'sss']
}
function registerPresets(){
 for(const [type,config] of Object.entries({...planetPresets,...starPresets})){
  types[type]=config.slice(0,4)
  matterNotes[type]=config[5]
  if(Object.hasOwn(starPresets,type))stellarPeriods[type]=config[4]
 }
 for(const [type,[symbol,charge,mass,content]] of Object.entries({...mesons,...baryons})){
  const meson=Object.hasOwn(mesons,type)
  const tone=charge>0?'#ff9a82':charge<0?'#78cfff':meson?'#7ce3ce':'#c6acf8'
  types[type]??=[mass,charge,meson?9:12,tone]
  matterSymbols[type]=symbol
  matterNotes[type]=(meson?'Meson':'Baryon')+' · '+content
 }
}
const matterGroups=[
 ['From catalog','M4 4h6a3 3 0 0 1 2 3v14a4 4 0 0 0-3-2H3V4z M20 4h-6a3 3 0 0 0-2 3v14a4 4 0 0 1 3-2h6V4z'],
 ['Planets','M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M4 12C-9 24 30 7 20 8',['Planet',...Object.keys(planetPresets),'Moon','Asteroid']],
 ['Stars','M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',['Star',...Object.keys(starPresets),'Red giant','Brown dwarf']],
 ['Condensed matter objects','M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M4 15C-4 11 18 7 21 10S6 18 4 15M4 10a9 9 0 0 1 14-5M20 14a9 9 0 0 1-14 5',['Black hole','Quasar','Neutron star','White dwarf']],
 ['Particles','M21 12a9 3.6 0 1 1-18 0 9 3.6 0 1 1 18 0 M12 3a3.6 9 0 1 1 0 18 3.6 9 0 1 1 0-18M12 11v2',particleRows.flat().flatMap(t=>t==='W±'?['W+ boson','W− boson']:t).concat(Object.keys(mesons),Object.keys(baryons),['Positron','Electron antineutrino','Graviton','Dark matter','Hydrogen'])],
 ['Elements','M3 5h5v5H3z M16 5h5v5h-5z M3 13h5v5H3z M9.5 13h5v5h-5z M16 13h5v5h-5z']
]
// Catalog objects keep their identifiers and artwork. Use sandbox units for dynamics.
function catalogPreset(record){
 const {name,compact,group,kind}=record
 let type={hole:'Black hole',pulsar:'Neutron star',magnetar:'Neutron star',quasar:'Quasar'}[compact]
 let section='Compact objects',color=engineColors[compact],size
 if(!type){
  section=group
  if(kind==='star'){
   type=name==='Betelgeuse'?'Red giant':'Star'
   if(name!=='Sun')section='Stars'
  }else if(group==='Solar System'){
   const row=elements.find(e=>e[0]===name)
   type='Planet';color=row[8];size=6+row[9]*1.5
  }else if(group==='Moons')type='Moon'
  else if(group==='Small worlds')type=['Ceres','Pluto','Haumea','Makemake','Eris'].includes(name)?'Planet':'Asteroid'
  else if(group==='Exoplanet'){type='Planet';section='Exoplanets'}
  else{type='Structure';section=group==='Solar regions'?group:'Deep sky'}
 }
 return {type,name,section,record,color:color||types[type][3],size}
}
function applyCatalog(p,choice){
 const {name,record,size,color}=choice
 p.name=name;p.color=color;p.r=size||p.r;p.description=record.description
 if(record.compact)p.compact=record.compact
 if(p.type==='Structure')p.field=fieldView(name,record.group)
}
// Reuse the atlas projection, caching the star field between camera changes.
function drawStructure(p,x,y,r){
 const size=Math.max(32,Math.min(560,Math.round(r*2.5)))
 const key=[size,yaw.toFixed(2),pitch.toFixed(2)].join('/')
 if(key!==p.fieldKey){
  const surface=p.fieldCanvas||=document.createElement('canvas')
  surface.width=surface.height=size
  p.field(surface.getContext('2d'),size,size,yaw,pitch,1)
  p.fieldKey=key
 }
 g.drawImage(p.fieldCanvas,x-r*1.25,y-r*1.25,2.5*r,2.5*r)
}
function particleChart(choose){
 const chart=document.createElement('div')
 chart.className='particleChart'
 chart.innerHTML=['I','II','III','Gauge','Scalar'].map(n=>'<span>'+n+'</span>').join('')
 particleRows.forEach((row,i)=>row.forEach((type,j)=>{
  const pair=type==='W±',family=j===4?'scalar':j===3?'gauge':i<2?'quarks':'leptons'
  const tile=document.createElement(pair?'div':'button')
  tile.className='particle '+family
  tile.style.gridArea=`${i+2} / ${j+1}`
  const charge=pair?'±1':({[2/3]:'+⅔',[-1/3]:'−⅓','-1':'−1',0:'0'})[types[type][1]]
  const spin=j===4?'0':j===3?'1':'½'
  const symbol=pair?'W<sup>±</sup>':i===3?'ν<sub>'+['e','μ','τ'][j]+'</sub>':matterSymbols[type]
  const name=pair?'W boson':type.includes('boson')?type:type.replace(' quark','').toLowerCase()
  tile.innerHTML=`<span class="quantum"><span>${charge}</span><span>${spin}</span></span><strong>${symbol}</strong><span class="particleName">${name}</span>`
  tile.title=(pair?'W boson':type)+' · Charge '+charge+' e · Spin '+spin
  if(pair){
   tile.setAttribute('role','group');tile.setAttribute('aria-label','W boson')
   const signs=document.createElement('div')
   signs.className='wPair'
   for(const t of ['W+ boson','W− boson']){
    const button=document.createElement('button')
    button.dataset.type=t;button.setAttribute('aria-label',t)
    button.textContent=matterSymbols[t];button.onclick=()=>choose({type:t})
    signs.append(button)
   }
   tile.append(signs)
  }else{
   tile.dataset.type=type;tile.setAttribute('aria-label',type);tile.setAttribute('aria-description','Charge '+charge+' e, spin '+spin)
   tile.onclick=()=>choose({type})
  }
  chart.append(tile)
 }))
 return chart
}
const matterNotes={
 'Dark matter':'Gravity only · particle identity unknown',
 'Electron antineutrino':'Massless approximation · free tracer',
 'Red giant':'Expanded, evolved star','Brown dwarf':'Substellar object','White dwarf':'Dense stellar remnant',
 'Neutron star':'Stellar remnant shown as a pulsar','Black hole':'Illustrative accretion disk',
 Quasar:'Active galactic nucleus powered by a supermassive black hole',
 'Higgs boson':'Scalar · spin 0',Photon:'Vector · spin 1 · light ray',Gluon:'Vector · spin 1 · illustrative tracer only',
 'W+ boson':'Vector · spin 1','W− boson':'Vector · spin 1','Z boson':'Vector · spin 1',
 Graviton:'Hypothetical · spin 2 · massless tracer'
}
const matterSymbols={'Electron antineutrino':'ν̅ₑ',Electron:'e⁻',Positron:'e⁺',Muon:'μ⁻',Tau:'τ⁻','Electron neutrino':'νₑ','Muon neutrino':'νμ','Tau neutrino':'ντ',
 'Up quark':'u','Down quark':'d','Charm quark':'c','Strange quark':'s','Top quark':'t','Bottom quark':'b',
 'Higgs boson':'H',Photon:'γ',Gluon:'g','W+ boson':'W⁺','W− boson':'W⁻','Z boson':'Z',Graviton:'G',Hydrogen:'H',Proton:'p⁺',Neutron:'n'}
const compactKinds={'Black hole':'hole',Quasar:'quasar','Neutron star':'pulsar'}
const stellarPeriods={Star:36,'Red giant':90,'Brown dwarf':5,'White dwarf':3,'Neutron star':1.4,'Black hole':12,Quasar:18}
registerPresets()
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
let matter=om/a**3,radiation=orr/a**4,source=ratio('G')*ratio('π')*C['κ / κ₀']*ratio('H₀')**2
let de=vacuum.checked?ol*ratio('H₀')**2*ratio('Λ')*ratio('c')**2:0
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
 return stellarPeriods[p.type]||planetPresets[p.type]?.[4]||({Planet:9,Moon:18,Asteroid:5}[p.type]||0)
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
 if(!grav.checked||G()<=0||cosmo()||(!stellar(type)&&!planetPresets[type]&&!['Planet','Moon','Asteroid','Structure'].includes(type)))return
 let best=0,result
 for(const host of items){
  if(!spinPeriod(host)&&!host.field)continue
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
if(planetPresets[type]?.[6])p.layerMap=planetPresets[type][6]
if(matterNotes[type])p.description=matterNotes[type]+'. Sandbox model with illustrative scales.'
if(mesons[type]||baryons[type])p.description+=' Valence content is shown for reference. Internal structure is unresolved.'
items.push(p);return p}
// Normalize the charge coupling with the electron mass in sandbox units.
const electricK=()=>14000*types.Electron[0]/.05*q2()
function insert(type,x,y,u,v){
if(type=='Hydrogen'){
 const mp=types.Proton[0],me=types.Electron[0],r=85
 const k=(em.checked?electricK()*(1/mp+1/me):0)+(grav.checked?G()*(mp+me):0)
 const speed=Math.sqrt(k*r*r/(r*r+100)**1.5)
 const a=make('Proton',x,y,u,v-speed*me/(mp+me)),b=make('Electron',x+r,y,u,v+speed*mp/(mp+me))
 a.partner=b;b.partner=a
}
else make(type,x,y,u,v)}
function launchMatter(type,x,y,z,u,v,w,atom){
 const start=items.length
 if(atom)makeAtom(atom,x,y,u,v)
 else insert(type,x,y,u,v)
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
$('#methods').onclick=()=>dialog('<b>Solar System · methods</b><p>Initial epoch JD 2451545.0 TDB. JPL Table 1 mean elements converted to approximate Keplerian states, then shifted to the nine-body barycenter in J2000 ecliptic orientation. The Earth marker includes the Moon. Other satellite systems are represented by their planetary centers of mass.</p><p>Default Newtonian pair gravity with DE440 GM values, velocity Verlet, four 2,700 s substeps per 3 hours. Point masses. Lagrangian uses the same symmetric update, special relativity limits drift speed, and Einstein gravity adds a solar test-particle 1PN correction. No full GR or resolved moons. |ΔE/E₀| is relative energy drift, not position accuracy. The calculation is illustrative and unsuitable for navigation. Overrides to G and c scale the corresponding terms. Only gravity acts on neutral astronomical point masses. Nuclear, quantum and expansion models are outside this solver. Changes reset the energy reference.</p><p>Trails include faint initial reference ellipses. CSV vectors use the simulated barycenter. 1 au = 149,597,870.7 km.</p><a target="_blank" href="https://ssd.jpl.nasa.gov/planets/approx_pos.html">JPL elements ↗</a> · <a target="_blank" href="https://ssd.jpl.nasa.gov/astro_par.html">JPL parameters ↗</a>')
let currentDynamics=M()
function transformMomenta(enterSR){
 const c0=solar()?299792.458*ratio('c'):light()
 const changed=[]
 for(const p of items){
  if(!solar()&&!p.m)continue
  const vector=solar()?p.vel:[p.u,p.v,p.w]
  const b=H(...vector)/((solar()?1:p.m)*c0)
  if(enterSR&&b>=1)return false
  const factor=enterSR?1/Math.sqrt(1-b*b):1/H(1,b)
  changed.push([p,vector.map(x=>x*factor)])
 }
 for(const [p,v] of changed){
  if(solar())p.vel=v
  else [p.u,p.v,p.w]=v
 }
 return true
}
function restart(){currentDynamics=M();if(grab)c.onpointercancel();motion=null;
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
if(M()===2&&scenario()!==0&&!transformMomenta(true)){
 mode.selectedIndex=currentDynamics=0
 hint.hidden=false;hint.textContent='Initial speed exceeds c. Scenario opened in Newtonian mode.'
}
sync()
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
let a=items[i],b=items[j];if(!a.m||!b.m||bound(a)||bound(b)||(a.tracer&&b.tracer&&cosmo()))continue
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
let f=F-(em.checked&&!bound(a.partner||{})&&!bound(b.partner||{})?electricK()*a.q*b.q/(s*r):0)
if(strong.checked){if(quark(a)&&quark(b))f+=.034*(1-60/r)
if(nuclear(a)&&nuclear(b))f+=4*C.e**(-d/42)*(1-34/r)}
a.du+=x*f;a.dv+=y*f;a.dw+=l*f;b.du-=x*f;b.dv-=y*f;b.dw-=l*f}
if(dt)for(let p of items){p.u+=dt*p.du;p.v+=dt*p.dv;p.w+=dt*p.dw}}
function safeStep(maximum){
if((!grav.checked||!G())&&!em.checked&&!strong.checked)return maximum
let h=maximum
for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
let a=items[i],b=items[j];if(!a.m||!b.m||bound(a)||bound(b)||(a.tracer&&b.tracer&&cosmo()))continue
let r=Math.sqrt((a.x-b.x)**2+(a.y-b.y)**2+(a.Z-b.Z)**2+((stellar(a.type)||stellar(b.type))?4:100))
let m=mass(a),n=mass(b),v=H(a.u/m-b.u/n,a.v/m-b.v/n,a.w/m-b.w/n)
let strength=grav.checked?G()*(gravityMass(a)+gravityMass(b)):0
if(em.checked&&a.q&&b.q&&!bound(a.partner||{})&&!bound(b.partner||{}))
 strength+=electricK()*Math.abs(a.q*b.q)*(1/a.m+1/b.m)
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

function backgroundStep(dt){
 if(!cosmo()||!expand.checked||A>=1e5)return 1
 const h=.026*dt,k1=rates(A).h,k2=rates(A*Math.exp(h*k1/2)).h
 const k3=rates(A*Math.exp(h*k2/2)).h,k4=rates(A*Math.exp(h*k3)).h
 const old=A
 A=Math.min(1e5,A*Math.exp(h*(k1+2*k2+2*k3+k4)/6))
 elapsed+=h*hTime
 if(A>=1e5)expand.checked=false
 return A/old
}
function decayNeutron(parent){
 // Rest-frame energies in sandbox mass units, momenta in units of mass times c.
 // Allowed unpolarized spectrum p E (Emax-E)^2. Recoil fixes the neutrino energy.
 const mn=parent.m,me=types.Electron[0],mp=types.Proton[0],c0=light()
 const end=(mn*mn-mp*mp+me*me)/(2*mn)
 let E,k
 do{
  E=me+Math.random()*(end-me)
  k=Math.sqrt(E*E-me*me)
 }while(Math.random()*end**2*(end-me)**2>k*E*(end-E)**2)
 function direction(){
  const z=2*Math.random()-1,r=Math.sqrt(1-z*z),a=T*Math.random()
  return [r*cos(a),r*sin(a),z]
 }
 const pe=direction().map(x=>x*k),dir=direction()
 const En=mn*(end-E)/(mn-E+dir.reduce((s,x,i)=>s+x*pe[i],0))
 const pn=dir.map(x=>x*En),pp=pe.map((x,i)=>-x-pn[i])
 const keys=['u','v','w'],boost=keys.map(key=>parent[key]/(mn*c0))
 const gamma=H(1,...boost)
 const electron=make('Electron',parent.x,parent.y),nu=make('Electron antineutrino',parent.x,parent.y)
 parent.type=parent.name='Proton';parent.m=mp;parent.q=1;parent.color=types.Proton[3]
 parent.description=matterNotes.Proton;parent.decay=true
 for(const [p,P,energy] of [[parent,pp,mn-E-En],[electron,pe,E],[nu,pn,En]]){
  p.Z=parent.Z
  const dot=P.reduce((s,x,i)=>s+x*boost[i],0)
  keys.forEach((key,i)=>{
   p[key]=M()===2?c0*(P[i]+boost[i]*(energy+dot/(1+gamma))):
     p.m?p.m*c0*(boost[i]+P[i]/energy):P[i]
  })
 }
}
function tick(dt){
 time+=dt;sync()
 kick(dt/2);if(M()===4)sync()
 const scale=backgroundStep(dt),stretch=Math.sqrt(scale)
 for(let p of items.slice()){
  if(bound(p))continue
  const m=mass(p),proper=dt*nuclearRate*p.m/m
  if(p.atom)p.properSeconds+=proper
  const drift=dt*(p.m?1:stretch)/m
  p.x=p.x*scale+drift*p.u;p.y=p.y*scale+drift*p.v;p.Z=p.Z*scale+drift*p.w
  p.u/=scale;p.v/=scale;p.w/=scale
  if(weak.checked&&p.type==='Neutron'){
   p.decayAt??=-neutronLifetime*Math.log1p(-Math.random())
   if((p.age+=proper)>=p.decayAt)decayNeutron(p)
  }
 }
 // For velocity-dependent accelerations, correct the predicted endpoint kick.
 if(M()===3){
  const half=items.map(p=>[p.u,p.v,p.w])
  kick(dt/2);kick(0)
  items.forEach((p,i)=>{
   p.u=half[i][0]+p.du*dt/2;p.v=half[i][1]+p.dv*dt/2;p.w=half[i][2]+p.dw*dt/2
  })
 }else kick(dt/2)
 sync()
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
let r=bohr()*(1+electronU/protonU);g.fillStyle='#75dfff80'
for(let [i,j,k] of points){let [x,y,d]=project(p.x+i*r,p.y+j*r,p.Z+k*r);if(d*Math.min(z,1)<1760)g.fillRect(x,y,1.5,1.5)}}
function body(p){
let [x,y,d,f]=project(p.x,p.y,p.Z);if(d*Math.min(z,1)>1740||bound(p))return;let r=Math.max(3,p.r*Math.sqrt(K)*f);if(solar())r=Math.max(2,p.r*(compressed?1.12:1)*(p.type==="Star"?z:Math.pow(z,.63)));p.sx=x;p.sy=y;p.sr=r;if(solar())solarHits.push({p,x,y,r:p.name==="Saturn"?r*1.94:r})
if(p.atom)drawAtom(p,x,y,r)
else if(p.field)drawStructure(p,x,y,r)
else if(p.compact)drawEngine(g,p,x,y,r,yaw+spinPhase(p),pitch)
else if(stellar(p.type)){glow(x,y,r*3.9,p.color+'71');glow(x,y,r*2,p.color+'ae')}
else glow(x,y,r*1.8,p.color+'44')
if(p.decay){p.img=null;p.decay=false}
if(!p.atom&&!p.compact&&!p.field)globe(g,p,x,y,r,yaw,pitch,!!motion,spinPhase(p),solar()?(rotationData[p.name]?.[1]||0)*PI/180:0)
if(selected==p){g.beginPath();g.arc(x,y,r+6,0,T);g.strokeStyle='#ccc4ff';g.lineWidth=1;g.stroke()}
if((labelMode==='on')&&(!solar()||compressed||z>=5||p===selected||p===items[0]||items.indexOf(p)>=5)&&(!p.tracer||p==selected)){g.fillStyle='#d0d6ec';g.font='12px Arial';g.textAlign='center';g.fillText(p.name,x,y+r+20);if(solar())solarHits.push({p,x,y:y+r+16,w:g.measureText(p.name).width/2+4})}}
let last=0,sample=0
const bend=$('#bend')
let previousModel=-1
const gridColor='#d3d3d3'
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
g.strokeStyle=gridColor;g.lineWidth=.9;g.beginPath();g.moveTo(...start)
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
if(M()==4)metrics+=em.checked&&items.some(p=>bound(p)||p.atom?.e===1)?'<br>1s · a₀ = '+format(bohr())+' lu':em.checked?'<br>Add Hydrogen for a 1s cloud':'<br>Electric binding off'
if(cosmo())metrics='a = '+format(A)+' · +'+format(elapsed)+' Gyr<br>H = '+format(expand.checked?defaults['H₀']*R.h:0)+' km/s/Mpc<br>'+(expand.checked?(R.h===0?'Static':R.acc>0?'Accelerating ↗':'Decelerating ↘'):'Expansion frozen')+' · ΩΛ '+format(R.de/(R.h**2||1))
if(solar()){target.selectedIndex=items.indexOf(selected)+1
metrics='JD '+(2451545+time).toFixed(3)+' TDB<br>'+(compressed?'Compressed distances':'Linear distances')+' · 45 min substeps<br>'+(M()<2&&grav.checked&&G()&&baseline?'|ΔE/E₀| '+Math.abs(energy()/baseline-1).toExponential(3):'Non-reference dynamics')+(edited?' · edited':'')}
if(p&&spinPeriod(p))metrics+=!spinControl.checked?'<br>Axial rotation · off':(p.compact&&p.compact!=='pulsar'?'<br>Disk animation · ':'<br>Spin · ')+format(Math.abs(spinPeriod(p))*(solar()?24:1))+(solar()?' h':' tu')+(spinPeriod(p)<0?' · retrograde':'')
summary.innerHTML=metrics+gridText
$('output').textContent=solar()?time.toFixed(3)+' d':time.toFixed(1)+' tu'
info.hidden=!selected||solar();positionClose()
if(solar()&&selected&&chosen!==selected)viewDetails(selected)
if(solar()&&!selected&&chosen?.pos){chosen=null;$('#selection').hidden=true}
if(solar()&&selected)$('#selectionTitle').innerHTML=solarStats(selected)
if(selected){let p=selected,b=p.partner,d=b?H(b.x-p.x,b.y-p.y,b.Z-p.Z):0
$('#stats').innerHTML=solar()?solarStats(p):'<b>'+p.name+'</b>'+(p.atom?'<span class="atomReadout">'+atomStats(p)+'</span>':'')+(matterNotes[p.type]?'<br>'+matterNotes[p.type]:'')+(!p.m?'<br>Free tracer · c · no interactions':'')+'<br>XYZ　'+[p.x,p.y,p.Z].map(format).join(' · ')+'<br>Model mass '+format(p.m)+' · Charge '+format(p.q*ratio('e⁻ charge magnitude'))+'<br>Speed '+format(H(p.u,p.v,p.w)/mass(p))+' lu/tu<br>|g| '+format(H(p.ax,p.ay,p.az))+' lu/tu²<br>'+ (b?(bound(b)||bound(p)?'Hydrogen · 1s density':'Pair distance '+format(d)+'<br>'+(d>220?'Separated':em.checked?'Within atomic range':'Electric binding off')):quark(p)?strong.checked?'Confinement enabled':'Confinement off':p.type=='Neutron'&&weak.checked?'Proper time '+format(p.age)+' s · mean lifetime 878.4 s':p.type=='Dark matter'?'Gravity only':'')}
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
body dialog:has(#matterPicker){width:min(924px,96vw);padding:24px;max-height:94dvh;scrollbar-color:#505e88 #151c30;background:linear-gradient(130deg,#182039,#0e1426 84%);border-radius:20px}
dialog:has(#matterPicker) #close{min-height:36px;width:36px;padding:0;font:23px system-ui;color:#c1cce3;border-radius:50%;background:#ffffff08}
#matterPicker{font:14px/1.4 system-ui;color:#eff4ff}
#matterPicker [hidden]{display:none!important}
#matterPicker h2{margin:0;font-size:25px;letter-spacing:-.7px}
#matterPicker p{margin:2px 38px 16px 0;color:#bbc9e6}
#matterPicker svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
.matterFind{position:relative;clear:both}
.matterFind svg{position:absolute;top:12px;left:14px;color:#a9bad9}
#matterSearch{height:44px;cursor:text;width:100%;padding:8px 12px 8px 44px;font:16px system-ui;background:#070c1c96;color:white;border:1px solid #394662;border-radius:12px;appearance:auto;color-scheme:dark}
#matterSearch:before{display:none}
#matterSearch::placeholder{color:#96a7c7}
#matterSearch:focus-visible{outline:2px solid #a59dff}
.pickerContent{margin:18px 0 12px;display:grid;grid-template-columns:225px minmax(0,1fr);gap:22px}
#matterMenu{display:flex;flex-direction:column;gap:5px;border-right:1px solid #36405a;padding-right:14px}
#matterMenu button,#allMatter{justify-content:flex-start;text-align:left;min-height:49px;padding:10px;gap:10px;color:#c1cce3;font:550 14px/1.35 system-ui;background:none;border:1px solid transparent;border-radius:10px}
#matterMenu button:after{content:'';width:6px;height:6px;border:solid currentColor;border-width:1.5px 1.5px 0 0;transform:rotate(45deg);flex:none;margin-left:auto;opacity:.65}
#matterMenu svg{color:#abb7ec}
#matterMenu button[aria-selected=true]{background:linear-gradient(115deg,#55449799,#31477e88);border-color:#978cff77;color:#fff}
#matterMenu button[aria-selected=true] svg{color:#d5ceff}
#matterMenu button:hover{background-color:#a9bcff18}
#allMatter{display:none;color:#b6baff}
#matterPanel{min-width:0}
.matterHead{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;min-height:38px;gap:8px}
.matterHead h3{font:620 19px/1.25 system-ui;letter-spacing:-.4px}
#catalogFilter{font:14px system-ui;width:auto;max-width:52%;min-width:0;min-height:36px;padding:6px 10px;border-radius:9px;color:#dce5ff;background:#1a253f}
#matterList{max-height:clamp(300px,53dvh,456px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#52608d transparent;padding:3px}
#matterList button:focus-visible{outline-offset:-2px}
.matterCards h4{grid-column:1/-1;margin:4px 0 0;color:#c6cff7;font:600 14px system-ui}
.matterCards h4:not(:first-child){margin-top:12px}
.matterCards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
#matterPicker small{display:block;color:#abbad8;font:400 12px/1.4 system-ui}
#matterPicker .matterCard{display:flex;gap:14px;align-items:center;justify-content:flex-start;background:#1b274367;border:1px solid #91aaff33;min-height:70px;text-align:left;font:600 14px/1.25 system-ui;padding:12px 15px;color:white;overflow-wrap:anywhere}
#matterPicker .matterCard:hover,#matterPicker .matterCard:focus-visible{background:#23304d;border-color:var(--tone)}
.matterCard small{margin-top:3px}
.matterIcon{width:26px;height:26px;position:relative;flex:none;border-radius:50%;background:radial-gradient(circle at 32% 30%,#fff9,var(--tone) 25%,#080b1b 87%);box-shadow:0 0 12px color-mix(in srgb,var(--tone) 28%,transparent)}
.matterIcon[data-symbol]{display:grid;place-items:center;color:var(--tone);background:color-mix(in srgb,var(--tone) 12%,#10182c);font:600 16px system-ui;box-shadow:none}
.matterIcon[data-symbol]:before{content:attr(data-symbol)}
.matterIcon:is(.hole,.quasar){background:#050511;border:2px solid var(--tone);transform:scale(.8) rotate(-22deg)}
.matterIcon:is(.hole,.quasar):before{content:"";position:absolute;inset:7px -9px;border-radius:50%;border:2px solid var(--tone)}
.matterIcon.quasar:after{content:"";position:absolute;inset:-10px 10px;background:linear-gradient(transparent,#67daff 22%,transparent 25% 75%,#67daff 78%,transparent)}

.matterIcon{width:30px;height:30px}
.matterIcon img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover}
.matterIcon:has(img):before{content:'';position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 28% 26%,#fff2,transparent 22%,#0003 51%,#010515dd 82%)}
.matterIcon.starIcon{box-shadow:0 0 15px color-mix(in srgb,var(--tone) 50%,transparent);background:radial-gradient(circle at 45% 43%,#fff9,var(--tone) 68%,#fff9)}
.matterIcon.rings:after{content:'';position:absolute;inset:10px -7px;border-radius:50%;border:2px solid #efdcaa;transform:rotate(-20deg)}
.matterIcon.fieldIcon{height:18px;transform:rotate(-25deg);background:radial-gradient(ellipse,#fff 2%,#ffceaf 7%,#a7baff99 25%,#859cff44 50%,transparent 70%)}
#launchSettings{padding:12px 0 8px;margin:0;border:0;border-top:1px solid #343f58}
#launchSettings summary{font:550 14px system-ui;color:#bdc5ff}
#launchSettings .row{justify-content:space-between}
.quarks{--tone:#c49aff}
.leptons{--tone:#68e4ba}
.gauge{--tone:#ff948f}
.scalar{--tone:#ffd272}
.particleKey{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:14px;color:#cbd6ee;font-size:13px}
.particleKey span{display:flex;align-items:center;gap:6px}
.particleKey span:before{content:'';width:8px;height:8px;border-radius:50%;background:var(--tone)}
.particleChart{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px;text-align:center}
.particleChart>span{font:550 12px system-ui;letter-spacing:1px;color:#a6b7db}
#matterPicker .particle{min-width:0;display:flex;flex-direction:column;gap:1px;align-items:center;justify-content:space-between;font:500 13px/1.15 system-ui;color:var(--tone);padding:6px 8px 8px;border:1px solid color-mix(in srgb,var(--tone) 52%,transparent);background:linear-gradient(140deg,color-mix(in srgb,var(--tone) 18%,#0e1529),color-mix(in srgb,var(--tone) 5%,#0e1529));border-radius:10px;min-height:82px}
#matterPicker button.particle:hover,#matterPicker .particle:focus-visible{border-color:var(--tone);background:color-mix(in srgb,var(--tone) 24%,#0e1529)}
.quantum{display:flex;justify-content:space-between;width:100%;font:500 12px system-ui}
.particle strong{font:600 31px/1.1 system-ui;letter-spacing:-1px}
.particle sub,.particle sup{font-size:.55em;line-height:0}
.particleName{color:#eef2ff}
#matterPicker div.particle{padding:5px 3px 3px}
div.particle .quantum{padding:0 4px}
div.particle strong{font-size:21px}
div.particle .particleName{display:none}
.wPair{display:flex;gap:3px;width:100%}
#matterPicker .wPair button{background:#ff968d17;color:#ffd3cf;border-color:#ff948f66;flex:1;min-width:0;min-height:32px;padding:2px 0;border-radius:6px;font:600 15px system-ui}
#matterPicker .wPair button:hover{background:#a74e5a}
#matterPicker .chartNote{margin-top:12px}
#matterPicker .catalogNote{margin-bottom:10px}
#matterPanel #matterList:has(.particleChart){max-height:none}
#matterPicker .particleName{line-height:1.15;text-wrap:balance}
#matterPicker .particle strong{padding-bottom:3px}
#matterPicker .particle sub{bottom:-.15em;position:relative;vertical-align:baseline}
@media(max-width:850px){.pickerContent{grid-template-columns:195px minmax(0,1fr);gap:14px}}
@media(max-width:740px){
 body dialog:has(#matterPicker){padding:15px;width:min(560px,97vw)}
 .pickerContent{display:block;margin:12px 0}
 #matterPicker.showPanel #matterMenu,#matterPicker:not(.showPanel) #matterPanel{display:none}
 #matterMenu{padding:0;border:0;gap:4px}
 #matterMenu button{min-height:48px;border-color:#879bd52b;background:#809ae408}
 #allMatter{display:flex;padding:3px 0;min-height:36px}
 #matterPicker h2{font-size:21px}
 #matterPicker p{font-size:13px;margin-bottom:12px}
 .matterHead h3{font-size:17px}
 .matterHead{margin:4px 0 8px}
 #matterList{max-height:min(54dvh,455px);padding:1px}
 #matterPicker small{font-size:11px}
 #matterPicker .matterCard{padding:10px;gap:10px;font-size:13px;min-height:60px}
 .particleChart{gap:4px}
 .particleKey{gap:9px;font-size:11px;margin-bottom:9px}
 .particleKey span{gap:3px}
 .particleChart>span{font-size:11px;letter-spacing:0}
 #matterPicker .particle{padding:4px 2px 6px;font-size:11px;min-height:76px;border-radius:7px}
 .quantum{font-size:10px;padding:0 2px}
 .particle strong{font-size:24px}
 #matterPicker div.particle{padding:3px 1px 1px}
 #matterPicker .wPair button{font-size:12px;min-height:38px}
 .particleName{overflow-wrap:normal}
}
@media(max-width:510px){
 .matterCards{grid-template-columns:1fr}
 #matterPicker .particle{font-size:clamp(9px,2.8vw,12px)}
 #matterPicker .particleName{max-width:100%}
 .matterIcon{width:27px;height:27px}
 #matterSearch{padding-right:3px;padding-left:36px}
 .matterFind svg{left:10px}
}
@media(max-height:650px){#matterList{max-height:none}.pickerContent{align-items:start}#matterMenu{position:sticky;top:0}.matterCards{max-height:55dvh;overflow:auto}}

@media(max-height:800px) and (min-width:741px){
 body dialog:has(#matterPicker){padding:16px 22px}
 .pickerContent{margin:12px 0 8px}
 .particleKey{margin-bottom:6px}
 #matterPicker .particle{min-height:66px;padding:3px 6px 5px}
 #matterPicker .particle strong{font-size:25px}
 #matterPicker div.particle strong{font-size:18px}
 .matterHead{margin-bottom:5px}
 #matterPicker p{margin-bottom:9px}
}
@media(max-width:740px) and (max-height:750px){
 #matterPicker.showPanel>p{display:none}
 .matterFind{padding-top:6px}
 .matterFind svg{top:18px}
 .pickerContent{margin:6px 0}
 .matterHead{margin:0}
 .particleKey{margin-bottom:6px}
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
 if((M()===2)!==(currentDynamics===2)){
  if(!solar()&&currentDynamics===4)sync()
  if(!transformMomenta(M()===2)){
   mode.selectedIndex=currentDynamics
   if(!solar())sync()
   hint.hidden=false;hint.textContent='Cannot enter relativity with a speed at or above c. Reduce speed or reset the scenario.'
   return
  }
 }
 currentDynamics=M()
if(solar()){updateSolar();return}
sync()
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
  <h2>Add Matter</h2>
  <p>Choose an object, then tap to place or drag to launch.</p>
  <div class="matterFind"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
   <input id="matterSearch" type="search" aria-label="Find matter" placeholder="Search all matter…" autocomplete="off">
  </div>
  <div class="pickerContent">
   <div id="matterMenu" role="tablist" aria-orientation="vertical" aria-label="Matter categories"></div>
   <section id="matterPanel" role="tabpanel" aria-labelledby="matterHeading">
    <button id="allMatter">‹ Categories</button>
    <div class="matterHead"><h3 id="matterHeading"></h3><button class="jumpAtom" id="jumpAtom" hidden>Custom atom ↓</button><select id="catalogFilter" aria-label="Catalog group"><option value="">All groups</option></select></div>
    <div id="matterList"></div>
   </section>
  </div>
  <details id="launchSettings"><summary>Launch settings</summary>
   <label class="row">Auto-orbit on click<input id="autoOrbitBox" type="checkbox" ${autoOrbit?'checked':''}></label>
   <div class="row"><label for="dep">Depth (lu)</label><input id="dep" type="number" min="-1200" max="1200" step="any" value="0"></div>
   <div class="row"><label for="vel">Depth speed</label><input id="vel" type="number" step="any" value="0"></div>
   <small>Auto-orbit applies to astronomical bodies with gravity on. For massless tracers, drag sets direction and the speed is c.</small>
  </details>
  <small>Sandbox masses and sizes are illustrative. Particle interactions are simplified.</small>
 </section>`)
 const picker=$('#matterPicker'),menu=$('#matterMenu'),box=$('#matterList'),search=$('#matterSearch')
 const filter=$('#catalogFilter'),panel=$('#matterPanel'),back=$('#allMatter')
 const phone=matchMedia('(max-width:740px)')
 const catalogItems=records.filter(r=>!r.burst).map(catalogPreset)
 const presets=matterGroups.flatMap(([title,,list])=>(list||[]).map(type=>({type,section:title})))
 for(const section of new Set(catalogItems.map(t=>t.section)))filter.add(new Option(section,section))
 const model='Particles'
 let active=0
 function choose(choice){
  for(const field of [$('#dep'),$('#vel')]){
   if(!field.checkValidity()){$('#launchSettings').open=true;field.reportValidity();return}
  }
  depth=+$('#dep').value;launch=+$('#vel').value
  autoOrbit=$('#autoOrbitBox').checked
  pending=choice;hint.hidden=false
  hint.textContent=(choice.name||choice.type)+' · '+(types[choice.type]?.[0]===0?'Drag for direction · Speed c':'Tap to place or drag to launch')+' · Tap here to cancel'
  dlg.close();$('aside').classList.remove('open')
 }
 function card(choice){
  const {type,name,record,color}=choice
  const button=document.createElement('button')
  button.className='matterCard';button.dataset.type=type
  button.setAttribute('aria-label',name||type)
  button.style.setProperty('--tone',color||types[type]?.[3]||'#97e5ff')
  const icon=document.createElement('span')
  icon.className='matterIcon';icon.setAttribute('aria-hidden','true')
  if(matterSymbols[type])icon.dataset.symbol=matterSymbols[type]
  if(starPresets[type])icon.classList.add('starIcon')
  if(compactKinds[type])icon.classList.add(compactKinds[type])
  if(type==='Structure')icon.classList.add('fieldIcon')
  const key=choice.atom?null:name?surfaceKey(choice):planetPresets[type]?.[6]
  if(key){
   const path='maps/'+key+(stellarMaps.has(key)?'.png':'.jpg')
   const image=new Image()
   image.loading='lazy';image.alt='';image.src=typeof offlineMaps==='undefined'?path:offlineMaps[path]
   icon.append(image)
  }
  if(name==='Saturn')icon.classList.add('rings')
  const label=document.createElement('span')
  label.textContent=name||type
  const note=document.createElement('small')
  const detail=record?.group||(type==='Hydrogen'?'Separate proton and electron':matterNotes[type])||({Planet:'Rocky world',Moon:'Natural satellite',Asteroid:'Small rocky body',Star:'Main sequence',Hydrogen:'Proton and electron',Positron:'Electron antiparticle',Proton:'Positive charge',Neutron:'Neutral nucleon','Dark matter':'Gravity only'})[type]||choice.section
  note.textContent=name==='Earth–Moon'?'Planet and moon · barycenter':record?.group==='Solar System'?type:detail
  label.append(note);button.append(icon,label)
  button.onclick=()=>choose(choice)
  return button
 }
 function normalize(str){return str.toLowerCase().normalize('NFKC').replace(/[−–—]/g,'-').replaceAll('’',"'").trim()}
 function render(){
  const title=matterGroups[active][0],q=normalize(search.value)
  const isCatalog=!q&&active===0
  const chart=!q&&title===model
  const elementsOpen=!q&&title==='Elements'
  $('#jumpAtom').hidden=!elementsOpen
  panel.querySelector('h3').textContent=q?'Search results':title
  filter.hidden=!isCatalog
  box.replaceChildren()
  menu.querySelectorAll('button').forEach((t,i)=>{
   t.setAttribute('aria-selected',!q&&i===active)
   t.tabIndex=phone.matches||i===active?0:-1
  })
  if(elementsOpen){
   elementPanel(box,choose)
   box.insertAdjacentHTML('afterbegin','<small class="tableTip">Swipe the table sideways for more elements. Select a tile, then use the form below.</small>')
   $('#jumpAtom').onclick=()=>$('#atomBuilder').scrollIntoView({block:'start'})
  }else if(chart){
   box.innerHTML=`<h4 class="particleSection">Standard Model</h4><div class="particleKey"><span class="quarks">Quarks</span><span class="leptons">Leptons</span><span class="gauge">Gauge bosons</span><span class="scalar">Higgs</span></div>`
   box.append(particleChart(choose))
   box.insertAdjacentHTML('beforeend','<small class="chartNote">I–III mark generations. Top left shows charge (e), top right shows spin (ℏ).</small>')
   const grid=document.createElement('div')
   grid.className='matterCards'
   for(const [heading,typesInGroup] of [['Mesons',Object.keys(mesons)],['Baryons',Object.keys(baryons)],['Other particles',['Positron','Electron antineutrino','Graviton','Dark matter']],['Atomic pair',['Hydrogen']]]){
    const label=document.createElement('h4')
    label.className='particleSection';label.textContent=heading
    grid.append(label,...typesInGroup.map(type=>card({type,section:heading})))
   }
   box.insertAdjacentHTML('beforeend','<h4 class="particleSection">Composite particles</h4><small class="categoryNote">Hadrons move as single bodies. Quark content is shown for reference.</small>')
   box.append(grid)
  }else{
   let list
   if(q){
    const words=q.split(/\s+/)
    list=[...presets,...catalogItems].filter(({type,name,section,record})=>{
     const aliases=type.endsWith('quark')?'quarks':type==='Higgs boson'?'scalar bosons':type.includes('boson')||['Photon','Gluon'].includes(type)?'gauge vector bosons':['Electron','Muon','Tau','Positron'].includes(type)||type.endsWith('neutrino')?'leptons':''
     const sign=type==='W+ boson'?'w plus w+':type==='W− boson'?'w minus w-':''
     const family=mesons[type]?'mesons '+mesons[type][4]:baryons[type]?'baryons':''
     const text=normalize([name,type,type+'s',section,record?.group,record?.constellation,matterSymbols[type],matterNotes[type],aliases,sign,family,family?"composite particles":aliases&&!["Positron","Electron antineutrino"].includes(type)?"standard model":""].join(' '))
     return words.every(w=>text.includes(w))
    })
   }else list=isCatalog?catalogItems.filter(t=>!filter.value||filter.value===t.section):presets.filter(t=>t.section===title)
   const grid=document.createElement('div')
   grid.className='matterCards'
   grid.append(...list.map(card))
   if(q){
    periodicElements.forEach((el,z)=>{
     if(!el)return
     const [symbol,name,,,family,a]=el
     const words=normalize([name,symbol,'elements',name==='Aluminium'?'aluminum':name==='Caesium'?'cesium':''].join(' ')).split(' ')
     if(!(q===String(z)||words.some(w=>w===q||(q.length>=3&&w.startsWith(q)))))return
     const atom=atomSpec(z,a,z)
     const item=card({name:name+' · '+symbol+'-'+a,type:'Atom',atom,section:'Elements',color:atom.color})
     item.querySelector('small').textContent='Neutral atom · Z '+z
     grid.append(item)
    })
   }
   if(!grid.childElementCount)grid.innerHTML='<p role="status">No matches. Try another name or symbol.</p>'
   box.append(grid)
   if(!q&&title==='Planets')box.insertAdjacentHTML('afterbegin','<small class="catalogNote">Some presets use Solar System maps as examples.</small>')
   if(isCatalog)box.insertAdjacentHTML('afterbegin','<small class="catalogNote">'+list.length+' objects · Extended structures move as one mass. Historical bursts stay in the explorer.</small>')
  }
  box.scrollTop=0
 }
 function select(i){
  active=i;search.value='';picker.classList.add('showPanel');render()
  if(phone.matches){dlg.scrollTop=0;back.focus({preventScroll:true})}
 }
 matterGroups.forEach(([title,path],i)=>{
  const tab=document.createElement('button')
  tab.id='matterTab'+i;tab.setAttribute('role','tab');tab.setAttribute('aria-controls','matterPanel')
  tab.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg><span>${title}</span>`
  tab.onclick=()=>select(i)
  tab.onkeydown=e=>{
   const n=matterGroups.length
   const index={ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key]
   if(index!==undefined){
    e.preventDefault()
    if(!phone.matches)select(index)
    menu.children[index].focus()
   }
  }
  menu.append(tab)
 })
 back.onclick=()=>{search.value='';picker.classList.remove('showPanel');render();menu.children[active].focus()}
 let wasOpen=false
 search.onfocus=()=>{wasOpen=picker.classList.contains('showPanel')&&!search.value.trim()}
 search.oninput=()=>{picker.classList.toggle('showPanel',!!search.value.trim()||wasOpen);render()}
 search.onkeydown=e=>{
  if(e.key==='Enter'&&search.value.trim()){
   const found=box.querySelectorAll('.matterCard')
   if(found.length===1){e.preventDefault();found[0].click()}
  }
 }
 filter.onchange=render
 render();dlg.scrollTop=0
}
add.onclick=()=>solar()?addSolar():openMatter()
hint.onclick=()=>{pending=null;hint.hidden=true}
help.onclick=()=>solar()?$("#methods").click():dialog('<b>Orbythron · Model guide</b><p>Drag a body to move it at fixed depth. Time holds during the move and velocity stays unchanged. Tap overlapping bodies to cycle through them, then drag your selection. On touchscreens, use two fingers to pan or pinch to zoom.</p><p><b>Camera shortcuts</b><br>Right-drag, Shift + middle-drag or drag empty space to orbit. Middle-drag or Shift + left-drag to pan. Scroll to zoom at the pointer. F centers the selection. Home fits the scene. The floating ×, Remove and Delete remove the selected body. Close keeps it in the scene. Esc cancels a move or closes details. Click a body to inspect it. The crosshair resets the camera. Length (lu), mass and time (tu) use illustrative scales. |g| measures local gravitational acceleration. Trails record simulated motion only. Initial circular speeds use the current G. A live gravity change preserves existing momentum. Gravity uses Plummer softening (2 lu for stellar pairs, 10 lu otherwise) and a smaller step during close encounters. In 1PN mode the test-body correction is omitted for star–star pairs, compactness above 0.1 or relative speed above 0.5 c.</p><p>Under Display, toggle the 3D grid. All three directions are light grey. Spacing adapts to zoom. Each frame shows a spatial slice at the current time.</p><p>Curvature shows an exaggerated gravity well for up to 12 dominant masses. Its depth is normalized for visibility, including in classical models. This visual convention does not alter trajectories or solve the metric. The readout uses the isolated Schwarzschild exterior estimate 𝒦 = 48(GM/c²)²/r⁶ for the most massive source, treating simulation distance as areal radius. It omits other fields and stellar interiors. Units are inverse fourth powers of sandbox length. Special relativity alone has flat spacetime.</p><p>Choose Relativistic orbit for a close stellar pass. Reset between comparisons. For these position-dependent potentials, the discrete Lagrangian and Newtonian equations share the same second-order Verlet update. Special relativity changes the momentum–velocity relation. Einstein gravity uses a first post-Newtonian test-body correction near stars, valid only at low compactness and low v/c. No full spacetime evolution.</p><p>Quantum mode uses the analytic hydrogen ground state, sampling |ψ|² ∝ exp(−2r/a₀). Add Hydrogen or use Atomic laboratory. One-electron ions also use a scaled 1s density. The Elements panel uses NUBASE2026 neutral-atom half-lives. A faded marker indicates a sampled decay. Its mass stays in the model for comparison. No daughter chains are generated. Other bodies stay classical. No many-body quantum dynamics.</p><p>ΛCDM uses a flat Friedmann background, starting today at a = 1. Matter 0.315, radiation 0.000092 and vacuum 0.684908. H₀ rescales all reference densities together. Expansion stretches positions and redshifts peculiar momentum. Arrows show expansion, purple for acceleration and cyan for deceleration. Dark energy changes the vacuum term. Local gravity is a separate scaled approximation. Background tracers do not attract each other or change the mean density. </p><p>Strong forces use springs and a short-range potential. Massless tracers move at c without interacting. The gluon is a visual marker only. Gravitons are hypothetical. Quasars represent active galactic nuclei with compressed mass scales. Disks and jets are illustrative. No horizon capture or radiation transport is modeled. Weak decay samples an exponential free-neutron lifetime and an approximate allowed β spectrum with proton recoil and a massless electron antineutrino. The lifetime uses the Elements clock. No angular correlations, radiative corrections or bound nuclear reactions. Other particle lifetimes are unresolved. No collisions, chemistry or quantitative predictions. Extreme constants can exceed model validity.</p>')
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
 const velocity=circularLaunch(pending.type,a,b,d)
 if(velocity)[u,v,w]=velocity
}
if(!launchMatter(pending.type,a,b,d,u,v,w,pending.atom)){
 hint.textContent='Launch speed must be below c. Shorten the drag or click here to cancel.';return
}
selected=items[n]
if(pending.record)applyCatalog(selected,pending)
hint.click()}
else if(H(e.x-x,e.y-y)<5&&solar())pickSolar(x,y);else if(H(e.x-x,e.y-y)<5)selected=items.filter(p=>p.sr&&H(p.sx-x,p.sy-y)<p.sr+10).sort((a,b)=>b.d-a.d)[0]}
installLabels();buildAtlas();initFlight();initAtlas();skyInit();
$('#inspect').onclick=()=>{if(selected)selected.atom?inspectAtom(selected):inspect(selected.name,selected)}
onresize=resize;resize();restart();requestAnimationFrame(draw)
