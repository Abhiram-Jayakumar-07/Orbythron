const distances=[6500,33000,33900,7200,24500,1600,980,4100,25800,14300,6200,15700,22200,30300,33000,7000,5500,4900,28700,5200,4250,10600,2150,10000,2000,5000,1334,17900,7200,29400,2540000,2490000,2725000,1500,2800,4100,4511,4200,824.4,510,2300,1344,1300,577,425.00000000000006,5400,1600,1500,55900000,3200,23000000,5000,58000,87400,17600,32900,2700,63000000,60000000,55000000,52500000,22200,37000000,24000000,41500000,36000000,2770,33600,29700,29400,13000,54570,2500,30000000,67500,2500,47000000,1600,41000,32600,11800000,11500000,14700000,60000000,60000000,52000000,53500000,47500000,50000000,58700000,63000000,26700,3600,16000000,32600000,31000000,2029.9999999999998,44400000,50200000,55000000,20750000,50000000,10000,29800000,32000000,23700000,20900,46000000,83500000,2690000]
const directions={"Proxima Centauri":[217.429,-62.679],"Barnard's Star":[269.452,4.693],"Lalande 21185":[165.834,35.97],"Gliese 887":[346.467,-35.853],"Ross 128":[176.935,0.804],"GJ 1061":[53.999,-44.513],"YZ Ceti":[18.127,-16.999],"Luyten's Star":[111.852,5.226],"Teegarden's Star":[43.254,16.881],"Wolf 1061":[247.575,-12.662],"TZ Arietis":[30.055,13.052],"Gliese 687":[264.108,68.339],"Gliese 674":[262.166,-46.895],"Gliese 876":[343.32,-14.264],"GJ 1002":[1.682,-7.539]}
const worlds=[["Proxima Centauri",4.2465,"d",5.122],["Proxima Centauri",4.2465,"b",11.19],["Barnard's Star",5.9629,"d",2.34],["Barnard's Star",5.9629,"b",3.154],["Barnard's Star",5.9629,"c",4.124],["Barnard's Star",5.9629,"e",6.739],["Lalande 21185",8.304,"b",12.94],["Gliese 887",10.724,"e",4.42],["Gliese 887",10.724,"b",9.262],["Gliese 887",10.724,"c",21.78],["Gliese 887",10.724,"d",50.77],["Ross 128",11.007,"b",9.866],["GJ 1061",11.984,"b",3.207],["GJ 1061",11.984,"c",6.682],["GJ 1061",11.984,"d",13.06],["YZ Ceti",12.122,"b",2.021],["YZ Ceti",12.122,"c",3.06],["YZ Ceti",12.122,"d",4.656],["Luyten's Star",12.348,"c",4.723],["Luyten's Star",12.348,"b",18.65],["Teegarden's Star",12.497,"b",4.906],["Teegarden's Star",12.497,"c",11.42],["Teegarden's Star",12.497,"d",26.13],["Wolf 1061",14.05,"b",4.887],["Wolf 1061",14.05,"c",17.87],["Wolf 1061",14.05,"d",217],["TZ Arietis",14.578,"b",760],["Gliese 687",14.839,"b",38.14],["Gliese 687",14.839,"c",728],["Gliese 674",14.849,"b",4.694],["Gliese 876",15.238,"d",1.938],["Gliese 876",15.238,"c",30.1],["Gliese 876",15.238,"b",61.1],["Gliese 876",15.238,"e",123.6],["GJ 1002",15.806,"b",10.35],["GJ 1002",15.806,"c",21.2]]
const byHost={}
for(let [host,ly,suffix,period] of worlds){
let name=host+' '+suffix
entry(name,'Exoplanet',host+' system · approximately '+ly+' light-years away. Reported orbital period ≈ '+period+' Earth days. Host marker represents the system, not a resolved planet.','https://exoplanetarchive.ipac.caltech.edu/overview/'+encodeURIComponent(name),'planet')
let record=records.at(-1);record.ly=ly;record.host=host
;(byHost[host] ||= []).push(record)}
mObjects.forEach((r,i)=>r.ly=distances[i])
let scope='solar',hits=[],chosen=null,priorRun,ageNow,age,cosmicPlay=false,reverseTime=false,dragSky,cam={a:.55,e:.38,z:1},lastCosmic=0
const isWide=()=>solar()&&scope!=='solar'
const om=.315,orr=.000092,ol=1-om-orr,hTime=977.79222168/67.4
const Hubble=a=>Math.sqrt(orr/a**4+om/a**3+ol)
const ages=[0],scales=[0]
for(let i=0;i<=18000;i++){
let a=Math.exp((i-17000)*.002),b=scales.at(-1),m=(a+b)/2
ages.push(ages.at(-1)+hTime*(a-b)/(m*Hubble(m)));scales.push(a)}
age=ageNow=ages[17001]
function atAge(t){
if(t<=0)return 0
let i=0,j=ages.length-1
while(j-i>1){let k=(i+j)>>1;if(ages[k]<t)i=k;else j=k}
return scales[i]+(scales[j]-scales[i])*(t-ages[i])/(ages[j]-ages[i])}
const secG=31557600e9
const epochs=[
[0,'Big Bang boundary','The classical equations become singular. No reliable picture of time zero exists.'],
[1e-32/secG,'Very early universe','Inflation and reheating are hypotheses. Their precise timing and physics remain uncertain.'],
[1e-6/secG,'Hot particle plasma','As the universe cooled, quarks became confined in hadrons. The timing is approximate.'],
[1/secG,'Radiation era','Neutrinos decouple around this epoch. Protons and neutrons remain in a hot plasma.'],
[180/secG,'Primordial nucleosynthesis','Most primordial helium forms during the first few minutes, with traces of other light nuclei.'],
[1200/secG,'Ionized plasma','Frequent scattering prevents photons from traveling freely. Dark matter perturbations evolve.'],
[.00005,'Matter domination','Matter overtakes radiation in energy density. The universe is still opaque.'],
[.00038,'Recombination','Neutral atoms form and photons begin to travel freely. We see this radiation today as the CMB.'],
[.00055,'Cosmic dark ages','Neutral gas collects in dark matter potential wells before widespread starlight.'],
[.15,'First stars','Approximate era of the first stars. The precise onset remains uncertain.'],
[.4,'Galaxies and reionization','Young galaxies grow. Ultraviolet light gradually ionizes intergalactic hydrogen.'],
[1,'Structure growth','Gravity builds clusters and filaments. Cosmic expansion is slowing.'],
[7.7,'Late universe','Dark energy becomes dynamically important. The acceleration indicator follows the model, not a preset date.'],
[ageNow,'Present epoch','Reference epoch for the density parameters. Bound systems do not expand with the cosmic scale factor.'],
[ageNow+.001,'Future projection','Extrapolation assuming a constant positive Λ. This is not an observation.']]
function epoch(t){return epochs.filter(v=>v[0]<=t).at(-1)}
function labelTime(t){if(!t)return 'Origin';if(t<1e-9)return (t*secG).toPrecision(3)+' s';if(t<.001)return (t*1e9).toPrecision(4)+' yr';if(t<1)return (t*1e3).toPrecision(4)+' Myr';return t.toFixed(4)+' Gyr'}
function timeAt(s){
if(s<=0)return 0
if(s<300)return 10**(-49.5+(s-1)/299*48.5)
return .1+(s-300)/700*39.9}
function timeIndex(t){return t<=0?0:t<.1?Math.max(1,1+299*(Math.log10(t)+49.5)/48.5):300+(t-.1)*700/39.9}
function seek(t){age=Math.max(0,Math.min(40,t));$('#clock').value=timeIndex(age)}
function shiftScope(next){
if(!isWide()&&next!=='solar')priorRun=run
panX=panY=0;scope=next;selected=chosen=null;hits=[];cosmicPlay=false
document.body.classList.toggle('wideSky',isWide());document.body.classList.toggle('flying',flightMode());flyKeys.clear();flyDrag=null;dragSky=null
document.body.classList.toggle('history',scope==='history');document.body.classList.toggle('horizon',scope==='horizon')
$('#chooseView').value=scope
$('#mapSettings').hidden=!isWide()
$('#timeline').hidden=scope!=='history'
$('#solarOnly').hidden=isWide()
$('#focus').hidden=scope==='history'
$('#ageHelp').hidden=scope!=='history'
$('#guide').textContent=isWide()?'Drag to orbit · Scroll to zoom · Select a marker':'Drag to orbit · Click a body · Scroll to zoom'
$('#selection').hidden=true;info.hidden=true
$('#scopeInfo').textContent=scope==='horizon'?'Selected sources, not a complete survey. Directions are equatorial. Distance rings use comoving Mpc at high redshift. Middle-drag to pan.':scope==='history'?'Flat ΛCDM · illustrative comoving tracers. Purple traces represent dark matter.':scope==='near'?'Exoplanet hosts · linear scale · light-years from the Sun. Select a system for its planets.':'Messier sample · sky directions with logarithmically compressed distances from Earth.'
cam={a:.55,e:.38,z:1}
if(flightMode()){
$('#scopeInfo').textContent='Random viewpoints near distant Messier galaxies. Disk size, orientation, starlight and dust are illustrative. Shift-drag switches between orbit and free look. Marker directions use translated catalog positions, without corrections for light travel or object motion. Flight speeds are for navigation.'
$('#guide').textContent='Drag to rotate · Middle-drag to pan · WASD to fly'
}
let list=flightMode()?flightTargets.map(p=>p.name):scope==='horizon'?atlasPoints.map(p=>p.name):scope==='near'?Object.keys(byHost):mObjects.map(x=>x.name)
$('#focus').replaceChildren(new Option('Find a marker…',''),...list.map(n=>new Option(n,n)))
$('aside').classList.remove('open')
}
function viewDetails(p){
chosen=p;let r=p.planets||p.sourceZ?p:records.find(t=>t.name===p.name)||p
$('#selection').hidden=false;$('#selection').scrollTop=0
$('#selectionTitle').textContent=p.name
$('#selectionText').textContent=r.description||r.type||''
$('#extra').replaceChildren()
function button(label,action){let b=document.createElement('button');b.textContent=label;b.onclick=action;$('#extra').append(b)}
function link(text,url){let a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent=text+' ↗';$('#extra').append(a)}
if(flightMode()&&p.pos3)$('#selectionText').textContent+='\nCamera distance at selection ≈ '+(H(...vecAdd(p.pos3,eye,-1))/1000).toPrecision(4)+' Mly';if(r.ly)$('#selectionText').textContent+='\nFrom Earth ≈ '+Number(r.ly.toPrecision(4)).toLocaleString('en-US')+' ly.'
if(r.constellation)$('#selectionText').textContent+='\n'+r.constellation+' · RA '+r.ra+'° · Dec '+r.dec+'°\nApparent magnitude ≈ '+r.mag
if(p.planets)$('#selectionText').textContent+='\nHost RA '+p.ra+'° · Dec '+p.dec+'°'
if(scope==='horizon'&&p.mpc)$('#selectionText').textContent+='\nMap radius ≈ '+Number(p.mpc.toPrecision(4))+' Mpc'
if(flightMode()&&p.pos3)button('Center in view',()=>{aim(p);frameTarget()})
if(!p.origin&&!p.pos)button('Explore in 3D',()=>inspect(p.name,p))
if(p.sourceZ){
link(p.burst?'NASA Swift · GRB table':'Position & redshift source',p.url)
if(p.name==='JADES-GS-z14-0')link('ALMA measurement','https://arxiv.org/abs/2409.20549')
link('Cosmology · Planck 2018','https://arxiv.org/abs/1807.06209')
}else if(p.origin){
button('Zoom to Solar System',goSolar)
button('Explore nearby stars',()=>shiftScope('near'))
}else if(p.simulated){button('Model assumptions',()=>$('#ageHelp').click())
}else if(p.planets||r.host){
for(let planet of byHost[r.host||p.name])button(planet.name,()=>viewDetails(planet))
link('NASA Exoplanet Archive',r.host?r.url:'https://exoplanetarchive.ipac.caltech.edu/')
link('Stellar coordinates','https://en.wikipedia.org/wiki/List_of_nearest_stars');link('Nearby planet data','https://en.wikipedia.org/wiki/List_of_nearest_exoplanets')
}else{
if(p.region)button('Explore in 3D',()=>inspect(p.name,p))
if(p.pos&&!p.region)button('Rotatable globe',()=>inspect(p.name,p))
if(r.url)link('Source',r.url);if(r.constellation)link('Distance and direction table','https://en.wikipedia.org/wiki/List_of_Messier_objects')}
$('aside').classList.remove('open')
}
function selectMarker(p){
if(!p)return
viewDetails(p)
if(flightMode()){aim(p);frameTarget();$('aside').classList.remove('open');return}
if(p.coords){cam.z=1;panX=panY=0;let [x,y]=skyProject(...p.coords);panX=skyX-x;panY=skyY-y;let layer=document.getElementById(p.layer);if(layer)layer.checked=true}
}
const nearPoints=Object.entries(byHost).map(([name,planets])=>({name,planets,ly:planets[0].ly,description:planets.length+' listed exoplanet'+(planets.length===1?'':'s')+' · select one below.',ra:directions[name][0],dec:directions[name][1]}))
function place(r,d){
let ra=r.ra*PI/180,dec=r.dec*PI/180;r.coords=[d*cos(dec)*cos(ra),d*cos(dec)*sin(ra),d*sin(dec)]}
function skyProject(x,y,l){
let h=x*sin(cam.a)+y*cos(cam.a),u=x*cos(cam.a)-y*sin(cam.a),v=h*sin(cam.e)-l*cos(cam.e),depth=h*cos(cam.e)+l*sin(cam.e)
let f=skyRadius*cam.z/(1-.17*depth)
return [skyX+u*f,skyY+v*f,depth]}
let skyX,skyY,skyRadius
const filaments=[],gas=[]
function skyInit(){
for(let r of nearPoints)place(r,r.ly/17)
for(let r of mObjects)place(r,.15+.85*Math.log10(r.ly/300)/5.65)
let rnd=rng(109),nodes=Array.from({length:70},()=>[2*rnd()-1,2*rnd()-1,2*rnd()-1])
for(let i=0;i<4400;i++){
let from=nodes[i%70],to=nodes.filter(n=>n!==from).sort((a,b)=>H(...a.map((x,k)=>x-from[k]))-H(...b.map((x,k)=>x-from[k])))[i%3]
let t=rnd(),v=from.map((x,k)=>x+(to[k]-x)*t+(rnd()-.5)*.045)
filaments.push(v);gas.push([rnd()*2-1,rnd()*2-1,rnd()*2-1])}
$('#chooseView').onchange=e=>shiftScope(e.target.value)
$('#focus').onchange=e=>selectMarker((flightMode()?flightTargets:scope==='horizon'?atlasPoints:scope==='near'?nearPoints:mObjects).find(p=>p.name===e.target.value))
$('#leaveObject').onclick=()=>{chosen=selected=null;$('#selection').hidden=true}
$('#clock').oninput=e=>{cosmicPlay=false;seek(timeAt(+e.target.value))}
$('#epochs').replaceChildren(...epochs.map(([t,n])=>new Option(n,t)))
$('#epochs').onchange=e=>{cosmicPlay=false;seek(+e.target.value)}
$('#today').onclick=()=>{cosmicPlay=false;seek(ageNow)}
$('#go').onclick=()=>{if(age===0)$('#rate').value='0';if(age===0&&reverseTime||age===40&&!reverseTime)reverseTime=!reverseTime;cosmicPlay=!cosmicPlay}
$('#direction').onclick=()=>reverseTime=!reverseTime
$('#bigbang').onclick=()=>{cosmicPlay=false;seek(0)}
$('#ageHelp').onclick=()=>dialog('<b>Cosmic time</b><p>Flat FLRW background with H₀ = 67.4 km/s/Mpc, Ωₘ = 0.315 (including roughly 0.266 cold dark matter), Ωᵣ = 0.000092 and ΩΛ = 1 − Ωₘ − Ωᵣ. Age is integrated from dt = da/(aH). Negative q means accelerating expansion. H can decrease while expansion accelerates.</p><p>Distances between unbound tracers scale with a. The illustrative web is generated from a fixed seed, not a galaxy survey or dark matter measurement. Display toggles do not change the density parameters. Early times use a logarithmic time slider. Before the first year only approximate epoch labels are shown. Early particle transitions, inflation and the singularity are not simulated. The background neglects changing relativistic species. Future times assume constant Λ.</p><a href="https://science.nasa.gov/universe/overview/" target="_blank">NASA history ↗</a> · <a href="https://arxiv.org/abs/1807.06209" target="_blank">Planck 2018 ↗</a>')
seek(ageNow)
}
function drawHistory(dt){
if(cosmicPlay){
let speed=+$('#rate').value,sign=reverseTime?-1:1
seek(speed?age+sign*speed*dt:timeAt(timeIndex(age)+sign*28*dt))
if(age<=0||age>=40)cosmicPlay=false}
let [t,title,desc]=epoch(age),a=atAge(age),early=age<1e-9
$('#epochLabel').textContent=title+' · '+labelTime(age)
$('#epochDesc').textContent=desc
$('#go').textContent=cosmicPlay?'Ⅱ Pause':'▶ Play'
$('#direction').textContent=reverseTime?'← Reverse':'Forward →'
$('#epochs').value=t
state.textContent=age>ageNow?'ΛCDM PROJECTION':'COSMIC HISTORY'
count.textContent=early?'Early universe':age<ageNow?'Past':'Reference epoch'
if(!early){
let q=(om/(2*a**3)+orr/a**4-ol)/Hubble(a)**2
summary.innerHTML='a = '+format(a)+' · z = '+format(1/a-1)+'<br>H = '+format(67.4*Hubble(a))+' km/s/Mpc<br>q = '+q.toFixed(4)+' · '+(q<0?'Accelerating':'Decelerating')+'<br>Tγ ≈ '+format(2.72548/a)+' K<br>10 Mpc comoving → '+format(10*a)+' Mpc'
}else summary.textContent=age?'Approximate chronology':'No physical initial frame'
if(age&&a<.035)summary.innerHTML+='<br>Early view · magnified';if(!age)return
let opaque=age<.00038,brightness=opaque?.45:Math.max(0,1-age/.001)*.12
if(opaque){g.fillStyle='rgba(230,112,46,'+brightness+')';g.fillRect(0,0,W,L)}
if(early){g.fillStyle='#ffdeb269';for(let [x,y] of gas)g.fillRect(W*(x+1)/2,L*(y+1)/2,1.8,1.8);return}
let growth=Math.min(1,Math.sqrt(a)),size=$('#comove').checked?.79:Math.max(.035,a)*.79
let dm=$('#darkLayer').checked&&age>=.00005
for(let i=0;i<gas.length;i++){
let q=gas[i].map((v,k)=>size*(v+(filaments[i][k]-v)*growth))
let [x,y]=skyProject(...q)
if(dm){hits.push({x,y,p:darkTracer});g.fillStyle='#af79ff54';g.fillRect(x-1.3,y-1.3,2.6,2.6)}
if(opaque&&i%3===0){g.fillStyle='#ffd39988';g.fillRect(x,y,1,1)}
if(age>=.15&&i%6===0&&i<Math.min(4400,age*4800)&&$('#luminous').checked){
hits.push({x,y,p:lightTracer});if(i%30===0)glow(x,y,8,'#74afffc0')
g.fillStyle='#ffedca';g.fillRect(x,y,1.8,1.8)}
}
if($('#rulers').checked){
let R=size*.64
for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
let u=R*j/2,v=R*k/2
for(let i=0;i<3;i++){let p=[u,v],b=[u,v];p.splice(i,0,-R);b.splice(i,0,R);line(skyProject(...p),skyProject(...b),'#76deff36')}}}
}
function drawUniverse(now){
let dt=Math.max(0,Math.min(.08,(now-last)/1000));last=now
let side=W>880&&!document.body.classList.contains('fold')?290:0
skyX=(W+side)/2;skyY=(L+(scope==='history'?-100:45))/2;skyRadius=Math.min((W-side)*.44,(L-110)*.48)
hits=[];info.hidden=true;g.clearRect(0,0,W,L)
skyX+=panX;skyY+=panY
if(flightMode()){flyDraw(now);return}
if(scope==='history'){drawHistory(dt);return}
if(scope==='horizon'){drawAtlas();return}
let close=scope==='near',points=close?nearPoints:mObjects
state.textContent='PRESENT-DAY ATLAS'
count.textContent=close?worlds.length+' exoplanets · '+nearPoints.length+' hosts':'110 Messier objects'
summary.textContent=close?'Earth-centered · light-years':'Log radius · approximate distances'
if($('#rulers').checked)for(let r of close?[5,10,15]:[1e3,1e5,1e7]){
let d=close?r/17:.15+.85*Math.log10(r/300)/5.65
g.beginPath();for(let i=0;i<=100;i++)g.lineTo(...skyProject(d*cos(i*T/100),d*sin(i*T/100),0))
g.lineWidth=1;g.strokeStyle='#699bd35c';g.stroke()
g.fillStyle='#90afdc';g.textAlign='left';g.fillText(r.toLocaleString('en-US')+' ly',...skyProject(d,0,0))}
glow(skyX,skyY,19,'#ffbd67cc');disc(skyX,skyY,4,'#ffe6b1')
hits.push({x:skyX,y:skyY,p:originMarker});let used=[]
for(let p of points.slice().sort((x,y)=>Number(y===chosen)-Number(x===chosen))){
let [x,y,d]=skyProject(...p.coords),sel=chosen===p||chosen?.host===p.name
if(sel&&(x<0||x>W||y<70||y>L))continue
let r=(close?6:3.5)+d*1.5,color=close?'#ffaf7a':p.group==='Galaxy'?'#ac99ff':'#86d6ff'
if(sel){g.strokeStyle='#ffffff';g.beginPath();g.arc(x,y,14,0,T);g.stroke()}
r*=Math.min(6,Math.max(1,Math.sqrt(cam.z)))
glow(x,y,r*2.3,color+'77');renderSource(p,x,y,r,color)
hits.push({x,y,p,r:Math.max(9,r)})
if((labelMode==='on')&&(sel||!used.some(([u,v])=>Math.abs(x-u)<105&&Math.abs(y-v)<19))){
g.fillStyle=sel?'white':'#e1e6ff';g.textAlign='center';g.font='12px Arial';labelHit(p,close||sel?p.name:p.name.split(' ·')[0],x,y+r+15);used.push([x,y])}
}
}
function wideClick(e){
if(!dragSky)return
if(H(e.x-dragSky[0],e.y-dragSky[1])<6){
pickSky(e.x,e.y)}
dragSky=null}
// Conformal radius today, in Gly. c × 1 Gyr = 1 Gly.
function lightDistance(a){
let sum=0,n=8192,h=(1-a)/n
for(let i=0;i<n;i++){
let u=a+h*(i+.5)
sum+=h/Math.sqrt(orr+om*u+ol*u**4)}
return hTime*sum}
const horizon=lightDistance(0)
let panX=0,panY=0,solarHits=[]
const darkTracer={name:'Dark matter tracer',simulated:true,description:'A simulated sample of the evolving matter distribution. This is not a directly observed particle or measured halo.'}
const lightTracer={name:'Luminous matter tracer',simulated:true,description:'Illustrative structure in the cosmic timeline. For measured sources, switch to the observable universe.'}
const originMarker={name:'Solar System',origin:true,description:'Observer location in the Milky Way. Nearby star systems are plotted relative to the Sun. The origin is a choice of coordinates, not a physical center of the universe.'}
const atlasPoints=[]
function buildAtlas(){
compactSources()
const lyPerMpc=3261563.777
for(let r of [...nearPoints,...mObjects])atlasPoints.push({...r,layer:r.planets?'hostLayer':'messLayer',mpc:r.ly/lyPerMpc})
for(let [key,ra,dec,z] of [...distantData,...burstData]){
let burst=/^\d{6}/.test(key),name=burst?'GRB '+key:decodeURIComponent(key.replaceAll('_',' '))
let type=burst?'Gamma-ray burst · historical event':/Cluster|Abell|Gordo/.test(name)?'Galaxy cluster':/JADES|GN-z11/.test(name)?'Distant galaxy':name==='3C 295'?'Radio galaxy':'Active galactic nucleus'
let mpc=lightDistance(1/(1+z))*1e9/lyPerMpc
let url=burst?'https://swift.gsfc.nasa.gov/archive/grb_table/fullview/':'https://en.wikipedia.org/wiki/'+key
let description=[type,'Reported redshift z ≈ '+z,'RA '+ra+'° · Dec '+dec+'°','Comoving distance ≈ '+(mpc/1000).toPrecision(4)+' Gpc',burst?'Swift BAT localization. The marker records a transient event, not a permanent light source.':'Equatorial coordinates · J2000','Distance inferred with flat ΛCDM, H₀ = 67.4 km/s/Mpc, Ωₘ = 0.315.'].join('\n')
let obj={name,description,ra,dec,sourceZ:z,mpc,burst,url,layer:burst?'burstLayer':'farLayer',group:type}
if(['3C 279','3C 273','3C 454.3','TON 618','ULAS J1342+0928','ULAS J1120+0641','3C 9','S5 0014+81'].includes(name)){
 obj.compact='quasar';obj.group='Quasar';obj.layer='compactLayer'
 obj.description=description.replace(type,'Quasar · accreting supermassive black hole')
 obj.url=name.startsWith('ULAS J1342')?'https://arxiv.org/abs/1712.01860':name.startsWith('ULAS J1120')?'https://arxiv.org/abs/1106.6088':'https://simbad.cds.unistra.fr/simbad/sim-id?Ident='+encodeURIComponent(name)
}
atlasPoints.push(obj)
if(!records.some(p=>p.name===name))records.push(obj)}
for(let p of atlasPoints)place(p,atlasRadius(p.mpc))
$('#atlasNotes').onclick=()=>dialog('<b>Reading the map</b><p>The map samples 34 neutron stars, 3 black holes, 15 nearby planetary systems, the 110 Messier entries, 16 distant sources including 8 quasars and 218 historical gamma-ray bursts. These catalogs have different selection effects. Empty areas do not imply an absence of matter.</p><p>Directions use equatorial right ascension and declination. Compressed radius separates nearby systems from distant sources. Linear mode uses one distance scale, so nearby markers can overlap. Choose a name from the inspector to resolve overlaps.</p><p>For distant sources the plotted comoving radius is the integral of c/H(z) from zero to the measured redshift. Flat ΛCDM assumes H₀ = 67.4 km/s/Mpc, Ωₘ = 0.315 and Ωᵣ = 0.000092. The outer circle is the projected model particle horizon. Radii are not light travel times.</p><p>Local distances are approximate catalog values, using midpoints for ranges. Swift markers use BAT coordinates and a reported line redshift. They show past events and have positional and redshift uncertainties. Inspect individual markers for references.</p><a target="_blank" href="https://swift.gsfc.nasa.gov/archive/grb_table/fullview/">NASA Swift table ↗</a> · <a target="_blank" href="https://arxiv.org/abs/astro-ph/9905116">Cosmological distances ↗</a>')
$('#linear').onchange=()=>{resetAtlas();for(let p of atlasPoints)place(p,atlasRadius(p.mpc))}
$('#homeStar').onclick=goSolar
$('#inSky').onclick=()=>zoomAtlas(1.45)
$('#outSky').onclick=()=>zoomAtlas(1/1.45)
$('#skyReset').onclick=resetAtlas
}
function resetAtlas(){panX=panY=0;motion=null;if(flightMode()){frameTarget();return}panX=panY=0;cam={a:.55,e:.38,z:1}}
function zoomAtlas(f,x=skyX-panX,y=skyY-panY){
if(flightMode()){flyZoom(f);return}
let newZoom=Math.min(100,Math.max(.09,cam.z*f)),s=newZoom/cam.z
panX+=(1-s)*(x-skyX);panY+=(1-s)*(y-skyY);cam.z=newZoom}
function goSolar(){shiftScope('solar');$('#overview').click();selected=items[0];viewDetails(selected)}
function atlasRadius(mpc){
let edge=horizon*1e9/3261563.777
return $('#linear').checked?mpc/edge:Math.log1p(mpc*1e4)/Math.log1p(edge*1e4)*.76+.18*Math.sqrt(mpc/edge)+.06}
function labelHit(p,s,x,y){
g.fillText(s,x,y);hits.push({x,y:y-4,p,w:g.measureText(s).width/2+3})}
function drawAtlas(){
let linear=$('#linear').checked
state.textContent='OBSERVABLE UNIVERSE'
let points=atlasPoints.filter(p=>$('#'+p.layer).checked)
count.textContent=points.length+' catalog markers'
summary.innerHTML=(linear?'Linear radius':'Compressed radius')+' · Earth-centered<br>Horizon ≈ '+(horizon/3.261563777).toFixed(2)+' Gpc'
let colors={hostLayer:'#ffd693',messLayer:'#9bafff',farLayer:'#63f1dd',burstLayer:'#ff92ae'}
if($('#rulers').checked){
g.lineWidth=1;g.font='11px monospace'
for(let r of linear?[3000,6000,9000,12000]:[.001,1,100,1000,5000,10000]){
let d=atlasRadius(r)
g.beginPath();for(let i=0;i<=140;i++)g.lineTo(...skyProject(d*cos(i*T/140),d*sin(i*T/140),0))
g.strokeStyle='#8ca8ed35';g.stroke()
let [x,y]=skyProject(d*cos(.3-cam.a),d*sin(.3-cam.a),0)
g.textAlign='left';g.fillStyle='#93a3bf';g.fillText(r>=1000?r/1000+' Gpc':r<1?'1 kpc':r+' Mpc',x,y)}
let R=skyRadius*cam.z
g.beginPath();g.arc(skyX,skyY,R/Math.sqrt(1-.17**2),0,T);g.strokeStyle='#778cd34a';g.stroke()}
let labels=[]
for(let p of points){
let [x,y,d]=skyProject(...p.coords)
if(x<0||y<70||x>W||y>L)continue
let color=engineColors[p.compact]||colors[p.layer],r=(p.compact?7:p.burst?2.25:p.sourceZ?5:3.1)*(1+.26*d)
if(chosen===p){g.strokeStyle='#fff';g.beginPath();g.arc(x,y,r+6,0,T);g.stroke()}
r*=Math.min(6,Math.max(1,Math.sqrt(cam.z)))
glow(x,y,r*2.5,color+'66');renderSource(p,x,y,r,color);hits.push({x,y,p,r:Math.max(9,r)})
if((labelMode==='on')&&(!p.burst||chosen===p||cam.z>2))labels.push({p,x,y:y+r+15})}
glow(skyX,skyY,22,'#ffb331d6');disc(skyX,skyY,5,'#fff5ca');hits.push({p:originMarker,x:skyX,y:skyY})
if(!(labelMode==='on'))return
let boxes=[]
g.font='12px Arial';g.textAlign='center'
labels.push({p:originMarker,x:skyX,y:skyY+20})
let rank=p=>chosen===p?0:p.origin?1:p.sourceZ?2:p.name.includes(' · ')?3:4
for(let {p,x,y} of labels.sort((a,b)=>rank(a.p)-rank(b.p))){
let text=p.name.split(' (')[0],w=g.measureText(text).width/2
if(boxes.some(([u,v,r])=>Math.abs(u-x)<w+r+14&&Math.abs(v-y)<23))continue
boxes.push([x,y,w]);g.fillStyle=chosen===p?'white':'#d2dbf1';labelHit(p,text,x,y)}
}
function distanceHit(v,x,y){
let a=Math.abs(v.x-x),b=Math.abs(v.y-y)
return v.w?(a<=v.w&&b<=(v.h||9)?0:Infinity):Math.hypot(a,b)}
function flightPicks(x,y){
 let scores=new Map()
 for(let hit of hits){
 let d=distanceHit(hit,x,y)
 if(d>(hit.r||0))continue
 // Prefer a direct point or label hit over a large galaxy in the background.
 let score=hit.w?0:hit.extended?100+d:d
 if(score<(scores.get(hit.p)??Infinity))scores.set(hit.p,score)
 }
 return [...scores.keys()].sort((a,b)=>scores.get(a)-scores.get(b))
}
function pickSky(x,y){
let candidates=flightMode()?[]:hits.map(v=>[v.r?distanceHit(v,x,y)*9/v.r:distanceHit(v,x,y),v.p]).filter(([d])=>d<(scope==='history'?5:10)).sort((a,b)=>a[0]-b[0])
if(!flightMode()&&scope!=='history'&&scope!=='horizon'&&H(x-skyX,y-skyY)<9)candidates.unshift([0,originMarker])
let list=flightMode()?flightPicks(x,y):[...new Set(candidates.map(v=>v[1]))]
if(!list.length&&flightMode()&&insideDisk(x,y))list.push(diskTarget)
if(!list.length){$('#selection').hidden=true;chosen=null;return}

let p=list[0];showEntry(p)
if(list.length>1){
let el=document.createElement('select');el.setAttribute('aria-label','Overlapping markers')
for(let item of list)el.add(new Option(item.name))
el.onchange=()=>{showEntry(list[el.selectedIndex]);$('#extra').prepend(el)}
$('#extra').prepend(el)}}
function pickSolar(x,y){
let found=solarHits.filter(v=>distanceHit(v,x,y)<(v.r||0)+3).sort((a,b)=>Number(!!a.region)-Number(!!b.region)||distanceHit(a,x,y)-distanceHit(b,x,y))
let v=found[0]
if(!v){selected=null;chosen=null;$('#selection').hidden=true;return}
selected=v.p||null
showEntry(v.p||records.find(r=>r.name===v.region))}
