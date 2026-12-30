;(()=>{
const entry=document.createElement('button')
entry.innerHTML='◌　Incursion <span style="font-size:calc(1em - 2px)">👽 🙃</span>'
entry.style.cssText='width:100%;margin-top:18px;min-height:44px;color:#ead9ff;border-color:#76569e;background:linear-gradient(110deg,#231e40,#351d37)'
$('aside').append(entry)
const panel=document.createElement('dialog')
panel.id='rift'
panel.innerHTML=`<style>
#rift{width:100vw;height:100dvh;max-width:none;max-height:none;padding:0;border:0;border-radius:0;background:#030410;overflow:hidden}
#rift canvas{width:100%;height:100%;touch-action:none}
#rift section{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(94%,455px);padding:12px;background:#08091cde;border:1px solid #9483fe55;border-radius:18px;text-align:center;backdrop-filter:blur(14px)}
#rift .row{justify-content:center;gap:7px;margin:0}
#rift button{padding:9px 12px;min-height:42px;justify-content:center;font-size:14px}
#rift [aria-pressed=true],#rift .launch{background:#c2b4ff;color:#100d24}
#rift h2{position:relative;font-size:clamp(17px,3vw,26px);letter-spacing:.16em;text-align:center;margin:16px 48px 0;pointer-events:none}
#rift p{position:relative;text-align:center;color:#e0d8fa;margin:3px auto 10px;font-size:14px;pointer-events:none;text-shadow:0 1px 6px black}
#rift .exit{position:absolute;right:10px;top:10px;z-index:1}
#rift input{width:100%;margin:0 0 7px;accent-color:#c2b4ff}
#rift [hidden]{display:none}
@media(max-height:520px){#rift section{bottom:4px;padding:5px}#rift h2{margin-top:3px}#rift p{margin:0 auto}#rift button{min-height:32px;padding:5px 10px}}
</style><canvas></canvas><button class=exit aria-label="Exit incursion">×</button><h2>INCURSION</h2><p>Fictional simulation</p>
<section><div class=setup><p>Total universes, including ours</p><div class=row><button data-n=2>2</button><button data-n=3>3</button><button class=launch>Begin incursion</button></div></div>
<div class=controls hidden><input type=range min=0 max=36 step=.01 value=0 aria-label="Incursion timeline"><div class=row><button>Pause</button><button>Replay</button><button>Universes</button></div></div>
<div class=ground hidden><div class=row><button class=back>Return to space</button><button class=freeze>Pause</button></div></div></section>`
document.body.append(panel)
const find=s=>panel.querySelector(s),canvas=find('canvas'),b=canvas.getContext('2d'),status=find('p'),slider=find('input'),[pause,replay,change]=panel.querySelectorAll('.controls button')
const colors=['#78caff','#ff776b','#bc89ff'],names=['Earth','Mars','Mercury','Venus','Europa','Titan','Pluto','Io','Ganymede']
const random=rng(789),dust=Array.from({length:1600},()=>[random(),random(),random(),random()])
let n=2,t=0,playing=false,frame,last,land=null,hits=[],pan=0,drag=null,w,h,scale,preview=true
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function halo(ctx,x,y,r,col){
 let grad=ctx.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00')
 ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function sheet(size){let c=document.createElement('canvas');c.width=c.height=size;return c}
const sheets=[],worlds=[]
function universe(i){
 let a=sheet(900),q=a.getContext('2d'),color=colors[i],rand=rng(101+i)
 q.translate(450,450)
 halo(q,0,0,450,color+'35')
 q.globalCompositeOperation='lighter'
 for(let j=0;j<90;j++){
 let theta=rand()*T,r=j?Math.sqrt(rand())*355:0,s=j?5+rand()**4*48:129
 q.save();q.translate(r*cos(theta),r*sin(theta));q.rotate(rand()*T);q.scale(s,s*(.24+.66*rand()))
 halo(q,0,0,1,color+'77');halo(q,0,0,.32,'#ffcc9688')
 for(let k=0;k<(j?70:2400);k++){
 let d=rand()**1.5,phi=d*5+PI*(k%2)+rand()*.55
 q.fillStyle=k%4?color+'a0':'#fff0d3bb'
 q.fillRect(d*cos(phi),d*sin(phi),1.4/s,1.4/s)
 }
 q.restore()
 }
 for(let [x,y,k,v] of dust){let r=410*Math.sqrt(x);q.fillStyle=k>.8?'#fffacd99':color+'88';q.fillRect(r*cos(y*T),r*sin(y*T),v*2,v*2)}
 return a
}
function globeImage(i){
 let p=worlds[i]??={name:names[i],color:colors[Math.floor(i/3)],type:'Planet',inspection:true}
 let key=surfaceKey(p),loaded=!!pixelsFor(key)&& (i!==0||!!pixelsFor('earth_clouds'))
 if(!p.image||p.loaded!==loaded){
 p.image=sheet(320);p.loaded=loaded
 globe(p.image.getContext('2d'),p,160,160,160,i*.83+.45,.22)
 }
 return p.image
}
function planet(i,x,y,r){
 halo(b,x,y,r*1.5,colors[Math.floor(i/3)]+'ad')
 b.drawImage(globeImage(i),x-r,y-r,2*r,2*r)
 hits.push({i,x,y,r})
}
function burst(x,y,age,r){
 if(age<0)return
 halo(b,x,y,r*(1+Math.min(3,age)),'#ff8344'+Math.round(245*Math.exp(-age*.7)).toString(16).padStart(2,'0'))
 b.save();b.translate(x,y)
 for(let j=0;j<88;j++){
 let [a,k,v,u]=dust[j],d=r*(.2+age*(.12+v*.64)),s=r*(.024+.15*k)
 b.save();b.translate(cos(T*a)*d,sin(T*a)*d+age*age*.012*r);b.rotate(age*u*3)
 b.fillStyle=j%4?'#54445c':'#ffad64';b.fillRect(-s/2,0,s,s*.52);b.fillStyle='#ffbc89';b.fillRect(-s/2,0,s,1);b.restore()
 }
 b.restore()
}
function space(){
 const top=h<520?50:84,bottom=h<520?80:126,H=h-top-bottom
 let cy=top+H/2,cx=w/2,portrait=w<H
 let short=Math.min(w,H),span=Math.min(Math.max(w,H)*.32,short*(n===3?.42:.69)),r=short*(n===3?.058:.075)*.75
 let gap=short*(n===3?.218:.29)
 function projectX(a,d){return cos(a)*d*(portrait&&n===3?.48:1)}
 function projectY(a,d){return sin(a)*d*(!portrait&&n===3?.48:1)}
 let progress=preview?0:ease(t/22),tilt=portrait?PI/2:0
 for(let i=0;i<n;i++){
 let a=tilt+i*T/n+(n===3?-.52:0),d=span*(1-progress*1.24),s=Math.min(w,H)*(.92+.34*progress)
 let x=cx+projectX(a,d),y=cy+projectY(a,d)
 b.save();b.translate(x,y);b.rotate(t*.017*(i%2?-1:1)+a)
 b.globalCompositeOperation='lighter';b.drawImage(sheets[i]??=universe(i),-s/2,-s/2,s,s);b.restore()
 if(t<19){
 let starRadius=Math.max(2,r*.22*(1-ease((t-15)/4)))
 halo(b,x,y,starRadius*7,colors[i]+'c0')
 b.fillStyle='#fff5de';b.beginPath();b.arc(x,y,starRadius,0,T);b.fill()
}
if(t<11){b.fillStyle=colors[i];b.font='bold 13px system-ui';b.textAlign='center';b.fillText(['OUR UNIVERSE','UNIVERSE II','UNIVERSE III'][i],x,y-r*1.85)}
 }
 for(let i=0;i<n;i++){
 let a=tilt+i*T/n+(n===3?-.52:0)
 for(let j=0;j<3;j++){
 let index=i*3+j,impact=14+5*j,age=t-impact
 let angle=a+.24*sin(t*.24+i),lane=(j-1)*gap
 let along=(span+sin(t*.35+j)*r)*(1-ease(t/impact))+r*(j? .68:1)
 let x=cx+projectX(angle,along)-sin(tilt)*lane,y=cy+projectY(angle,along)+cos(tilt)*lane
 if(n===3){
 let converge=ease(t/impact)
 x+=(cos(angle)*along-projectX(angle,along))*converge
 y+=(sin(angle)*along-projectY(angle,along))*converge
}
let drift=ease(age/11)
 x+=drift*(cos(a+1)*span*.77+sin(tilt)*lane*.6)
 y+=drift*(sin(a+1)*span*.77-cos(tilt)*lane*.6)
 let rad=r*(j?.69:1)*(1-.32*ease(age/2))
 x=Math.max(rad+5,Math.min(w-rad-5,x))
 y=Math.max(top+rad,Math.min(top+H-rad,y))
 planet(index,x,y,rad)
 if(age>0){b.save();b.beginPath();b.arc(x,y,rad,0,T);b.clip();b.fillStyle='#eb4b2440';b.fillRect(x-rad,y-rad,2*rad,2*rad)
 for(let k=0;k<5;k++){b.strokeStyle='#ffa56e';b.beginPath();b.moveTo(x,y);for(let m=1;m<8;m++)b.lineTo(x+rad*m/6*cos(k*2.4+.3*dust[k*9+m][0]),y+rad*m/6*sin(k*2.4));b.stroke()}b.restore()}
 }
 }
 burst(cx,cy,t-16,r*1.6)
 for(let j=0;j<3;j++){
 let lane=(j-1)*gap
 burst(cx-sin(tilt)*lane,cy+cos(tilt)*lane,t-14-5*j,r)
 }
 if(!preview){b.font='13px system-ui';b.textAlign='center';let labels=[]
 for(let p of hits){
 let y=p.y+p.r+16
 if(labels.some(q=>Math.abs(q.x-p.x)<64&&Math.abs(q.y-y)<16)||hits.some(q=>q!==p&&Math.hypot(q.x-p.x,q.y-y)<q.r+7))continue
 labels.push({x:p.x,y});b.fillStyle='#fff';b.fillText(names[p.i],p.x,y)}}
}
function polygon(points,color){
 b.beginPath();for(let p of points)b.lineTo(...p);b.closePath();b.fillStyle=color;b.fill()
}
function surface(){
 let i=land,seed=i*97,damage=.25+.75*ease((t-4)/20),horizon=h*.58
 let tint=['#657f98','#bc5335','#887165','#c68a48','#7eabc7','#bb7334','#88789a','#cd9339','#808892'][i]
 let sky=b.createLinearGradient(0,0,0,horizon)
 sky.addColorStop(0,'#040615');sky.addColorStop(.55,'#33213c');sky.addColorStop(1,tint)
 b.fillStyle=sky;b.fillRect(0,0,w,horizon+2)
 let wrap=x=>((x%1)+1)%1
 for(let [x,y,k] of dust.slice(0,550)){b.fillStyle='#ffefe799';b.fillRect(w*wrap(x+pan*.09),y*horizon,k*2,k*2)}
 let other=(i+3)%(n*3),r=Math.min(w,h)*(.115+.135*damage),x=w*wrap(.68+pan*.24),y=h*.29
 for(let j=1;j<n;j++){
 let s=h*.88;b.save();b.translate(w*wrap(j*.34+pan*.14),h*.25);b.rotate(t*.03+j);b.globalCompositeOperation='lighter';b.drawImage(sheets[j],-s/2,-s/2,s,s);b.restore()
 }
 planet(other,x,y,r)
 burst(x-r*.5,y+r*.54,t-14-5*(i%3),r*.34)
 halo(b,w*.32,horizon,h*.58,'#ff7945b0')
 for(let j=0;j<3;j++){
 let points=[[0,h]],count=120
 for(let k=0;k<=count;k++){
 let u=k/count+pan*(-.14-.05*j)+i
 let height=.04+.13*Math.abs(sin(12*u+j)*cos(21*u))+.035*sin(78*u)+.014*cos(208*u)
 points.push([k*w/count,horizon+h*(.047*j-height)])
 }
 polygon([...points,[w,h]],['#593746','#342234','#17131e'][j])
 }
 // Detached shelves of rock with glowing undersides and broken silhouettes.
 for(let j=0;j<78;j++){
 let [a,k,v,u]=dust[seed+j],s=(.008+.095*v**5)*Math.min(w,h)
 let X=wrap(a+pan*(.3+v*.5)+t*(k-.5)*.009)*w,Y=h*(.53-k*.46*damage+.03*sin(t*.5+u*9))
 b.save();b.translate(X,Y);b.rotate((u-.5)*t*.25)
 polygon([[-s,0],[-.33*s,s*.64],[.64*s,s*.4],[s,-.2*s]],'#171221')
 polygon([[-s,0],[0,-s*.4],[s,-s*.2],[.25*s,.12*s]],tint)
 b.fillStyle='#ff8152';b.fillRect(-s*.36,s*.4,s*.8,1.3)
 if(i===0&&s>9)for(let m=0;m<6;m++){
 let z=s*(.35+dust[j+m][1]);b.fillStyle='#171322';b.fillRect((m-3)*s*.21,-z,s*.16,z)
 b.fillStyle='#ffa360';b.fillRect((m-3)*s*.21,-z*.75,1,2)}
 b.restore()
 }
 let ground=b.createLinearGradient(0,horizon,0,h)
 ground.addColorStop(0,tint);ground.addColorStop(.26,'#39252b');ground.addColorStop(1,'#100e17')
 b.fillStyle=ground;b.fillRect(0,horizon,w,h)
 for(let j=0;j<950;j++){
 let [a,k,v,u]=dust[j],d=k*k,X=w*wrap(a+pan*(.45+d)),Y=horizon+d*h*.43,s=1+v*d*w*.06
 polygon([[X-s,Y],[X,Y-s*.21],[X+s,Y],[X+s*.21,Y+s*.13]],u>.45?'#0c091363':'#ffc69c20')
 }
 for(let j=0;j<7;j++){
 let X=wrap(.18+j*.38+pan*.6)*w,Y=horizon
 b.beginPath();b.moveTo(X,Y)
 for(let m=1;m<=22;m++){
 let d=(m/22)**2
 X+=(dust[seed+22*j+m][0]-.5)*w*.23*d+(j-3)*w*.009
 b.lineTo(X,Y+h*d*.45)}
 for(let [width,color] of [[24,'#f3431726'],[9,'#ff4d24aa'],[3,'#ffd578']]){
 b.lineWidth=width*damage;b.strokeStyle=color;b.stroke()}
 }
 for(let j=0;j<190;j++){
 let [a,k,v]=dust[j];b.fillStyle=j%2?'#ff9859':'#ffdbac'
 b.fillRect(w*wrap(a+pan+t*.005),h*wrap(k-t*.032*v),1+v*2,1+v*3)}
}
function paint(){
 hits=[];b.setTransform(scale,0,0,scale,0,0);b.fillStyle='#040513';b.fillRect(0,0,w,h)
 if(land!==null)surface()
 else{
 for(let [x,y,v] of dust){b.fillStyle=v>.85?'#fff5dabb':'#9faaff65';b.fillRect(x*w,y*h,.45+v,.45+v)}
 space()
 }
 slider.value=t
 find('h2').textContent=land===null?'INCURSION':names[land].toUpperCase()
 status.textContent=land!==null?'Surface · Drag to look around':preview?'Fictional simulation · Compressed scales':(t<11?'Convergence':t<24?'Collisions':'Aftermath')+' · Tap a planet to land'
}
function resizeRift(){
 if(!panel.open)return
 w=panel.clientWidth;h=panel.clientHeight;scale=Math.min(1.6,devicePixelRatio)
 canvas.width=w*scale;canvas.height=h*scale;paint()
}
function update(){
 find('.setup').hidden=!preview
 find('.ground').hidden=land===null
 find('.controls').hidden=preview||land!==null
 pause.textContent=find('.freeze').textContent=playing?'Pause':t>=36?'Replay':'Play'
 panel.querySelectorAll('[data-n]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.n===n))
 paint()
}
function loop(now){
 if(!panel.open)return
 if(playing){
 t=Math.min(36,t+Math.max(0,Math.min(.1,(now-last)/1000)))
 if(t>=36){playing=false;update()}else paint()
 }
 last=now;frame=requestAnimationFrame(loop)
}
function setup(){preview=true;t=0;land=null;playing=false;update()}
function start(){preview=false;t=0;playing=true;update()}
function open(){
 if(panel.open||dlg.open)return
 $('aside').classList.remove('open');flyKeys.clear();panel.showModal()
 preview=true;land=null;t=0;resizeRift();setup();last=performance.now();frame=requestAnimationFrame(loop)
}
function back(){land=null;drag=null;update()}
entry.onclick=open
panel.querySelectorAll('[data-n]').forEach(el=>el.onclick=()=>{n=+el.dataset.n;update()})
find('.launch').onclick=replay.onclick=start
find('.back').onclick=back
change.onclick=setup
pause.onclick=find('.freeze').onclick=()=>{if(t>=36)t=0;playing=!playing;update()}
slider.oninput=()=>{playing=false;t=+slider.value;update()}
find('.exit').onclick=()=>panel.close()
panel.oncancel=e=>{if(land!==null){e.preventDefault();back()}}
panel.onclose=()=>{cancelAnimationFrame(frame);drag=null;playing=false}
function pick(x,y){let distance=p=>Math.hypot(x-p.x,y-p.y);return hits.slice().reverse().find(p=>distance(p)<=p.r+2)||hits.filter(p=>distance(p)<20).sort((a,b)=>distance(a)-distance(b))[0]}
canvas.onpointerdown=e=>{
 if(e.button||drag)return
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,pan,p:pick(e.clientX,e.clientY)}
}
canvas.onpointermove=e=>{
 if(land!==null&&drag?.id===e.pointerId){pan=drag.pan+(e.clientX-drag.x)/w;paint()}
 canvas.style.cursor=land!==null?'grab':pick(e.clientX,e.clientY)?'pointer':'default'
}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{
 if(!drag||e.pointerId!==drag.id)return
 let d=drag;drag=null
 if(d.p&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<12){
 land=d.p.i;if(preview)playing=true;preview=false;pan=0;update()
 }
}
window.addEventListener('mapready',()=>{if(panel.open)paint()})
window.addEventListener('resize',resizeRift)
let timer
let taps=0
function tap(){clearTimeout(timer);if(++taps===3){taps=0;open()}timer=setTimeout(()=>taps=0,650)}
document.querySelectorAll('header b,header svg').forEach(el=>{el.style.userSelect='none';el.onclick=tap})
let hold,triggered=false
$('#universe').addEventListener('pointerdown',()=>{triggered=false;hold=setTimeout(()=>{triggered=true;open()},850)})
for(let event of ['pointerup','pointerleave','pointercancel'])$('#universe').addEventListener(event,()=>clearTimeout(hold))
$('#universe').addEventListener('click',e=>{if(triggered&&e.detail){e.stopImmediatePropagation();triggered=false}},true)
window.addEventListener('keydown',e=>{if(e.altKey&&e.code==='KeyI'){e.preventDefault();open()}})
})()
