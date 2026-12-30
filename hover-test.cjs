const fs=require('fs'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/'+name+'.js','utf8')
const flight=read('flight')
let events={},tip,selects=[],names={replaceWith(){}},$=()=>names,Option=class{},window={addEventListener(){}},document={body:{append(el){tip=el}},createElement(){return {style:{},setAttribute(){},add(){},replaceWith(){},offsetWidth:90}}}
names.replaceWith=s=>selects.push(s)
let c={addEventListener(k,f){events[k]=f}},W=1200,L=800,dlg={},pointer=null,scope='solar',yaw=0,pitch=0,H=Math.hypot,{cos,sin}=Math
let solar=()=>true,isWide=()=>scope!=='solar',flightMode=()=>false
let solarHits=[{x:100,y:200,p:{name:'Mars',sr:50}},{x:400,y:300,p:{name:'Saturn',sr:60}}],hits=[]
eval(read('labels')+flight.slice(flight.indexOf('function intersectsGalaxy'))+`
installLabels()
selects[0].value='hover';selects[0].onchange()
function move(x,y,name){
 events.pointermove({clientX:x,clientY:y,pointerType:'mouse'})
 assert.equal(tip.hidden?'':tip.textContent,name)
}
move(150,200,'Mars');move(100,250,'Mars');move(100,140,'')
move(515,300,'Saturn');move(400,390,'')
solarHits.push({x:110,y:201,p:{name:'Moon',sr:15}})
move(100,200,'Moon')
solarHits.pop();hoverLabel();assert.equal(tip.textContent,'Mars')
events.pointerleave();assert(tip.hidden)
scope='near';hits=[{x:200,y:200,r:40,p:{name:'Star'}}]
move(240,200,'Star');move(245,200,'')
selects[1].value='off';selects[1].onchange();assert.equal(selects[0].value,'off')
move(200,200,'')
assert(intersectsGalaxy([0,0,100],[.63,0,-1]))
assert(intersectsGalaxy([100,0,4],[-1,0,0]))
assert(!intersectsGalaxy([100,0,8],[-1,0,0]))
assert(!intersectsGalaxy([0,0,100],[0,0,1]))
console.log('Hover checks passed')
`)
