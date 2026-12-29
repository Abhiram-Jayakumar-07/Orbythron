(() => {
  const panel = $('#drawer'), compact = matchMedia('(max-width:880px)')
  const closePanel = () => panel.classList.remove('open')
  $('#shade').onclick = closePanel
  for(const id of ['sandbox','universe','add','help','overview','inner','outer','frameTarget','lookHome'])
    $('#'+id).addEventListener('click',closePanel)
  $('#focus').addEventListener('change',closePanel)
  const sync = () => menu.setAttribute('aria-expanded',compact.matches ? panel.classList.contains('open') : !document.body.classList.contains('fold'))
  const observer = new MutationObserver(sync)
  for(const el of [panel,document.body]) observer.observe(el,{attributes:true,attributeFilter:['class']})
  compact.onchange = () => {closePanel();sync()}
  sync()

  // Let the normal pointer handlers own single taps and drags. Once a
  // second finger lands, suppress picking and launching until all lift.
  const fingers = new Map()
  let multi = false
  function pair(){
    const [a,b] = fingers.values()
    return [(a.x+b.x)/2,(a.y+b.y)/2,Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))]
  }
  function touch(e){
    if(e.pointerType!=='touch') return
    const id=e.pointerId
    if(e.type==='pointerdown'){
      fingers.set(id,e)
      c.setPointerCapture(id)
      if(fingers.size===2){multi=true;c.onpointercancel()}
    }else if(!fingers.has(id)) return
    else if(e.type==='pointermove'){
      const old=fingers.size===2 && pair()
      fingers.set(id,e)
      if(old){
        const [x,y,d]=pair(), f=d/old[2], u=x-old[0], v=y-old[1]
        if(flightMode()){
          flyZoom(f)
          const scale=flySpeed/Math.min(W,L)
          flyMove(0,-u*scale,v*scale)
        }else if(isWide()){
          zoomAtlas(f,old[0]-panX,old[1]-panY)
          panX+=u;panY+=v
        }else{
          const next=Math.max(.002,Math.min(20,z*f))
          dx+=u+(1-next/z)*(old[0]-(W+(W>880&&!document.body.classList.contains('fold')?290:0))/2-dx)
          dy+=v+(1-next/z)*(old[1]-L/2-dy)
          z=next
        }
      }
    }else{
      fingers.delete(id)
      if(e.type==='lostpointercapture') c.onpointercancel()
    }
    if(multi)e.stopImmediatePropagation()
    if(!fingers.size)multi=false
  }
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])
    c.addEventListener(type,touch,true)
  window.addEventListener('blur',()=>{fingers.clear();multi=false;c.onpointercancel()})
})()
