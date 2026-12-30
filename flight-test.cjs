const fs=require('node:fs'),assert=require('node:assert/strict')
let devicePixelRatio
const read=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')
let app=read('app'),sky=read('universe'),flight=read('flight')
let innerWidth=1531,innerHeight=777,c={style:{}},W,L,transform,g={setTransform(...m){transform=m},measureText(s){return {width:s.length*7}},fillText(){}}
let hits=[],scope='flight',flightMode=()=>true,insideDisk=()=>true,diskTarget={name:'M99'},opened
let showEntry=p=>opened=p.name,document={createElement:()=>({setAttribute(){},add(){}})},Option=class{},$=()=>({prepend(){}})
eval(app.slice(app.indexOf('function resize()'),app.indexOf("stars=document.createElement"))+'}\n'+sky.slice(sky.indexOf('function distanceHit'),sky.indexOf('function pickSolar'))+`
for(devicePixelRatio of [1,1.25,1.5,2]){
 resize()
 assert.equal(c.style.width,'1531px');assert.equal(c.style.height,'777px')
 for(let name of ['GRB 130606A','GRB 210420B','Proxima Centauri']){
 let p={name},x=1180,y=187,size=1.3,Y=y-29,txt=name,ww=50
 hits=[{p:diskTarget,x:x+10,y,r:110,extended:true}]
 `+flight.slice(flight.indexOf('hits.push({x,y,p,r:Math.max'),flight.indexOf('if(!(labelMode'))+flight.slice(flight.indexOf('g.fillText(txt,x,Y)'),flight.indexOf('used.push([x,y,ww])'))+`
 let px=x*transform[0]*parseFloat(c.style.width)/c.width
 for(let [u,v] of [[px,y],[px+11,y],[px+49,Y-5],[px,Y+6]]){pickSky(u,v);assert.equal(opened,name)}
 pickSky(x+80,y);assert.equal(opened,'M99')
 }
}
console.log('Flight marker and label checks passed at 4 display scales')
`)
