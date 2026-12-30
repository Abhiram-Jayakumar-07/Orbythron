;(()=>{
const panel=document.createElement('dialog')
panel.id='rift'
panel.innerHTML=`<style>
#rift{width:100vw;height:100dvh;max-width:none;max-height:none;padding:0;border:0;border-radius:0;background:#030410;overflow:hidden}
#rift canvas{width:100%;height:100%}
#rift section{position:absolute;bottom:5%;left:50%;transform:translateX(-50%);width:min(94%,460px);padding:16px;background:#08091cdd;border:1px solid #9483fe55;border-radius:20px;text-align:center;backdrop-filter:blur(15px)}
#rift .row{justify-content:center;gap:6px;flex-wrap:wrap}
#rift button{padding:9px 13px;justify-content:center}
#rift [aria-pressed=true],#rift .launch{background:#c2b4ff;color:#100d24}
#rift h2{position:relative;font-size:clamp(18px,4vw,32px);letter-spacing:.23em;text-align:center;margin:6vh 0 0}
#rift p{position:relative;text-align:center;color:#cbc5ea;margin:4px 0 12px;font-size:14px}
#rift .exit{position:absolute;right:12px;top:12px;z-index:1}
#rift input{width:100%;margin:0 0 10px;accent-color:#c2b4ff}
#rift [hidden]{display:none}
</style><canvas></canvas><button class=exit aria-label="Exit incursion">×</button><h2>INCURSION</h2><p>Fictional scenario</p>
<section><div class=setup><p>Incoming universes</p><div class=row>${[1,2,3,4,5].map(n=>'<button data-n="'+n+'">'+n+'</button>').join('')}</div><button class=launch style="margin:14px auto 0;width:100%">Begin incursion</button></div>
<div class=controls hidden><input type=range min=0 max=20 step=.01 value=0 aria-label="Incursion timeline"><div class=row><button>Pause</button><button>Replay</button><button>Change count</button></div></div></section>`
document.body.append(panel)
const find=s=>panel.querySelector(s),canvas=find('canvas'),b=canvas.getContext('2d'),status=find('p'),slider=find('input'),[pause,replay,change]=panel.querySelectorAll('.controls button')
let n=2,t=0,playing=false,lastTick=0,frame,worlds=[],timer
const colors=['#43bfff','#ff477c','#a584ff','#fca44c','#36e4bd','#78aaff']
const rand=rng(827),stars=Array.from({length:1500},()=>[rand(),rand(),rand()])
function choose(v){
 n=v
 panel.querySelectorAll('[data-n]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.n===n))
 paint()
}
function setup(){
 playing=false;t=0;find('.setup').hidden=false;find('.controls').hidden=true
 choose(n)
}
function start(){
 find('.setup').hidden=true;find('.controls').hidden=false
 t=0;playing=true;lastTick=performance.now();pause.textContent='Pause'
}
function open(){
 if(panel.open||dlg.open)return
 panel.showModal();flyKeys.clear()
 if(!worlds.length)worlds=colors.map((color,i)=>{
 let a=document.createElement('canvas');a.width=a.height=384
 let ctx=a.getContext('2d')
 globe(ctx,{name:i?'Echo':'Earth',type:'Planet',color},192,192,192,i*1.18+.4,.41)
 ctx.globalCompositeOperation='source-atop';ctx.fillStyle=color+'40';ctx.fillRect(0,0,384,384)
 return a})
 setup();lastTick=performance.now();frame=requestAnimationFrame(loop)
}
function loop(now){
 if(playing){
 t=Math.min(20,t+(now-lastTick)/1000)
 if(t===20){playing=false;pause.textContent='Play'}
 paint()
 }
 lastTick=now;frame=requestAnimationFrame(loop)
}
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function halo(x,y,r,color){
 let grad=b.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00')
 b.fillStyle=grad;b.fillRect(x-r,y-r,2*r,2*r)
}
function paint(){
 let w=panel.clientWidth,h=panel.clientHeight,d=Math.min(devicePixelRatio,1.6)
 if(!w||!h)return
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 b.setTransform(d,0,0,d,0,0);b.fillStyle='#030410';b.fillRect(0,0,w,h)
 let preview=!find('.setup').hidden,s=Math.min(w*.92,h*(preview?.54:.66)),cx=w/2,cy=h*(preview?.416:.46)
 let approach=preview?.18:ease(t/13),rupture=ease((t-8)/9),fade=ease((t-16)/4)
 status.textContent=preview?'Fictional scenario':n+' incoming · '+(t<5?'Realities converge':t<10?'Skies overlap':t<16?'Worlds fracture':'Aftermath')
 slider.value=t
 halo(cx,cy,s,'#37205d88')
 for(let [x,y,k] of stars){
 b.fillStyle='rgba(211,225,255,'+(.12+k*.7)+')';b.fillRect((x*w+t*k*2)%w,y*h,k*1.8,k*1.8)}
 b.translate(cx,cy)
 function planet(i,r){
 b.save();b.globalAlpha=1-fade
 halo(0,0,r*1.45,colors[i]+'bb')
 if(!rupture)b.drawImage(worlds[i],-r,-r,2*r,2*r)
 else for(let j=0;j<12;j++)for(let k=0;k<12;k++){
 let x=(j-5.5)/6,y=(k-5.5)/6
 if(x*x+y*y>1.25)continue
 let v=stars[i*144+j*12+k],f=rupture*(.25+v[0]*2)
 b.save();b.translate(x*r*(1+f)+s*f*(v[1]-.5)*.32,y*r*(1+f)-s*f*v[2]*.29)
 b.rotate(f*(v[1]-.5)*6);b.scale(cos(f*2),1)
 b.drawImage(worlds[i],j*32,k*32,32,32,-r/12,-r/12,r/6+.4,r/6+.4);b.restore()}
 b.restore()
 }
 for(let i=1;i<=n;i++){
 b.save();b.rotate(-.6+(i-1)*T/n+t*.024)
 let dist=s*(.34-.235*approach),r=s*(.108+.096*approach)
 b.translate(dist,0)
 halo(0,0,s*.42,colors[i]+'77')
 b.save();b.globalCompositeOperation='lighter'
 for(let j=0;j<320;j++){
 let [q,k,v]=stars[j+i*100],a=q*7+k*.6+t*.09
 b.fillStyle=colors[i]+'88';b.fillRect(s*q*.43*cos(a),s*(q*.17*sin(a)+(v-.5)*.065),1+k,1+k)}
 b.restore();planet(i,r)
 b.translate(-r*.92,0);b.globalAlpha=(.38+.62*approach)*(1-fade)
 b.shadowBlur=13;b.shadowColor=colors[i];b.strokeStyle=colors[i];b.lineWidth=3
 b.beginPath()
 for(let j=0;j<65;j++){
 let y=(j-32)/32,x=(stars[j+i*65][0]-.5)*.31+.33*y*y+.06*sin(t+j*.45)
 b.lineTo(x*r,y*r*1.52)}
 b.stroke();b.strokeStyle='#fff3ff';b.lineWidth=.85;b.stroke();b.restore()
 }
 planet(0,s*.172)
 b.globalCompositeOperation='lighter'
 halo(0,0,s*(.1+rupture*.9),'#ffc4ef'+Math.round(240*Math.exp(-((t-13)**2)/1.6)).toString(16).padStart(2,'0'))
 b.globalCompositeOperation='source-over'
}
panel.querySelectorAll('[data-n]').forEach(btn=>btn.onclick=()=>choose(+btn.dataset.n))
find('.exit').onclick=()=>panel.close()
find('.launch').onclick=replay.onclick=start
change.onclick=setup
pause.onclick=()=>{if(t===20)t=0;playing=!playing;pause.textContent=playing?'Pause':'Play'}
slider.oninput=()=>{playing=false;pause.textContent='Play';t=+slider.value;paint()}
panel.onclose=()=>{cancelAnimationFrame(frame);playing=false}
window.addEventListener('resize',()=>{if(panel.open)paint()})
let taps=0
function tap(){clearTimeout(timer);if(++taps===3){taps=0;open()}timer=setTimeout(()=>taps=0,650)}
document.querySelectorAll('header b,header svg').forEach(el=>{el.style.userSelect='none';el.onclick=tap})
let hold,triggered=false
$('#universe').addEventListener('pointerdown',()=>{triggered=false;hold=setTimeout(()=>{triggered=true;open()},850)})
for(let event of ['pointerup','pointerleave','pointercancel'])$('#universe').addEventListener(event,()=>clearTimeout(hold))
$('#universe').addEventListener('click',e=>{if(triggered&&e.detail){e.stopImmediatePropagation();triggered=false}},true)
window.addEventListener('keydown',e=>{if(e.altKey&&e.code==='KeyI'){e.preventDefault();open()}})
})()
