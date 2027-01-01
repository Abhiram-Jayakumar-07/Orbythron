// JPL approximate positions, Table 1 (J2000); DE440 system GM in km³/s².
const AUkm=149597870.7,daySec=86400,solarScale=14,solarStep=1/8
const elements=[
['Mercury',22031.868551,.38709927,.20563593,7.00497902,252.2503235,77.45779628,48.33076593,'#c2afa1',4],
['Venus',324858.592,.72333566,.00677672,3.39467605,181.9790995,131.60246718,76.67984255,'#ffca87',6],
['Earth–Moon',403503.235625,1.00000261,.01671123,-.00001531,100.46457166,102.93768193,0,'#45b9ff',6],
['Mars',42828.375816,1.52371034,.0933941,1.84969142,-4.55343205,-23.94362959,49.55953891,'#ff7754',5],
['Jupiter',126712764.1,5.202887,.04838624,1.30439695,34.39644051,14.72847983,100.47390909,'#edb688',14],
['Saturn',37940584.8418,9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448,'#eecf96',12],
['Uranus',5794556.4,19.18916464,.04725744,.77263783,313.23810451,170.9542763,74.01692503,'#85e5ed',9],
['Neptune',6836527.10058,30.06992276,.00859048,1.77004347,-55.12002969,44.96476227,131.78422574,'#648aff',9]]
const solar=()=>universeMode
let baseline,carry=0
function initSolar(){
let sun=make('Star',0,0,0,0,'Sun',12);sun.mu=132712440041.27942
sun.pos=[0,0,0];sun.vel=[0,0,0]
for(let [name,mu,a,e,I,L,P,N,color,size] of elements){
let p=make('Planet',0,0,0,0,name,size,color);p.mu=mu
let [i,w,n,m]=[I,P-N,N,L-P].map(v=>v*Math.PI/180)
let E=m;for(let k=0;k<12;k++)E-=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E))
let b=Math.sqrt(1-e*e),rate=Math.sqrt((sun.mu+mu)/(a*AUkm)**3)/(1-e*Math.cos(E))
function rot(x,y){
let u=x*Math.cos(w)-y*Math.sin(w),v=y*Math.cos(w)+x*Math.sin(w)
return [u*Math.cos(n)-v*Math.sin(n)*Math.cos(i),u*Math.sin(n)+v*Math.cos(n)*Math.cos(i),v*Math.sin(i)]}
function ellipse(t){return rot(a*(Math.cos(t)-e),a*b*Math.sin(t))}
p.pos=ellipse(E).map(x=>x*AUkm)
p.vel=rot(-a*AUkm*Math.sin(E)*rate,a*AUkm*b*Math.cos(E)*rate)
p.reference=Array.from({length:361},(_,j)=>ellipse(j*Math.PI/180).map(x=>x*solarScale))
}
let total=items.reduce((v,p)=>v+p.mu,0)
for(let key of ['pos','vel'])for(let j=0;j<3;j++){
let offset=items.reduce((v,p)=>v+p.mu*p[key][j],0)/total
for(let p of items)p[key][j]-=offset}
target.innerHTML=['Overview',...items.map(p=>p.name)].map(n=>'<option>'+n+'</option>').join('')
if(M()===2)transformMomenta(true)
edited=M()!==0||ratio('G')!==1||!grav.checked;carry=0;solarGravity();baseline=energy();mapSolar()
}
function solarGravity(){
for(let p of items)p.acc=[0,0,0]
if(!grav.checked)return
for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
let p=items[i],q=items[j],d=q.pos.map((x,k)=>x-p.pos[k]),r=Math.hypot(...d)
if(!r){pause(false);hint.hidden=false;hint.textContent='Coincident point masses. Reset the Solar System.';return false}
for(let k=0;k<3;k++){let f=ratio("G")*d[k]/(r*r*r);p.acc[k]+=q.mu*f;q.acc[k]-=p.mu*f}
if(M()===3&&i===0){
let v=q.vel.map((x,k)=>x-p.vel[k]),mu=p.mu*ratio('G'),h=mu/(r**3*(299792.458*ratio('c'))**2),dot=d.reduce((s,x,k)=>s+x*v[k],0)
for(let k=0;k<3;k++)q.acc[k]+=h*((4*mu/r-Math.hypot(...v)**2)*d[k]+4*dot*v[k])
}
}}
function energy(){
let E=0
items.forEach((p,i)=>{E+=.5*p.mu*Math.hypot(...p.vel)**2
for(let j=0;j<i;j++)E-=ratio("G")*p.mu*items[j].mu/Math.hypot(...p.pos.map((x,k)=>x-items[j].pos[k]))})
return E}
function advanceSolar(days){
carry+=days
while(carry>=solarStep){
const h=daySec*solarStep/4
for(let n=0;n<4;n++){
 for(let p of items){
  for(let k=0;k<3;k++)p.vel[k]+=.5*h*p.acc[k]
  const v=velocity(p)
  for(let k=0;k<3;k++)p.pos[k]+=v[k]*h
 }
 if(solarGravity()===false){carry=0;mapSolar();return}
 const half=M()===3?items.map(p=>p.vel.slice()):null
 for(let p of items)for(let k=0;k<3;k++)p.vel[k]+=.5*h*p.acc[k]
 if(half){
  solarGravity()
  items.forEach((p,i)=>{for(let k=0;k<3;k++)p.vel[k]=half[i][k]+.5*h*p.acc[k]})
  solarGravity()
 }
}
time+=solarStep;carry-=solarStep}
mapSolar()}
function mapSolar(){
for(let p of items)[p.x,p.y,p.Z]=scaled(p.pos.map((x,k)=>solarScale*(x-items[0].pos[k])/AUkm))}
function velocity(p){
let gamma=M()===2?Math.hypot(1,Math.hypot(...p.vel)/(299792.458*ratio('c'))):1
return p.vel.map(x=>x/gamma)}
function solarStats(p){
let sun=items[0],relative=key=>Math.hypot(...p[key].map((x,k)=>x-sun[key][k]))
return '<b>'+p.name+'</b><br>Sun distance '+(relative('pos')/AUkm).toFixed(6)+' au<br>Sun-relative speed '+Math.hypot(...velocity(p).map((x,i)=>x-velocity(sun)[i])).toFixed(4)+' km/s<br>Net |g| '+(1000*Math.hypot(...p.acc)).toExponential(5)+' m/s²<br>GM '+(p.mu*ratio('G')).toPrecision(9)+' km³/s²'}
function exportSolar(){
let rows=['JD_TDB,model,modified,gravity,G_ratio,c_ratio,body,scaled_GM_km3_s2,x_km,y_km,z_km,vx_km_s,vy_km_s,vz_km_s,ax_km_s2,ay_km_s2,az_km_s2',...items.map(p=>[2451545+time,mode.value,edited,grav.checked,ratio('G'),ratio('c'),p.name,p.mu*ratio('G'),...p.pos,...velocity(p),...p.acc].join(','))]
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download='orbythron-barycentric-J2000-'+time+'d.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
