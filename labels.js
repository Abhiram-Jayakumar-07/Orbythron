// Share the display mode across the sandbox, Solar System and atlas.
let labelMode='on',hoverPoint=null
let hoverTip
function installLabels(){
 hoverTip=document.createElement('div')
 hoverTip.hidden=true
 hoverTip.style.cssText='position:fixed;left:0;top:0;pointer-events:none;z-index:20;color:white;background:#0b1024f5;border:1px solid #a699ed99;border-radius:8px;padding:6px 11px;font:500 14px/18px system-ui;white-space:nowrap;max-width:96vw;overflow:hidden;text-overflow:ellipsis'
 document.body.append(hoverTip)
 const controls=[names,$('#skyNames')].map(input=>{
 const select=document.createElement('select')
 select.id=input.id+'Mode';select.setAttribute('aria-label','Body labels')
 select.style.cssText='width:104px;margin-left:auto;padding:6px 10px'
 for(let mode of ['Off','Hover','On'])select.add(new Option(mode,mode.toLowerCase()))
 select.value=labelMode
 input.replaceWith(select)
 select.onchange=()=>{
 labelMode=select.value
 for(let other of controls)other.value=labelMode
 hoverLabel()
 }
 return select
 })
 function clear(){hoverPoint=null;hoverTip.hidden=true}
 function track(e){
 if(e.pointerType==='touch'||e.buttons||labelMode!=='hover'){clear();return}
 hoverPoint=[e.clientX,e.clientY]
 hoverLabel()
 }
 for(let event of ['pointerenter','pointermove','pointerup'])c.addEventListener(event,track)
 for(let event of ['pointerleave','pointercancel','pointerdown'])c.addEventListener(event,clear)
 window.addEventListener('blur',clear)
}
function hoverName(x,y){
 let best=Infinity,title=''
 function test(u,v,r,name,extra=0){
 let d=H(x-u,y-v)
 if(d>r)return
 let score=d+extra
 if(score<best){best=score;title=name}
 }
 if(isWide()){
 for(let hit of hits){
 if(hit.w)continue
 let r=hit.r|| (scope==='history'?5:10)
 test(hit.x,hit.y,r+Math.min(6,r*.1),hit.p.name)
 }
 if(!title&&flightMode()&&insideDisk(x,y))title=diskTarget.name
 }else if(solar()){
 // Bodies are painted from back to front. Prefer the top visible surface.
 for(let i=solarHits.length-1;i>=0;i--){
 let hit=solarHits[i]
 if(hit.w)continue
 if(hit.p){
 let d=H(x-hit.x,y-hit.y)
 if(d<=hit.p.sr||hit.p.name==='Saturn'&&onRing(x-hit.x,y-hit.y,hit.p.sr))return hit.p.name
 test(hit.x,hit.y,Math.max(7,hit.p.sr+2),hit.p.name)
 }else test(hit.x,hit.y,hit.r+2,hit.region,10000)
 }
 }else for(let p of items)if(p.sr)test(p.sx,p.sy,p.sr+4,p.name)
 return title
}
function onRing(x,y,r){
 // Invert the projected ring plane used by globe(). Allow a few pixels at grazing angles.
 let a=cos(yaw),b=sin(yaw),s=sin(pitch),c=cos(pitch)
 let A=a,B=-.9*b,C=b*s,D=.9*a*s-.436*c
 let angle=.5*Math.atan2(2*(A*C+B*D),A*A+B*B-C*C-D*D)
 let u=x*cos(angle)+y*sin(angle),v=y*cos(angle)-x*sin(angle)
 let minor=Math.abs(A*D-B*C)
 return H(u/(1.96*r+3),v/(1.96*r*minor+3))<=1 &&
 (1.23*r*minor<=3||H(u/(1.23*r-3),v/(1.23*r*minor-3))>=1)
}
function hoverLabel(){
 if(labelMode!=='hover'||!hoverPoint||dlg.open||pointer!==null){hoverTip.hidden=true;return}
 let [x,y]=hoverPoint,title=hoverName(x,y)
 if(!title){hoverTip.hidden=true;return}
 if(hoverTip.textContent!==title)hoverTip.textContent=title
 hoverTip.hidden=false
 let left=Math.max(4,Math.min(x+14,W-hoverTip.offsetWidth-5)),top=y<115?y+18:y-42
 hoverTip.style.transform='translate3d('+left+'px,'+top+'px,0)'
}
function showEntry(p){
 if(!p)return
 viewDetails(p)
 if(p.origin){inspect('Sun');return}
 inspect(p.name,p)
}
