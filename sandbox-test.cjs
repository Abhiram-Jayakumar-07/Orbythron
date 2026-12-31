// Exercise production simulation functions with minimal control stubs.
const assert=require('node:assert/strict'),fs=require('node:fs')
const src=fs.readFileSync(__dirname+'/app.js','utf8')
function part(start,end,code=src){
 const a=code.indexOf(start),b=code.indexOf(end,a)
 assert(a>=0&&b>a,start);return code.slice(a,b)
}
const flight=fs.readFileSync(__dirname+'/flight.js','utf8')
eval(`
let items=[],mode={},scene={},grav={},em={},weak={},strong={},vacuum={},expand={},hint={},cosmic={},play={},step={},removeBody={},target={},reset={},info={}
let solar=()=>false,document={body:{classList:{toggle(){}}}},$=()=>({classList:{remove(){}}})
let grab=null,innerWidth=1200,clearSelection=()=>{selected=null},time,run,A,elapsed,yaw,pitch,motion,chosen,sample,selected,pending,dx,dy,z
const {sin,cos}=Math,H=Math.hypot,PI=Math.PI,T=2*PI
`+part('const types=','const ids=')+part('const M=','function format')+part('const spinControl=', 'const target=')+part('function restart','function resize')+part('function deleteSelected','const removeControl=')+part('function pause','minus.onclick')+part('function rotate(','function project')+part('function curvatureAt','function renderFrameGrid')+part('function smoothOrbit','function draw(now)')+part('function rotateFlight','function focal',flight)+`
let near=(x,y,tol=1e-8)=>assert(Math.abs(x-y)<tol,x+' vs '+y)
const total=k=>items.reduce((s,p)=>s+p[k],0)
function clear(m=0){
 mode.selectedIndex=m;scene.selectedIndex=3;restart();pause(true)
 for(let o of [grav,em,strong,weak,expand,vacuum])o.checked=false
 C={...defaults}
}
for(let m=0;m<6;m++)for(let s=0;s<6;s++){
 clear(m);scene.selectedIndex=s;grav.checked=em.checked=strong.checked=vacuum.checked=expand.checked=true
 restart();let count=items.length;integrate(.2);near(time,.2);assert.equal(items.length,count);assert(run)
 for(let p of items)assert(Number.isFinite(p.x+p.y+p.Z+p.u+p.v+p.w))
}
console.log('36 preset/model combinations')
for(let type of [...Object.keys(types),'Hydrogen']){
 clear();insert(type,1,2,3,4);if(types[type]?.[0]===0){
  let ray=items[0];near(H(ray.u,ray.v,ray.w)/mass(ray),light())
  grav.checked=true;make('Planet',50,0);integrate(.1)
  near(H(ray.x-1,ray.y-2,ray.Z),light()*.1)
 }else{near(total('u'),total('m')*3);near(total('v'),total('m')*4)}
 selected=items[0];deleteSelected();assert(!items.some(p=>p.partner))
}
clear();play.onclick();assert(!run);step.onclick();near(time,.1);assert(!run);reset.onclick();near(time,0)
for(let m of [0,1,2,3,4,5]){
 clear(m);let p=make('Planet',1,2,3,4);p.w=5;integrate(.5)
 near(p.Z,2.5/mass(p));near(p.x,1+1.5/mass(p))
}
clear(2);let fast=make('Electron',0,0,1e6,0);assert(fast.u/mass(fast)<light())
clear();em.checked=true;let a=make('Proton',0,0),b=make('Electron',10,0)
kick(0);let f=a.du;assert(f>0);near(f,-b.du);assert(safeStep(.01)<.01)
C['e⁻ charge magnitude']*=2;kick(0);near(a.du,4*f);b.q=1;kick(0);assert(a.du<0)
for(let type of ['Up quark','Neutron']){
 clear();strong.checked=true;let p=make(type,0,0),q=make(type,12,0)
 kick(0);assert(p.du<0);q.x=90;kick(0);assert(p.du>0);near(p.du,-q.du)
}
clear();weak.checked=true;make('Neutron',0,0,3,2);integrate(8.1)
assert.equal(items.length,2);near(total('q'),0);near(total('u'),6);near(total('v'),4)
clear();em.checked=true;insert('Hydrogen',0,0,4,7);let v0=total('v')
mode.selectedIndex=4;sync();assert(bound(items[1]));integrate(.4);near(total('v'),v0);near(items[0].y,2.8)
near(bohr(),55);C['ℏ']*=2;near(bohr(),220);em.checked=false;sync();near(total('v'),v0);near(items[1].x-items[0].x,85)
clear(5);expand.checked=vacuum.checked=true;near(rates().h,1);assert(rates().acc>0)
let p=make('Planet',10,0,0,3);integrate(1);near(p.x,10*A);near(p.v*A,3);assert(A>1)
vacuum.checked=false;assert(rates().acc<0);expand.checked=false;let a0=A;integrate(.5);near(A,a0)
let scope='solar',cam={a:0,e:0},flightMode=()=>false,isWide=()=>false,W=1000,L=800
for(let wide of [false,true]){
 isWide=()=>wide;motion={scope,camera:cam,base:[0,0,0,0],last:0,u:0,v:0,x:50,y:50}
 smoothOrbit(1000);assert((wide?cam.a:yaw)>0&&(wide?cam.e:pitch)<0)
}
let bearing,elevation,focal=()=>100
rotateFlight({x:20,y:20},[0,0,0,0]);assert(bearing<0&&elevation<0)
let xyz=invert(...rotate(2,5,7));xyz.forEach((n,i)=>near(n,[2,5,7][i]))
clear(2);assert(launchMatter('Electron',0,0,8,60,80,10))
near(items[0].w/mass(items[0]),10);near(items[0].u/mass(items[0]),60)
assert(!launchMatter('Planet',0,0,0,light(),0,0));assert.equal(items.length,1)
clear(3);grav.checked=true;let star=make('Star',0,0),probe=make('Planet',160,0,0,30)
kick(0);assert(probe.pn>0&&probe.ax<0);near(probe.newton+probe.ax,probe.pn)
near(curvatureAt(star,80)/curvatureAt(star,160),64)
let pn=probe.pn;C.c*=2;kick(0);near(probe.pn,pn/4)
grav.checked=false;kick(0);near(probe.ax,0);near(probe.pn,0)
clear();weak.checked=strong.checked=true;make('Neutron',0,0);make('Proton',33,0);integrate(8.2);assert.equal(items.length,2)
clear(4);em.checked=grav.checked=true;insert('Hydrogen',0,0,0,0);make('Star',500,0);integrate(.2)
near(total('u'),0);near(items[0].u/items[0].m,items[1].u/items[1].m)
clear(5);expand.checked=true;C.G=0;integrate(1);near(A,1)
function perihelion(m){
 clear(m);grav.checked=true
 let s=make('Star',0,0),p=make('Asteroid',400,0,0,22)
 let prev=0
 for(let i=0;i<25000;i++){
 tick(.01)
 let x=p.x-s.x,y=p.y-s.y,radial=x*(p.u/p.m-s.u/s.m)+y*(p.v/p.m-s.v/s.m)
 if(prev<0&&radial>=0)return Math.atan2(y,x)
 prev=radial
 }
 throw Error('No return to periapsis')
}
let advance=perihelion(3)-perihelion(0),prediction=6*PI*(16*10000/(400*22*210))**2
console.log('Excess periapsis advance, measured vs leading-order radians',advance,prediction)
assert(Math.abs(advance/prediction-1)<.15)
console.log('sandbox checks passed')
`)
