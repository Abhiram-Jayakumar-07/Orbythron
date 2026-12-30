const compactData=[
 [
  "PSR J0108-1431",
  17.0347792,
  -14.5306075,
  0.21,
  0.807564614,
  "catalog"
 ],
 [
  "PSR J0332+5434",
  53.24754,
  54.5787025,
  1.68,
  0.7145197,
  "catalog"
 ],
 [
  "PSR J0437-4715",
  69.3163683,
  -47.2525844,
  0.1568,
  0.005757452,
  "catalog"
 ],
 [
  "Crab Pulsar · PSR J0534+2200",
  83.6330565,
  22.014498,
  2.0,
  0.033392412,
  "catalog"
 ],
 [
  "Geminga · PSR J0633+1746",
  98.4756375,
  17.7702525,
  0.19,
  0.237099442,
  "catalog"
 ],
 [
  "PSR J0659+1414",
  104.9508167,
  14.2387222,
  0.2857,
  0.384928623,
  "inverse parallax"
 ],
 [
  "PSR J0737-3039A",
  114.4635351,
  -30.6613095,
  1.1,
  0.022699379,
  "catalog"
 ],
 [
  "Vela Pulsar · PSR J0835-4510",
  128.8358812,
  -45.1763542,
  0.28,
  0.089328385,
  "catalog"
 ],
 [
  "PSR J0953+0755",
  148.2887904,
  7.9265972,
  0.261,
  0.253065428,
  "catalog"
 ],
 [
  "PSR J1136+1551",
  174.0129992,
  15.8539397,
  0.37,
  1.187917275,
  "catalog"
 ],
 [
  "PSR J1744-1134",
  266.1225314,
  -11.5818595,
  0.395,
  0.004074546,
  "catalog"
 ],
 [
  "PSR J1856-3754",
  284.1475417,
  -37.9099444,
  0.16,
  7.055202874,
  "catalog"
 ],
 [
  "PSR J1921+2153",
  290.4367292,
  21.8839583,
  0.3,
  1.33730216,
  "catalog"
 ],
 [
  "PSR J2144-3933",
  326.0502517,
  -39.5658014,
  0.16,
  8.509827491,
  "catalog"
 ],
 [
  "CXOU J010043.1-721134",
  15.17975,
  -72.1927222,
  62.4,
  8.020392,
  3.9
 ],
 [
  "4U 0142+61",
  26.5933625,
  61.7508861,
  3.6,
  8.68869249,
  1.3
 ],
 [
  "SGR 0418+5729",
  64.6411125,
  57.5396972,
  2.0,
  9.07838822,
  0.061
 ],
 [
  "SGR 0501+4516",
  75.2781667,
  45.2760889,
  2.0,
  5.7620695,
  1.9
 ],
 [
  "SGR 0526-66",
  81.5037083,
  -66.07675,
  53.6,
  8.0544,
  5.6
 ],
 [
  "1E 1048.1-5937",
  162.52975,
  -59.8892778,
  9.0,
  6.457875,
  3.9
 ],
 [
  "1E 1547.0-5408",
  237.7255167,
  -54.3066972,
  4.5,
  2.0721255,
  3.2
 ],
 [
  "PSR J1622-4950",
  245.6870417,
  -49.8479722,
  9.0,
  4.3261,
  2.7
 ],
 [
  "SGR 1627-41",
  248.9660167,
  -47.5898083,
  11.0,
  2.594578,
  2.2
 ],
 [
  "1RXS J170849.0-400910",
  257.1952917,
  -40.1479,
  3.8,
  11.00502461,
  4.7
 ],
 [
  "CXOU J171405.7-381031",
  258.5239167,
  -38.17525,
  13.2,
  3.825352,
  5.0
 ],
 [
  "SGR J1745-2900",
  266.41735,
  -29.0082833,
  8.3,
  3.76363824,
  2.3
 ],
 [
  "SGR 1806-20",
  272.1639042,
  -20.4110694,
  8.7,
  7.54773,
  20.0
 ],
 [
  "XTE J1810-197",
  272.4628625,
  -19.7310917,
  3.5,
  5.5403537,
  2.1
 ],
 [
  "Swift J1818.0-1607",
  274.5154167,
  -16.1255,
  4.8,
  1.36349,
  3.5
 ],
 [
  "Swift J1822.3-1606",
  275.575,
  -16.0741111,
  1.6,
  8.43772106,
  0.14
 ],
 [
  "Swift J1834.9-0846",
  278.7171583,
  -8.7655611,
  4.2,
  2.4823018,
  1.4
 ],
 [
  "1E 1841-045",
  280.3305958,
  -4.9364333,
  8.5,
  11.788978,
  7.0
 ],
 [
  "SGR 1900+14",
  286.8097083,
  9.32225,
  12.5,
  5.19987,
  7.0
 ],
 [
  "1E 2259+586",
  345.2845625,
  58.8790139,
  3.2,
  6.979042725,
  0.59
 ]
]
// J2000 degrees, estimated kpc, published epoch period in s, distance method or dipole field in 10^14 G.
function compactSources(){
 const rows=compactData.map(([name,ra,dec,d,period,field])=>{
 let magnet=typeof field==='number'
 let group=magnet?'Magnetar · neutron star':name.includes('1856')?'Isolated neutron star':'Pulsar · neutron star'
 let description=group+'. Catalog spin period ≈ '+Number(period.toPrecision(6))+' s. '+(magnet?'Inferred dipole field ≈ '+field+' × 10¹⁴ G. McGill magnetar catalog.':'ATNF v2.9.0 · '+field+' distance.')
 return {name,ra,dec,mpc:d/1000,group,description,compact:magnet?'magnetar':'pulsar',url:magnet?'https://www.physics.mcgill.ca/~pulsar/magnetar/main.html':'https://www.atnf.csiro.au/research/pulsar/psrcat/'}
 })
 for(let [name,ra,dec,mpc,group,detail,id] of [
 ['Sagittarius A*',266.4171875,-29.007844,.008277,'Supermassive black hole','Milky Way nucleus. GRAVITY stellar orbit fit ≈ 4.30 million solar masses.','2112.07478'],
 ['Cygnus X-1',299.590417,35.201611,.00222,'Stellar black hole','X-ray binary with a massive companion. Radio parallax distance 2.22 (+0.18/−0.17) kpc. Estimated black hole mass ≈ 21 solar masses.','2102.09091'],
 ['M87*',187.70593,12.39112,16.8,'Supermassive black hole','Virgo A nucleus. Event Horizon Telescope estimate ≈ 6.5 billion solar masses. Adopted distance 16.8 (+0.8/−0.7) Mpc.','1904.06783']
 ])rows.push({name,ra,dec,mpc,compact:'hole',group,description:group+'. '+detail,url:'https://arxiv.org/abs/'+id})
 for(let p of rows){
 p.layer='compactLayer'
 p.description+=' Distance ≈ '+(p.mpc<1?Number((p.mpc*1000).toPrecision(4))+' kpc':p.mpc+' Mpc')+'. J2000 · RA '+p.ra.toFixed(5)+'° · Dec '+p.dec.toFixed(5)+'°.'
 let old=records.find(q=>q.name===p.name)
 if(old)Object.assign(old,p);else records.push(p)
 atlasPoints.push(p)
 }
}
const engineColors={hole:'#ffa560',quasar:'#ffdba1',magnetar:'#ec9aff',pulsar:'#88ebff'}
function drawEngine(ctx,p,x,y,r,az,el){
 const kind=p.compact,hole=kind==='hole'||kind==='quasar',jet=kind==='quasar'||p.name==='M87*',mag=kind==='magnetar',color=engineColors[kind],tiny=r<25
 ctx.save();ctx.translate(x,y)
 let tilt=el+.19,s=Math.sin(tilt),c=Math.cos(tilt),R=r*(hole?.29:.25)
 function glowAt(x,y,r,col){
 let g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 glowAt(0,0,r*1.25,color+'50')
 if(tiny){
 ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(0,0,r*.89,r*.37,-.4,0,T);ctx.stroke()
 ctx.fillStyle=hole?'#030309':'#fff';ctx.beginPath();ctx.arc(0,0,R,0,T);ctx.fill()
 if(!hole||jet){ctx.beginPath();ctx.moveTo(-r*.36,-r);ctx.lineTo(r*.36,r);ctx.stroke()}
 ctx.restore();return
 }
 const rand=rng(509)
 function disk(front){
 ctx.globalCompositeOperation='lighter'
 for(let i=0;i<155;i++){
 let f=i/155,d=R*(1.24+2.17*f),q=rand()
 let g=ctx.createLinearGradient(-d,0,d,0)
 g.addColorStop(0,'#fff8d7');g.addColorStop(.52,color);g.addColorStop(1,'#cf4821')
 ctx.strokeStyle=g;ctx.globalAlpha=(.16+q*.64)*(1-f)**1.4;ctx.lineWidth=Math.max(1,R*.026)
 ctx.beginPath()
 for(let j=0;j<=100;j++){
 let a=PI*j/100+(front?0:PI),u=d*cos(a),v=d*sin(a)*Math.abs(s)
 if(!front)v-=R*1.1*(1-Math.abs(s))*Math.exp(-u*u/(R*R*1.9))*Math.abs(sin(a))
 ctx.lineTo(u,v)}
 ctx.stroke()
 }
 for(let j=0;j<2800;j++){
 let f=rand(),a=rand()*T+az+f*14,d=R*(1.24+2.17*f)
 if((sin(a)>0)!==front)continue
 let u=d*cos(a),v=d*sin(a)*Math.abs(s)
 if(!front)v-=R*1.1*(1-Math.abs(s))*Math.exp(-u*u/(R*R*1.9))*Math.abs(sin(a))
 ctx.fillStyle='#ffe5a1';ctx.globalAlpha=rand()*(1-f)*.65;ctx.fillRect(u,v,1.4,1.4)
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
 }
 if(hole)disk(false)
 else for(let j=0;j<(mag?32:12);j++){
 let a=j*2.4+az
 ctx.strokeStyle=color+(mag?'69':'48');ctx.lineWidth=1;ctx.beginPath()
 for(let k=0;k<=90;k++){
 let t=k*PI/90,d=r*(.52+.45*randFixed(j))*sin(t)**2
 ctx.lineTo(d*sin(t)*cos(a),d*(cos(t)*c+sin(t)*sin(a)*s))}
 ctx.stroke()
 }
 if(jet||!hole){
 ctx.save();ctx.rotate(hole?0:.38*cos(az))
 for(let side of [-1,1]){
 let length=r*1.48*c*side,width=r*(hole?.055:.145)
 let g=ctx.createLinearGradient(0,0,0,length||1)
 g.addColorStop(0,'#ffffff');g.addColorStop(.23,hole?'#8edaffce':color+'ac');g.addColorStop(1,'#93cfff00')
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-2,0);ctx.lineTo(-width,length);ctx.lineTo(width,length);ctx.lineTo(2,0);ctx.fill()
 }
 ctx.restore()
 }
 glowAt(0,0,R*1.65,color+'f0')
 ctx.beginPath();ctx.arc(0,0,R,0,T);ctx.fillStyle=hole?'#020107':'#fff';ctx.fill()
 ctx.strokeStyle=hole?'#ffdaa2':'#c5faff';ctx.lineWidth=R*.035;ctx.stroke()
 if(hole)disk(true)
 else {glowAt(-R*.28,-R*.35,R*1.3,color+'ad');glowAt(R*.48*cos(az),-R*.49,R*.38,'#ffffff')}
 ctx.restore()
}
function randFixed(i){return .5+.5*sin(i*74.3)}
