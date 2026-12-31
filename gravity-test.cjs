const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(__dirname+'/app.js','utf8')
const slice=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b,code.indexOf(a)))
eval(`
let items=[],time=0,mode={selectedIndex:0},grav={checked:true},strong={},weak={},em={},expand={},C={G:1},hint={},solar=()=>false,scene={},scenario=()=>0,cosmo=()=>false
let G=()=>16*C.G,light=()=>210,M=()=>mode.selectedIndex,H=Math.hypot,{sin,cos}=Math
const spinTime=()=>time; const pause=()=>{throw Error('unexpected pause')}
`+slice('const types=','Object.assign(types')+slice('function make','function insert')+slice('function nuclear','function resize')+`
function pair(r,v){items=[];make('Star',0,0);make('Planet',r,0,0,v)}
function energy(){let [a,b]=items;return items.reduce((s,p)=>s+(p.u*p.u+p.v*p.v+p.w*p.w)/(2*p.m),0)-G()*a.m*b.m/H(a.x-b.x,a.y-b.y,a.Z-b.Z,2)}
pair(100,40);kick(0);let original=items[1].ax;assert(original<0)
C.G=2;kick(0);assert.equal(items[1].ax,2*original)
grav.checked=false;integrate(.1);assert(Math.abs(items[1].y-4)<1e-10);assert.equal(items[1].x,100)
grav.checked=true;C.G=1
pair(100,40);let start=energy()
for(let i=0;i<1000;i++)integrate(.1)
let drift=Math.abs(energy()/start-1);console.log('orbit relative energy change',drift);assert(drift<1e-7)
assert(Math.abs(items[0].u+items[1].u)<1e-10)
pair(30,0);start=energy();for(let j=0;j<12;j++)integrate(.1)
let error=Math.abs(energy()/start-1);console.log('radial pass relative energy change',error);assert(error<.003)
mode.selectedIndex=3
function order(reverse){pair(160,31);make('Star',450,100,0,-4);if(reverse)items.reverse();integrate(.2);return items.find(p=>p.type==='Planet').v}
assert(Math.abs(order(true)-order(false))<1e-10)
pair(1,0);kick(0);assert(pnLimit)
console.log('passed')
`)
