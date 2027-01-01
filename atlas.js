let universeMode=location.hash!=='#sandbox',compressed=true,edited=false
function scaled(p){
if(!compressed)return p
let r=Math.hypot(...p),a=r/14
let screen=a<=55?370*Math.asinh(a*4)/Math.asinh(220):370+110*Math.log(a/55)/Math.log(1e5/55)
return r?p.map(x=>x*screen/r):p}
function updateSolar(){edited=true;solarGravity();baseline=energy()}
function addSolar(){
dialog('<b>Add an orbiting body</b><p>Initial circular orbit in the ecliptic, relative to the Sun. Existing planets perturb the trajectory.</p><form><select id=kind><option>Asteroid</option><option>Moon</option><option>Planet</option><option>Dark matter</option></select><div class=row>Radius · au<input type=number id=radius min=".2" max="50" value="2.6" step="any" required></div><div class=row>Mass · kg<input id=massKg type=number min="1" max="1e27" step=any value="1e15" required></div><button class=primary>Insert body</button></form>')
dlg.querySelector('form').onsubmit=e=>{e.preventDefault()
let a=+$('#radius').value*AUkm,s=items[0],t=$('#kind').value,p=make(t,0,0,0,0,t+' '+items.length,6)
p.mu=6.6743e-20*+$('#massKg').value;p.pos=s.pos.slice();p.pos[0]+=a;p.vel=velocity(s);p.vel[1]+=grav.checked?Math.sqrt((s.mu+p.mu)*ratio('G')/a):0
if(M()===2){
 const beta=Math.hypot(...p.vel)/(299792.458*ratio('c'))
 if(beta>=1){items.pop();alert('The requested orbital speed exceeds c.');return}
 p.vel=p.vel.map(x=>x/Math.sqrt(1-beta*beta))
}
if(items.slice(0,-1).some(b=>Math.hypot(...b.pos.map((x,k)=>x-p.pos[k]))<1e4)){items.pop();alert('Too close to another body. Choose a different radius.');return}
target.add(new Option(p.name));selected=p;updateSolar();mapSolar();dlg.close()}}
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
let belts=[]
function generateLayers(){
let rand=rng(47)
for(let [key,name,start,end,n,col] of [['mainBelt','Asteroid belt',2.1,3.3,1200,'#ffc98e'],['kuiper','Kuiper Belt',30,55,2000,'#93d9ff'],['oort','Oort Cloud',5000,100000,3700,'#b9b2ff']]){
$('#layers').insertAdjacentHTML('beforeend','<div class=row>'+name+'<input type=checkbox checked id='+key+' aria-label="'+name+'"></div>')
let pts=[]
for(let i=0;i<n;i++){let r=start+(end-start)*rand(),a=rand()*Math.PI*2,t=key==='oort'?2*rand()-1:(rand()-.5)*.16,h=Math.sqrt(1-t*t)
pts.push([14*r*h*Math.cos(a),14*r*h*Math.sin(a),14*r*t])}
belts.push({name,key,col,pts,log:pts.map(scaled)})}}
function drawLayers(){
for(let l of belts){
l.hit=null
if(!$('#'+l.key).checked||(!compressed&&l.key==='oort'&&z>.002))continue
g.fillStyle=l.col;g.globalAlpha=.48
for(let p of compressed?l.log:l.pts){let [x,y,d]=project(...p);if(d*Math.min(1,z)<1500&&x>=0&&x<W&&y>=0&&y<L){g.fillRect(x,y,1.4,1.4);solarHits.push({x,y,r:4,region:l.name})}}
g.globalAlpha=1
if((labelMode==='on')){let a=l.key==='mainBelt'?2.55:l.key==='oort'?5.6:3.8,r=l.key==='oort'?85000:l.key==='mainBelt'?2.7:41
let [x,y]=project(...scaled([14*r*cos(a-yaw),14*r*sin(a-yaw),0]))
solarHits.push({x,y:y-5,w:65,region:l.name});l.hit=[x,y];g.textAlign='center';g.font='12px Arial';g.fillText(l.name+(l.key==='oort'?' · inferred':''),x,y)}
}}
function initAtlas(){
generateLayers()
let modes=[0,0],interactions=[true,true,true,false]
function configure(){
shiftScope(solar()?"flight":"solar")
let on=solar();mode.selectedIndex=modes[+on]
for(let i of [4,5])mode.options[i].disabled=on
;[grav,em,strong,weak].forEach((el,i)=>{let tmp=el.checked;el.checked=interactions[i];interactions[i]=tmp;el.disabled=on&&i>0})
add.textContent=on?'＋ Body':'＋ Add matter'
$('#forces').title=on?'Neutral, unresolved bodies interact through gravity only.':''
if(!isWide())$('#guide').textContent=on?'Drag to orbit · Click a body · Scroll to zoom':'Drag to orbit · Middle-drag to pan · Scroll to zoom'
compressed=true;restart()}
$('#sandbox').onclick=()=>location.hash='sandbox'
$('#universe').onclick=()=>location.hash='universe'
window.onhashchange=()=>{let on=location.hash!=='#sandbox';if(on!==solar()){modes[+solar()]=M();universeMode=on;configure()}}
if(solar())configure()
grav.onchange=()=>{if(solar())updateSolar()}
function scaleChange(log,zoom){compressed=log;z=zoom;dx=dy=0;for(let p of items)p.path=[];mapSolar()}
$('#returnAtlas').onclick=()=>shiftScope('horizon')
$('#overview').onclick=()=>scaleChange(true,1)
$('#inner').onclick=()=>scaleChange(false,17)
$('#outer').onclick=()=>scaleChange(false,1)
$('#mini').onclick=()=>{info.classList.toggle('folded');$('#mini').textContent=info.classList.contains('folded')?'Expand':'Fold'}
$('#browse').onclick=catalog
$('#inspect').onclick=()=>{if(selected)inspect(selected.name,selected)}
dlg.onclose=()=>{if(!dlg.open)dlg.classList.remove('wide')}
}
// Sample a unit sphere in world coordinates. Longitude, latitude and lighting
// are evaluated per visible surface point instead of rotating a screen sprite.
function globe(ctx,p,x,y,r,az,el,moving=false,phase=0,tilt=0){
let texture=surfaceKey(p),map=pixelsFor(texture),clouds=texture==='earth_daymap'?pixelsFor('earth_clouds'):null
let n=Math.min(moving?(map?360:144):960,Math.max(16,Math.ceil(r*2*Math.min(2,devicePixelRatio)*1.25))),ring=['Saturn','Zephyr'].includes(p.name)
let sun=items.find(t=>t.type==='Star')||items.find(t=>stellar(t.type)&&!t.compact)
let illum=!p.inspection&&solar()&&p.pos&&p!==items[0]?items[0].pos.map((v,k)=>v-p.pos[k]):sun&&items.includes(p)&&sun!==p?[sun.x-p.x,sun.y-p.y,sun.Z-p.Z]:[-.48,.53,.70]
let norm=Math.hypot(...illum)||1;illum=illum.map(v=>v/norm)
let key=[phase.toFixed(5),tilt,texture,!!map,!!clouds,n,az.toFixed(3),el.toFixed(3),p.type,...illum.map(v=>v.toFixed(2))].join('/')
if(key!==p.cache){
let a=p.surface||=document.createElement('canvas')
a.width=a.height=n
let b=a.getContext('2d'),im=b.createImageData(n,n),data=im.data
let color=parseInt(p.color.slice(1),16),red=color>>16,green=color>>8&255,blue=color&255
let ca=Math.cos(az),sa=Math.sin(az),ce=Math.cos(el),se=Math.sin(el)
let star=stellar(p.type),earth=['Earth–Moon','Terra','Earth'].includes(p.name),gas=ring||['Jupiter','Uranus','Neptune','Venus'].includes(p.name)
// Ray / ellipsoid intersection in body coordinates for flattened and irregular worlds.
let axes=({Phobos:[1,.82,.68],Deimos:[1,.81,.68],Haumea:[1,.76,.5],Vesta:[1,.96,.8],Bennu:[1,.98,.92],Jupiter:[1,1,.935],Saturn:[1,1,.902],Halley:[1,.55,.52],Psyche:[1,.84,.62],Dimorphos:[1,.9,.72],Ryugu:[1,.98,.86]})[p.name]||(p.type==='Asteroid'?[1,.78,.69]:null)
let ax=axes?1/axes[0]**2:1,ay=axes?1/axes[1]**2:1,az2=axes?1/axes[2]**2:1
// Transform camera and light into the same co-rotating frame.
const ct=Math.cos(tilt),st=Math.sin(tilt),cp=Math.cos(phase),sp=Math.sin(phase)
function local(x,y,z){
 const h=ct*y+st*z
 return [cp*x+sp*h,cp*h-sp*x,ct*z-st*y]
}
illum=local(...illum)
const [ux,uy,uz]=local(ca,-sa,0),[vx,vy,vz]=local(se*sa,se*ca,-ce)
const [rx,ry,rz]=local(ce*sa,ce*ca,se),Aq=ax*rx*rx+ay*ry*ry+az2*rz*rz
for(let j=0;j<n;j++)for(let i=0;i<n;i++){
let u=(2*i+1)/n-1,v=(2*j+1)/n-1,s=1-u*u-v*v
if(s<0)continue
let d=Math.sqrt(s),x=u*ux+v*vx,y=u*uy+v*vy,z=u*uz+v*vz,X=x+d*rx,Y=y+d*ry,Z=z+d*rz
if(axes){

 let Bq=x*rx*ax+y*ry*ay+z*rz*az2
 s=Bq*Bq-Aq*(x*x*ax+y*y*ay+z*z*az2-1)
 if(s<0)continue
 d=(Math.sqrt(s)-Bq)/Aq
 X=(x+d*rx)/axes[0];Y=(y+d*ry)/axes[1];Z=(z+d*rz)/axes[2]
 d=Math.min(1,Math.sqrt(s/Aq))
}
let lon=Math.atan2(Y,X),lat=Math.asin(Math.max(-1,Math.min(1,Z)))
let R=red,B=blue,Gc=green,t=1
if(map){
 let u=.5+lon/T,v=.5-lat/PI,k=mapIndex(map,u,v),rgb=map.data
 R=rgb[k];Gc=rgb[k+1];B=rgb[k+2]
 if(clouds){
 let a=.76*clouds.data[mapIndex(clouds,u,v)]/255
 R+=(248-R)*a;Gc+=(250-Gc)*a;B+=(255-B)*a
 }
}else{
let f=0
for(let freq=5;freq<100;freq*=2)f+=(Math.sin(freq*X+3*Math.sin(freq*Y))+Math.cos(freq*Z+freq*Y))*Math.sqrt(5/freq)*.29
t=1+f*.32
if(star){t=1.1+f*.44;Gc+=33*d;B+=45*d}
else if(gas){
let stripe=lat+.035*Math.sin(5*lon+lat*8)+.024*f
t=1+(.14*Math.sin(46*stripe)+.12*Math.sin(17*stripe)+.15*f)*(p.name==='Uranus'?.25:1)
if(p.name==='Jupiter'&&((lon-.65)/.31)**2+((lat+.38)/.13)**2<1){R=202;Gc=92;B=55}
}else if(earth){
if(f>.12){R=88;Gc=143;B=80}
if(Math.abs(Z)>.92||Math.sin(21*lat+5*f+lon*4)>.79){R=216;Gc=234;B=245}
}else t+=.09*Math.sin(85*f)
}
if(axes){
 X/=axes[0];Y/=axes[1];Z/=axes[2]
 let q=Math.sqrt(X*X+Y*Y+Z*Z);X/=q;Y/=q;Z/=q
 u=X*ux+Y*uy+Z*uz;v=X*vx+Y*vy+Z*vz;d=X*rx+Y*ry+Z*rz
}
let shade=star?.66+.42*d:p.inspection?.25+.85*Math.pow(Math.max(0,-.42*u-.32*v+.85*d),.7):.18+.93*Math.pow(Math.max(0,illum[0]*X+illum[1]*Y+illum[2]*Z),.65)
let idx=(j*n+i)*4,limb=25*(1-d)**3
data[idx]=R*shade*t+limb;data[idx+1]=Gc*shade*t+limb;data[idx+2]=B*shade*t+limb;data[idx+3]=Math.min(255,255*s*n*.27)}
b.putImageData(im,0,0);p.cache=key}
function rings(front){
if(!ring)return
for(let k=0;k<20;k++){
let R=r*(1.23+.036*k);if(k===13||k===14)continue
ctx.beginPath();let moving=false
for(let m=0;m<=120;m++){let t=m*Math.PI/60,h=R*Math.sin(t),l=R*Math.cos(t),u=l*Math.cos(az)-h*.9*Math.sin(az),v=l*Math.sin(az)+h*.9*Math.cos(az)
if((v*Math.cos(el)+h*.436*Math.sin(el)>0)!==front){moving=false;continue}
ctx[moving?'lineTo':'moveTo'](x+u,y+v*Math.sin(el)-h*.436*Math.cos(el));moving=true}
ctx.strokeStyle=k%3?'#d9bf9577':'#fff2daaa';ctx.lineWidth=Math.max(.7,.036*r);ctx.stroke()}}
rings(false);ctx.drawImage(p.surface,x-r,y-r,2*r,2*r);rings(true)
}
const nasa='https://science.nasa.gov/',messier=nasa+'mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/'
let records=[]
function entry(name,group,description,url,kind='rock'){records.push({name,group,description,url,kind})}
for(let [name,fact,kind] of [
['Sun','A G-type main-sequence star. Hydrogen fusion powers its core. The photosphere is a layer of plasma.','star'],
['Mercury','Smallest planet and closest to the Sun. Three rotations take two orbits.'],
['Venus','A dense carbon dioxide atmosphere and sulfuric acid clouds cover a hot rocky planet. Its rotation is retrograde.','gas'],
['Earth–Moon','Earth has liquid surface oceans. Its single natural satellite causes much of its tidal cycle. The simulation follows their combined barycenter.'],
['Mars','A cold desert world with two small moons, polar ice and the volcano Olympus Mons.'],
['Jupiter','Largest planet. Its Great Red Spot is a long-lived atmospheric vortex.','gas'],
['Saturn','Its rings contain mostly water ice. The planet has no solid surface to stand on.','gas'],
['Uranus','An ice giant rotating nearly on its side, with a faint ring system.','gas'],
['Neptune','An ice giant and the most distant major planet. Its moon Triton follows a retrograde orbit.','gas']])entry(name,'Solar System',fact,nasa+(name==='Sun'?'sun/':(name==='Earth–Moon'?'earth/':name.toLowerCase()+'/')),kind)
for(let [n,slug,d] of [['Asteroid belt','asteroids','Most known asteroids orbit between Mars and Jupiter. The dotted band samples 2.1–3.3 au.'],['Kuiper Belt','kuiper-belt','A trans-Neptunian population of icy bodies. The display samples roughly 30–55 au.'],['Oort Cloud','oort-cloud','Hypothesized distant reservoir of long-period comets. A spherical sample spans 5,000–100,000 au. Its boundaries and population are uncertain.']])entry(n,'Solar regions',d+' Dots represent the population statistically, without individual orbital solutions.',nasa+'solar-system/'+slug+'/facts/','field')
for(let pair of ['Moon|Earth’s tidally locked satellite. Dark maria are basaltic plains.','Phobos|Inner Martian moon with the large Stickney crater.','Deimos|Smaller, more distant of the two Martian moons.','Io|Volcanically active moon heated by tidal forces.','Europa|Icy Jovian moon with evidence of a subsurface ocean.','Ganymede|Largest moon in the Solar System, with an intrinsic magnetic field.','Callisto|Heavily cratered outer Galilean moon.','Titan|Saturnian moon with a dense nitrogen atmosphere and methane lakes.','Enceladus|Ejects water-rich plumes from its south polar region.','Mimas|Saturnian moon distinguished by Herschel crater.','Iapetus|Saturnian satellite with sharply contrasting bright and dark terrains.','Rhea|Second-largest satellite of Saturn.','Dione|Icy Saturnian satellite marked by bright fractured terrain.','Tethys|Saturnian moon with the Ithaca Chasma canyon.','Miranda|Uranian moon with striking fault scarps.','Ariel|Uranian moon crossed by canyons.','Oberon|Outermost of the five major Uranian moons.','Titania|Largest moon of Uranus.','Triton|Retrograde Neptunian moon with nitrogen ice.','Charon|Largest satellite of Pluto.']){let [n,d]=pair.split('|');entry(n,'Moons',d,n==='Moon'?nasa+'moon/':nasa+'solar-system/moons/')}
for(let pair of ['Ceres|Dwarf planet in the main asteroid belt, visited by Dawn.','Pluto|Kuiper Belt dwarf planet with nitrogen ice plains.','Haumea|Rapidly rotating, elongated dwarf planet with a ring.','Makemake|A Kuiper Belt dwarf planet discovered in 2005.','Eris|A distant dwarf planet with a moon named Dysnomia.','Vesta|Differentiated asteroid visited by Dawn.','Bennu|Carbon-rich asteroid sampled by OSIRIS-REx.','Ryugu|Near-Earth asteroid sampled by Hayabusa2.','Arrokoth|A contact binary explored by New Horizons.','Halley|Periodic comet with an orbital period near 76 years.','67P/Churyumov–Gerasimenko|Two-lobed comet studied by Rosetta.','Psyche|Metal-rich main-belt asteroid.','Dimorphos|Small satellite of Didymos impacted by NASA’s DART spacecraft.']){let [n,d]=pair.split('|');entry(n,'Small worlds',d,nasa+'solar-system/')}
for(let pair of ['Milky Way|Our barred spiral galaxy. The Solar System lies in the Orion Spur.','Large Magellanic Cloud|Satellite galaxy of the Milky Way, home to the Tarantula Nebula.','Small Magellanic Cloud|Nearby dwarf galaxy interacting with the Large Magellanic Cloud.','Local Group|Group including the Milky Way, Andromeda and Triangulum.','Virgo Cluster|Nearby rich galaxy cluster including M87.','Coma Cluster|Galaxy cluster in Coma Berenices.','Bullet Cluster|Merging clusters showing offsets between hot gas and lensing mass.','Sagittarius A*|Compact radio source associated with the Milky Way’s central supermassive black hole.','Proxima Centauri|The nearest known star beyond the Sun, a red dwarf.','Alpha Centauri A|Sun-like member of the nearby Alpha Centauri system.','Sirius|Bright binary star system with a white dwarf companion.','Betelgeuse|Red supergiant in Orion.','TRAPPIST-1|Ultracool dwarf with seven known rocky planets.','Horsehead Nebula|Dark dust cloud silhouetted against glowing gas in Orion.','Carina Nebula|Massive star-forming region in the Milky Way.']){let [n,d]=pair.split('|');if(d)entry(n,'Beyond the Sun',d,nasa+'universe/',/Centauri|Sirius|Betelgeuse|TRAPPIST/.test(n)?'star':'field')}
const common={1:'Crab Nebula',8:'Lagoon Nebula',13:'Great Hercules Cluster',16:'Eagle Nebula',17:'Omega Nebula',20:'Trifid Nebula',27:'Dumbbell Nebula',31:'Andromeda Galaxy',32:'Andromeda satellite',33:'Triangulum Galaxy',42:'Orion Nebula',44:'Beehive Cluster',45:'Pleiades',51:'Whirlpool Galaxy',57:'Ring Nebula',63:'Sunflower Galaxy',64:'Black Eye Galaxy',76:'Little Dumbbell Nebula',81:'Bode’s Galaxy',82:'Cigar Galaxy',87:'Virgo A',97:'Owl Nebula',101:'Pinwheel Galaxy',104:'Sombrero Galaxy'}
for(let i=1;i<=110;i++){
let type=[31,32,33,49,51,58,59,60,61,63,64,65,66,74,77,81,82,83,84,85,86,87,88,89,90,91,94,95,96,98,99,100,101,102,104,105,106,108,109,110].includes(i)?'Galaxy':[1,8,16,17,20,27,42,43,57,76,78,97].includes(i)?'Nebula':[6,7,11,18,21,23,25,26,29,34,35,36,37,38,39,41,44,45,46,47,48,50,52,67,93,103].includes(i)?'Open cluster':i===24?'Star cloud':i===40?'Double star':i===73?'Asterism':'Globular cluster'
let fact={'Galaxy':'A gravitationally bound system of stars, gas, dust and other matter.','Open cluster':'A relatively loose stellar group formed from a common molecular cloud.','Globular cluster':'A dense, approximately spherical collection of gravitationally bound stars.',Nebula:'A region of interstellar gas or dust.'}[type]||'A grouping identified in the night sky.'
if(i===31)fact='A Local Group spiral about 2.5 million light-years away. Its companions include M32 and M110.'
if(i===87)fact='A giant elliptical galaxy in Virgo with a relativistic jet and the black hole M87*.'
if(i===102)fact='Often identified with NGC 5866. The historical identification is disputed.'
entry('M'+i+(common[i]?' · '+common[i]:''),type,'Messier '+i+' · '+type+'. '+fact,messier,'field')}
const skyTable=[["Taurus",8.4,83.6329,22.0145],["Aquarius",6.5,323.3625,-0.8233],["Canes Venatici",6.2,205.5483,28.3773],["Scorpius",5.6,245.8967,-26.5257],["Serpens",5.6,229.6383,2.081],["Scorpius",4.2,265.025,-32.2167],["Scorpius",3.3,268.4633,-34.7928],["Sagittarius",4.6,270.9042,-24.3867],["Ophiuchus",7.7,259.7992,-18.5162],["Ophiuchus",6.6,254.2871,-4.0995],["Scutum",5.8,282.775,-6.2667],["Ophiuchus",6.7,251.8092,-1.9485],["Hercules",5.8,250.4217,36.4599],["Ophiuchus",7.6,264.4008,-3.2459],["Pegasus",6.2,322.4929,12.167],["Serpens",6.4,274.7,-13.8167],["Sagittarius",6,275.1083,-16.1767],["Sagittarius",7.5,274.975,-17.1333],["Ophiuchus",6.8,255.6571,-26.2679],["Sagittarius",6.3,270.5958,-23.03],["Sagittarius",6.5,271.15,-22.5],["Sagittarius",5.1,279.0996,-23.9047],["Sagittarius",5.5,269.2,-19.0167],["Sagittarius",2.5,274.25,-18.55],["Sagittarius",4.6,277.9,-19.25],["Scutum",8,281.3,-9.4],["Vulpecula",7.4,299.9013,22.7211],["Sagittarius",6.8,276.1371,-24.8698],["Cygnus",7.1,305.9833,38.5233],["Capricornus",7.2,325.0921,-23.1799],["Andromeda",3.4,10.6846,41.2692],["Andromeda",8.1,10.6742,40.8653],["Triangulum",5.7,23.4583,30.6602],["Perseus",5.5,40.525,42.7667],["Gemini",5.3,92.275,24.35],["Auriga",6.3,84.05,34.1344],["Auriga",6.2,88.075,32.5506],["Auriga",7.4,82.175,35.855],["Cygnus",4.6,322.925,48.4333],["Ursa Major",8.4,185.5521,58.0831],["Canis Major",4.5,101.5,-20.7667],["Orion",4,83.8221,-5.3911],["Orion",9,83.9,-5.2667],["Cancer",3.7,130.1,19.9833],["Taurus",1.6,56.85,24.1167],["Puppis",6,115.45,-14.8167],["Puppis",4.4,114.15,-14.5],["Hydra",5.5,123.425,-5.75],["Virgo",8.4,187.4446,8.0006],["Monoceros",5.9,105.8,-8.3333],["Canes Venatici",8.4,202.4696,47.1953],["Cassiopeia",7.3,351.05,61.5833],["Coma Berenices",7.6,198.2304,18.1682],["Sagittarius",7.6,283.7638,-30.4799],["Sagittarius",6.3,294.9987,-30.9647],["Lyra",8.3,289.1483,30.1835],["Lyra",8.8,283.3963,33.0292],["Virgo",9.7,189.4313,11.8181],["Virgo",9.6,190.5096,11.6469],["Virgo",8.8,190.915,11.5525],["Virgo",9.7,185.4787,4.4736],["Ophiuchus",6.5,255.3025,-30.1124],["Canes Venatici",8.6,198.9554,42.0292],["Coma Berenices",8.5,194.1821,21.6828],["Leo",9.3,169.7329,13.0922],["Leo",8.9,170.0625,12.9917],["Cancer",6.1,132.825,11.8167],["Hydra",7.8,189.8667,-26.7441],["Sagittarius",7.6,277.8462,-32.3481],["Sagittarius",7.9,280.8033,-32.2921],["Sagitta",8.2,298.4437,18.7792],["Aquarius",9.3,313.3654,-12.5373],["Aquarius",9,314.725,-12.6333],["Pisces",9.4,24.1742,15.7836],["Sagittarius",8.5,301.52,-21.9212],["Perseus",10.1,25.6,51.5753],["Cetus",8.9,40.6696,-0.0133],["Orion",8.3,86.6946,0.0139],["Lepus",7.7,81.0442,-24.5242],["Scorpius",7.3,244.26,-22.9761],["Ursa Major",6.9,148.8883,69.0653],["Ursa Major",8.4,148.9675,69.6797],["Hydra",7.6,204.2537,-29.8658],["Virgo",9.1,186.2654,12.8869],["Coma Berenices",9.1,186.35,18.1911],["Virgo",8.9,186.5487,12.9461],["Virgo",8.6,187.7058,12.3911],["Coma Berenices",9.6,187.9967,14.4206],["Virgo",9.8,188.9158,12.5564],["Virgo",9.5,189.2075,13.1628],["Coma Berenices",10.2,188.86,14.4964],["Hercules",6.4,259.2808,43.1359],["Puppis",6,116.15,-23.8667],["Canes Venatici",8.2,192.7212,41.1206],["Leo",9.7,160.9904,11.7039],["Leo",9.2,161.6904,11.82],["Ursa Major",9.9,168.6987,55.019],["Coma Berenices",10.1,183.4512,14.9005],["Coma Berenices",9.9,184.7067,14.4164],["Coma Berenices",9.3,185.7288,15.8225],["Ursa Major",7.9,210.8025,54.3492],["Draco",9.9,226.6229,55.7633],["Cassiopeia",7.4,23.3,60.7],["Virgo",8,189.9975,-11.6231],["Leo",9.3,161.9567,12.5817],["Canes Venatici",8.4,184.7396,47.3039],["Ophiuchus",7.9,248.1329,-13.0538],["Ursa Major",10,167.8792,55.6742],["Ursa Major",9.8,179.4,53.3744],["Andromeda",8.5,10.0921,41.6853]]
const mObjects=records.slice(-110)
mObjects.forEach((p,i)=>{[p.constellation,p.mag,p.ra,p.dec]=skyTable[i]})
function showWide(html){
dlg.classList.add('wide');$('article').innerHTML=html
if(!dlg.open)dlg.showModal()}
function catalog(){
showWide('<b>Our Universe</b><p>'+records.length+' entries · selected objects and structures</p><button id=finder>✧　Messier sky finder</button><select id=objectClass aria-label="Object category"><option value="">All objects</option><option value="hole">Black holes</option><option value="neutron">All neutron stars</option><option value="magnetar">Magnetars</option><option value="quasar">Quasars</option></select><input type=search id=find placeholder="Search Andromeda, galaxy, Titan, M31…" aria-label="Search catalog"><div id=results></div>')
function list(){let q=$('#find').value.toLowerCase()
$('#results').replaceChildren()
let category=$('#objectClass').value
for(let p of records)if((!category||p.compact===category||category==='neutron'&&['magnetar','pulsar'].includes(p.compact))&&[p.name,p.group,p.description,p.constellation].join(' ').toLowerCase().includes(q)){
let b=document.createElement('button');b.innerHTML=p.name+'<br><small>'+p.group+'</small>';b.onclick=()=>{if(solar()){selected=scope==="solar"?items.find(q=>q.name===p.name):null;viewDetails(selected||p);inspect(p.name,selected||p)}else inspect(p.name)};$('#results').append(b)}
if(!$('#results').childElementCount)$('#results').textContent='No matching catalog entries.'}
$('#objectClass').onchange=list;$('#find').oninput=list;$('#finder').onclick=skyFinder;list()}
function viewport(draw,click,initial=.2){
let v=$('#view'),b=v.getContext('2d'),a=initial,e=.15,zoom=1,hold,px=0,py=0,targetA=a,targetE=e,frame=0,lastTime=0
function paint(){
let w=v.clientWidth,h=v.clientHeight
v.width=w*devicePixelRatio;v.height=h*devicePixelRatio;b.scale(devicePixelRatio,devicePixelRatio)
b.fillStyle='#040714';b.fillRect(0,0,w,h);b.translate(px,py);draw(b,w,h,a,e,zoom,!!frame)}
function tick(now){
 if(!v.isConnected)return
 let k=1-Math.exp(-Math.max(1,now-lastTime)/36);lastTime=now
 a+=(targetA-a)*k;e+=(targetE-e)*k
 if(H(targetA-a,targetE-e)<.001){a=targetA;e=targetE;frame=0}
 else frame=requestAnimationFrame(tick)
 paint()
}
function refreshMap(){if(v.isConnected&&!frame)paint()}
window.addEventListener('mapready',refreshMap)
new MutationObserver((_,obs)=>{if(!v.isConnected){window.removeEventListener('mapready',refreshMap);obs.disconnect()}}).observe($('article'),{childList:true})
v.onauxclick=t=>t.preventDefault()
v.onpointerdown=t=>{
 if(t.button>1||hold)return
 t.preventDefault();hold=[t.clientX,t.clientY,a,e,px,py,t.button,t.pointerId];v.setPointerCapture(t.pointerId)}
v.onpointermove=t=>{
 if(!hold||hold[7]!==t.pointerId)return
 let u=t.clientX-hold[0],d=t.clientY-hold[1]
 if(hold[6]){px=hold[4]+u;py=hold[5]+d;paint();return}
 let scale=2.9/Math.max(240,Math.min(v.clientWidth,v.clientHeight))/zoom
 targetA=hold[2]+(click?u:-u)*scale
 targetE=Math.min(PI/2,Math.max(-PI/2,hold[3]+d*scale))
 if(!frame){lastTime=performance.now()-8;frame=requestAnimationFrame(tick)}}
v.onpointercancel=()=>hold=null
v.onpointerup=t=>{if(hold&&!hold[6]&&H(t.clientX-hold[0],t.clientY-hold[1])<5&&click)click(t.offsetX-px,t.offsetY-py);hold=null}
v.onwheel=t=>{t.preventDefault();zoom=Math.max(.65,Math.min(5,zoom*(t.deltaY>0?.85:1.16)));paint()}
$('#closer').onclick=()=>{zoom=Math.min(5,zoom*1.25);paint()}
$('#farther').onclick=()=>{zoom=Math.max(.65,zoom/1.25);paint()}
paint()}
const viewer='<canvas id=view></canvas><div class=row id=viewTools><button id=backList>← Catalog</button><button id=farther>−</button><button id=closer>＋</button><small>Drag to look around · Scroll to zoom</small></div>'
function skyFinder(){
showWide('<b>Messier sky finder</b><p>Equatorial directions · select a marker. Sizes indicate approximate apparent brightness. North is up and east is left.</p>'+viewer+'<small id=pointing></small>')
$('#backList').onclick=catalog
let hits=[]
viewport((b,w,h,a,e,z)=>{
hits=[];let f=Math.min(w,h)*.46*z
for(let p of mObjects){
let l=p.ra*PI/180-a,d=p.dec*PI/180,r=sin(d)*sin(e)+cos(d)*cos(l)*cos(e)
if(r<=0)continue
let x=w/2-f*cos(d)*sin(l)/r,y=h/2-f*(sin(d)*cos(e)-cos(d)*cos(l)*sin(e))/r
if(x<0||x>w||y<0||y>h)continue
hits.push([p,x,y]);b.fillStyle=p.group==='Galaxy'?'#ffbd86':'#83defc'
b.beginPath();b.arc(x,y,Math.max(2,7-p.mag*.46),0,T);b.fill()
if(z>1.6||p.mag<7){b.font='12px Arial';b.fillText(p.name.split(' ')[0],x+7,y)}}
$('#pointing').textContent='RA '+((a*180/PI%360+360)%360).toFixed(2)+'° · Dec '+(e*180/PI).toFixed(2)+'° · '+hits.length+' in view · orange galaxies, blue other objects'
},(x,y)=>{let hit=hits.map(([p,u,v])=>[H(x-u,y-v),p]).sort((a,b)=>a[0]-b[0])[0];if(hit&&hit[0]<16)inspect(hit[1].name)},.45)}
function inspect(name,body){
let p=records.find(q=>q.name===name)||(body?.description?body:null)||{name,group:'Sandbox',description:'Illustrative '+(body?.type||'object')+' in the current simulation.',kind:body?.type==='Star'?'star':'rock'}
let source=p.url?'<a target="_blank" href="'+p.url+'">Source ↗</a>':''
if(p.constellation)source+=' · <a target="_blank" href="https://en.wikipedia.org/wiki/List_of_Messier_objects">Position table ↗</a> · <a target="_blank" href="https://simbad.cds.unistra.fr/simbad/sim-id?Ident=M'+(mObjects.indexOf(p)+1)+'">SIMBAD ↗</a>'
showWide('<b>'+name+'</b><p style="white-space:pre-line">'+p.description+'</p>'+(p.constellation?'<p>'+p.constellation+' · Approx. RA '+p.ra+'° · Dec '+p.dec+'° · Apparent magnitude '+p.mag+'</p>':'')+viewer+'<small id=caption></small><p>'+source+'</p>')
$('#backList').onclick=catalog
if(p.compact){
 $('#caption').textContent='Artist’s model. Size, orientation, brightness, disks, fields and jets are illustrative.'
 if(solar()){
 let locate=document.createElement('button')
 locate.textContent='Locate in observable universe'
 locate.onclick=()=>{dlg.close();shiftScope('horizon');let target=atlasPoints.find(q=>q.name===p.name);$('#focus').value=target.name;selectMarker(target);$('aside').classList.remove('open')}
 $('#caption').before(locate)
 }
 viewport((b,w,h,a,e,z)=>drawEngine(b,p,w/2,h/2,Math.min(w,h)*.31*z,a,e),null,.4);return
}
let planet=elements.find(row=>row[0]===name)
let sphere=(body?.color?{...body,surface:null,cache:null}:body?.planets||body?.host?{name,type:body.host?"Planet":"Star",color:body.host?"#74b1e5":"#ffaf68"}:null)||items.find(q=>q.name===name)||(planet?{name,color:planet[8],type:'Planet'}:null)||{name,color:p.kind==='star'?'#ffad42':'#a6a5aa',type:p.kind==='star'?'Star':'Moon'}
sphere={...sphere,inspection:true,cache:null,surface:null}
let surface=surfaceKey(sphere)
$('#caption').innerHTML=surface?mapCredit(surface):'Procedural illustration · no measured surface data'
if(name==='Venus'){
 let toggle=document.createElement('button')
 toggle.textContent='Show radar surface'
 toggle.onclick=()=>{sphere.layerMap=sphere.layerMap==='venus_surface'?'venus_atmosphere':'venus_surface';toggle.textContent=sphere.layerMap==='venus_surface'?'Show atmosphere':'Show radar surface';window.dispatchEvent(new Event('mapready'))}
 $('#caption').before(toggle)
}
let field=p.kind==='field'||p.sourceZ||body?.region||body?.simulated
if(field){
 $('#caption').textContent='Illustrative 3D distribution · structure and orientation are simulated'
 viewport(fieldView(name,p.group),null,.4)
}else viewport((b,w,h,a,e,z,moving)=>globe(b,sphere,w/2,h/2,Math.min(w,h)*(name==='Saturn'?.24:.38)*z,a,e,moving))
}
function fieldView(name,group){
 let rand=rng([...name].reduce((s,c)=>s*31+c.charCodeAt(0)|0,73))
 let disk=/galaxy|milky way|nucleus|Sagittarius A/i.test(group+' '+name),belt=/belt/i.test(name),jet=/GRB|nucleus/.test(name+' '+group),cloud=/nebula|magellanic/i.test(name+' '+group)
 let points=[]
 for(let i=0;i<7200;i++){
 let r=belt?.66+.31*rand():rand()**(disk?.85:.68),a=T*rand(),z=2*rand()-1
 if(disk&&i%3)a=3.9*r+PI*(i%2)+.48*(rand()+rand()-1)
 let h=disk||belt?r:r*Math.sqrt(1-z*z)
 let x=h*cos(a),y=h*sin(a),l=disk||belt?z*(belt?.06:.045+.15*(1-r)**6):r*z
 if(cloud){x+=.21*sin(6*l);y+=.25*cos(x*7)}
 if(jet&&i%2){l=z;x*=.09;y*=.09}
 points.push([x,y,l,rand()**6,cloud?sin(x*5+y*3)>0:disk?r>.42:i%3])
 }
 return (b,w,h,a,e,zoom)=>{
 let R=Math.min(w,h)*.43*zoom,ca=cos(a),sa=sin(a),ce=cos(e),se=sin(e)
 b.save();b.globalCompositeOperation='lighter'
 for(let [x,y,z,p,blue] of points){
 let t=x*sa+y*ca,d=t*ce+z*se,k=R/(1-.28*d),u=w/2+k*(x*ca-y*sa),v=h/2+k*(t*se-z*ce)
 let size=(.8+p*1.7)*k/R*Math.sqrt(zoom)
 b.fillStyle=blue?'#80bdff':cloud?'#fc619b':'#ffcf91'
 b.globalAlpha=(.12+.68*p)*(.74+.24*d);b.fillRect(u,v,size,size)
 if(cloud||p>.65){b.globalAlpha=cloud?.024:.055;b.beginPath();b.arc(u,v,cloud?k*.061:size*3,0,T);b.fill()}
 }
 b.restore()
 }}

