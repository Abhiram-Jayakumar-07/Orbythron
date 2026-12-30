const mappedBodies={Sun:'sun',Mercury:'mercury',Venus:'venus_atmosphere','Earth–Moon':'earth_daymap',Earth:'earth_daymap',Mars:'mars',Jupiter:'jupiter',Saturn:'saturn',Uranus:'uranus',Neptune:'neptune',Moon:'moon'}
const stellarMaps=new Set('ariel bennu callisto ceres charon deimos dione enceladus eris europa ganymede haumea iapetus io mimas miranda oberon phobos pluto rhea tethys titan titania triton umbriel vesta'.split(' '))
const textures=new Map()
function surfaceKey(p){
 let key=p.name.toLowerCase()
 return p.layerMap||mappedBodies[p.name]||(stellarMaps.has(key)?key:null)
}
function pixelsFor(key){
 if(!key)return
 if(!textures.has(key)){
 let image=new Image()
 textures.set(key,null)
 image.onload=()=>{
 let a=document.createElement('canvas'),ctx=a.getContext('2d')
 a.width=image.width;a.height=image.height;ctx.drawImage(image,0,0)
 textures.set(key,{w:a.width,h:a.height,data:ctx.getImageData(0,0,a.width,a.height).data})
 window.dispatchEvent(new Event('mapready'))
 }
 image.src='maps/'+key+(stellarMaps.has(key)?'.png':'.jpg')
 }
 return textures.get(key)
}
function mapIndex(map,u,v){
 return 4*((Math.floor(u*map.w)%map.w)+Math.min(map.h-1,Math.max(0,Math.floor(v*map.h)))*map.w)
}
function mapCredit(key){
 return stellarMaps.has(key)?'Map via <a href="https://github.com/Stellarium/stellarium/tree/master/textures" target="_blank">Stellarium</a> · <a href="maps/Stellarium-credits.txt" target="_blank">Authors and licenses §4.3</a> · <a href="maps/'+key+'.png" target="_blank">Original map</a>'+(key==='iapetus'?' · <a href="maps/GPL-2.txt">GPL v2+</a>':'')+' · Coverage may include inferred terrain.':'Maps by <a href="https://www.solarsystemscope.com/textures/" target="_blank">Solar System Scope</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a> · Projected and shaded in 3D.'
}
// Small atlas models use the same camera basis as the position map.
const atlasModels=new WeakMap()
function renderSource(p,x,y,r,color,flightBasis){
if(p.compact)return drawEngine(g,p,x,y,r,flightBasis?bearing:cam.a,flightBasis?elevation:cam.e)
 let model=atlasModels.get(p)
 if(!model){
 let seed=[...p.name].reduce((n,ch)=>n*31+ch.charCodeAt(0)|0,17),random=rng(seed)
 model={name:p.name,type:'Star',color,tilt:random()*PI,spin:random()*T}
 atlasModels.set(p,model)
 }
 let a=flightBasis?bearing:cam.a,e=flightBasis?elevation:cam.e
 if(p.planets||p.origin){
 globe(g,model,x,y,r,a+model.spin,e,!!motion)
 return
 }
 let disk=/galaxy|nucleus|milky way/i.test(p.group+' '+p.name)&&! /galaxy cluster/i.test(p.group)
 if(!model.points){
 let random=rng(1+Math.floor(model.spin*99999)),ct=cos(model.tilt),st=sin(model.tilt)
 model.points=Array.from({length:520},(_,j)=>{
 let radius=random()**.86,angle=disk?radius*5+PI*(j%2)+random()*.68:random()*T
 let z=random()*2-1,h=disk?radius:radius*Math.sqrt(1-z*z)
 let u=h*cos(angle),v=h*sin(angle),l=disk?z*.075:radius*z
 return [u,v*ct-l*st,v*st+l*ct,random()]
 })
 }
 let ca=cos(a+model.spin),sa=sin(a+model.spin),ce=cos(e),se=sin(e)
 g.save();g.globalCompositeOperation='lighter'
 let total=Math.min(520,Math.ceil(r*15))
 for(let j=0;j<total;j++){
 let [u,v,l,k]=model.points[j],h=u*sa+v*ca,d=h*ce+l*se,f=r/(1-.24*d)
 g.fillStyle=disk&&j%4===0?'#ffcf93':color
 g.globalAlpha=(.12+k*.54)*(.75+.2*d)
 let s=.65+k*Math.min(1.6,r*.05)
 g.fillRect(x+(u*ca-v*sa)*f,y+(h*se-l*ce)*f,s,s)
 }
 g.restore()
 glow(x,y,Math.max(2,r*.55),disk?'#ffcf99ed':color+'dd')
}
