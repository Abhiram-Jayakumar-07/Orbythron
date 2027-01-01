// Ground-state neutral-atom reference model. Atomic masses in u, elapsed proper time in s.
const yearSeconds=31557600
// NUBASE2026 neutron half-life, converted to an exponential mean lifetime.
const neutronLifetime=608.84/Math.LN2
const halfUnits={ys:1e-24,zs:1e-21,as:1e-18,fs:1e-15,ps:1e-12,ns:1e-9,us:1e-6,ms:.001,s:1,m:60,h:3600,d:86400,y:yearSeconds}
for(const [prefix,power] of Object.entries({k:3,M:6,G:9,T:12,P:15,E:18,Z:21,Y:24}))halfUnits[prefix+'y']=yearSeconds*10**power
const families={
 alkali:['Alkali metals','#ff988f'],earth:['Alkaline earths','#ffc384'],metal:['Transition metals','#83baff'],
 post:['Other metals','#a4aafc'],semi:['Metalloids','#65d6cc'],non:['Nonmetals','#89df9d'],
 halo:['Halogens','#ffdf77'],noble:['Noble gases','#d6a3ff'],lan:['Lanthanides','#f4a2cf'],act:['Actinides','#84d9f7']
}
const electronU=0.0005485799090441,protonU=1.0072764665789
const chargeText=q=>q===0?'Neutral':(q>0?'+':'−')+Math.abs(q)+' e'
const atomTimeUnits=[['s',1],['min',60],['h',3600],['days',86400],['years',yearSeconds],['Myr',1e6*yearSeconds],['Gyr',1e9*yearSeconds]]
let nuclearRate=1
function atomSpec(z,a,e){
 if(![z,a,e].every(Number.isSafeInteger)||z<1||a<z||e<0)return null
 const el=periodicElements[z],symbol=el?.[0]||'Z'+z
 const row=groundStates[z+'-'+a]
 const [ex,life,unit,channels,unc='']=row||['','','','']
 const q=z-e,neutralU=row?a+Number(ex.replace('#',''))/931494.10372:a
 const massU=neutralU-q*electronU
 const stable=life==='stbl',estimated=life.includes('#'),bounded=/^[<>]/.test(life)
 const value=Number(life.replace(/[<>~#]/g,'')),seconds=value*halfUnits[unit]
 const half=!bounded&&seconds>0?seconds:null
 const timeLabel=unit?life.replace('#','').replace('~','≈')+' '+({m:'min',us:'µs',y:'yr'}[unit]||(unit.endsWith('y')?unit+'r':unit)):''
 const constraint=unc.match(/^([<>~])([0-9.]+) *([a-zA-Z]+)$/)
 const extra=constraint?constraint[1].replace('~','≈')+constraint[2]+' '+constraint[3].replace('us','µs').replace(/y$/,'yr'):''
 const modes=channels.split(',').filter(Boolean).map(m=>m.replace('B-','β⁻').replace('B+','β⁺').replace('A','α').replace('EC','electron capture').replace('SF','spontaneous fission')).join(', ')
 const ruledOut=z===9&&(a===32||a===33)
 let status=ruledOut?'No bound nucleus · marked nonexistent in NUBASE2026':!row?'Unknown · outside NUBASE2026':stable?'Observationally stable':life==='p-unst'?'Particle unstable':!unit?'Half-life unknown':(estimated?'Estimated half-life':bounded?'Half-life limit':'Radioactive · half-life')+' '+timeLabel
 if(extra)status+=(!life?' · constraint ':' · ')+extra
 else if(unit&&unc&&Number(unc)>0)status+=' (±'+unc+' '+timeLabel.split(' ').at(-1)+')'
 const name=symbol+'-'+a+(q?' ('+chargeText(q)+')':'')
 const warning=[
  !el?'Hypothetical element.':'',
  !row?(ruledOut?'Hypothetical marker only.':'Unverified nucleus.')+' Mass uses A as an estimate.':'',
  q!==0?'Nuclear data refer to the neutral atom. Ion lifetimes can differ.':'',
  q<0?'Excess electrons may escape. Binding is unverified.':'',
  row&&ex.includes('#')?'Mass is extrapolated.':''
 ].filter(Boolean).join(' ')
 return {z,a,e,n:a-z,q,symbol,name,massU,stable,status,modes,warning,half,estimated,known:!!row,
  color:el?families[el[4]][1]:'#b9c5d9',element:el?.[1]||'Hypothetical element'}
}
function survival(atom,seconds){
 return atom.half==null||atom.q?null:Math.exp(-Math.LN2*seconds/atom.half)
}
function survivalText(atom,seconds){
 const s=survival(atom,seconds)
 if(s===null)return ''
 return (atom.estimated?'Estimated survival ':'Survival ')+(s<1e-6?'below 0.0001%':seconds>0&&s>.999999?'above 99.9999%':(s*100).toFixed(4)+'%')
}
function atomDetails(a){
 return a.z+' p · '+a.n+' n · '+a.e+' e⁻ · '+chargeText(a.q)+'<br>'+a.status+
  (a.modes?'<br>Reported modes · '+a.modes:'')+'<br>Mass ≈ '+Number(a.massU.toPrecision(9))+' u'+(a.warning?'<br>'+a.warning:'')
}
function atomStats(p){
 const a=p.atom
 return '<br>'+atomDetails(a)+(a.half&&!a.q?'<br>'+survivalText(a,p.properSeconds)+' at '+format(p.properSeconds)+' s<br>Single trial · '+(p.properSeconds>=p.sampleTime?'decayed at '+format(p.sampleTime)+' s':'surviving'):'')
}
function makeAtom(atom,x,y,u,v){
 const p=make('Atom',x,y,0,0,atom.name,11+Math.min(13,Math.cbrt(atom.a)*1.8),atom.color)
 p.atom=atom;p.m=2*atom.massU/protonU;p.q=atom.q;p.u=u*p.m;p.v=v*p.m;p.properSeconds=0
 if(atom.half&&!atom.q)p.sampleTime=-Math.log1p(-Math.random())*atom.half/Math.LN2
 return p
}
function drawAtom(p,x,y,r){
 g.save()
 const a=p.atom
 if(p.properSeconds>=p.sampleTime)g.globalAlpha*=.48
 // For hydrogenic ground states the normalized radial distribution is Gamma(3,a0/2Z).
 if(a.e===1&&M()===4&&em.checked){
  const reduced=1+electronU/(a.massU-electronU)
  const radius=bohr()*reduced/a.z
  g.fillStyle=p.color+'65'
  for(const [i,j,k] of points){
   const [px,py,d]=project(p.x+i*radius,p.y+j*radius,p.Z+k*radius)
   if(d*Math.min(z,1)<1740)g.fillRect(px,py,1.35,1.35)
  }
 }
 glow(x,y,2.3*r,a.color+'66')
 disc(x,y,r,'#0d1729')
 g.beginPath();g.arc(x,y,r,0,T);g.lineWidth=1.5;g.strokeStyle=p.color;g.stroke()
 g.fillStyle=p.color;g.textAlign='center';g.textBaseline='middle';g.font='600 '+Math.max(9,r*.87)+'px system-ui'
 g.fillText(a.symbol,x,y,r*1.75);g.restore()
}
function inspectAtom(p){
 const a=p.atom
 dialog(`<h2>${a.element} · ${a.name}</h2><p>${atomDetails(a)}</p>
 <p>${a.e===1?'Quantum mode uses a nonrelativistic hydrogenic 1s cloud. Accuracy falls for heavy nuclei.':'The marker represents one body. Electron orbitals and chemical bonding are unresolved.'}</p>
 <p>${a.half&&!a.q?survivalText(a,p.properSeconds)+' after '+format(p.properSeconds)+' s of proper time.':'No numerical survival curve for this configuration.'}</p>
 <small>NUBASE2026 ground states. The model follows parent survival probabilities and keeps the marker in place. It does not generate daughters. Ionic masses omit electron binding corrections.</small>`)
}
function elementPanel(box,choose){
 box.innerHTML=`<div class="tableScroll" tabindex="0" aria-label="Periodic table, scroll horizontally on small screens"><div class="periodic" aria-label="Periodic table of the elements"></div></div>
 <div class="elementLegend"></div>
 <form id="atomBuilder">
 <div class="builderTitle"><h4>Custom atom or ion</h4><button type="button" id="neutralize">Make neutral</button></div>
 <div class="atomNumbers">
 <label>Protons · Z<input required type="number" min="1" step="1" id="atomZ" value="6" inputmode="numeric"></label>
 <label>Mass no. · A<input required type="number" min="1" step="1" id="atomA" value="12" inputmode="numeric"></label>
 <label>Electrons<input required type="number" min="0" step="1" id="atomE" value="6" inputmode="numeric"></label>
 </div>
 <div class="atomSummary"><div id="atomPreview" aria-live="polite"></div><button class="primary" id="placeAtom" type="submit">Add atom</button></div>
 <div class="isotopeTime"><label for="atomRate">Nuclear clock per time unit</label><select id="atomRate"></select></div>
 <div id="survivalPreview"></div>
 <details><summary>Data and assumptions</summary>
 <small>Tiles select a representative neutral isotope, usually the most abundant. Change A to explore isotopes. Z identifies the element. A − Z counts neutrons and Z − electrons gives net charge in e.</small>
 <small>Ground states from <a target="_blank" rel="noopener" href="https://doi.org/10.1088/1674-1137/aebced">NUBASE2026 ↗</a>. Stable means no decay reported in that evaluation. Missing, bounded and extrapolated lifetimes are distinguished. Some modes are omitted. The input does not select nuclear isomers.</small>
 <small>The nuclear clock applies to all sandbox atoms and free neutrons. The Weak decay switch controls free neutrons. The clock changes the conversion from simulation time to seconds, independently of orbital time. For a neutral atom, parent survival is 2^(−t/T½). A single trial draws a random decay time from the same exponential law. The marker remains for comparison, without daughter products. Measurements assume ordinary constants and neutral atoms. Ionic masses omit changes in binding energy. Highly charged and hypothetical configurations need not be physically bound.</small>
 </details></form>`
 const chart=$('.periodic'),form=$('#atomBuilder'),Z=$('#atomZ'),Ain=$('#atomA'),E=$('#atomE'),preview=$('#atomPreview'),place=$('#placeAtom'),rate=$('#atomRate')
 const buttons=[]
 function item(text,row,col,cls){
  const el=document.createElement('span')
  el.className=cls;el.textContent=text;el.style.gridArea=row+' / '+col;chart.append(el)
 }
 for(let i=1;i<=18;i++)item(i,1,i,'groupNumber')
 item('57–71',7,3,'range');item('89–103',8,3,'range')
 item('Ln',9,2,'range');item('An',10,2,'range')
 for(let i=1;i<=118;i++){
  const [symbol,name,row,col,family,a]=periodicElements[i]
  const btn=document.createElement('button')
  btn.type='button';btn.className='elementCell';btn.style.gridArea=(row+1)+' / '+col
  btn.style.setProperty('--tone',families[family][1])
  btn.setAttribute('aria-label',name+' · '+symbol+' · atomic number '+i)
  btn.title=name+' · '+symbol+'-'+a+' · '+families[family][0]
  btn.innerHTML='<span>'+i+'</span><strong>'+symbol+'</strong>'
  btn.onclick=()=>{Z.value=i;Ain.value=a;E.value=i;update();form.scrollIntoView({block:'nearest'})}
  buttons[i]=btn;chart.append(btn)
 }
 for(const [name,tone] of Object.values(families)){
  const s=document.createElement('span')
  s.style.setProperty('--tone',tone);s.textContent=name;$('.elementLegend').append(s)
 }
 for(const [unit,factor] of atomTimeUnits)rate.add(new Option('1 '+unit,factor,false,factor===nuclearRate))
 let selectedAtom
 function update(){
  const z=Z.valueAsNumber,a=Ain.valueAsNumber,e=E.valueAsNumber
  selectedAtom=atomSpec(z,a,e)
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===z))
  place.disabled=!selectedAtom
  $('#survivalPreview').textContent=''
  if(!selectedAtom){
   place.textContent='Add atom'
   preview.textContent=a<z?'A must be at least Z. Neutrons cannot be negative.':'Use whole numbers with Z ≥ 1, A ≥ Z and electrons ≥ 0.'
   return
  }
  const atom=selectedAtom
  place.textContent='Add '+atom.name
  preview.innerHTML=`<strong style="color:${atom.color}">${atom.element} · ${atom.name}</strong><br>${atomDetails(atom)}`
  if(atom.half&&!atom.q)$('#survivalPreview').textContent=survivalText(atom,+rate.value)+' after one time unit at rest'
 }
 form.oninput=update
 rate.onchange=()=>{nuclearRate=+rate.value;update()}
 $('#neutralize').onclick=()=>{E.value=Z.value;update()}
 form.onsubmit=event=>{event.preventDefault();update();if(selectedAtom)choose({type:'Atom',atom:selectedAtom,name:selectedAtom.name})}
 update()
}
