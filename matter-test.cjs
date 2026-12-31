// Run with Playwright installed. Accepts a release HTML URL as the first argument.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 try{for(const touch of [false,true]){
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1366,height:870},isMobile:touch,hasTouch:touch})
  const errors=[]
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  const click=sel=>page.locator(sel)[touch?'tap':'click']()
  const place=(x,y)=>page[touch?'touchscreen':'mouse'][touch?'tap':'click'](x,y)
  await page.goto(process.argv[2]||'file://'+__dirname+'/index.html')
  await click('#sandbox');await click('#play')
  if(touch)await click('#menu')
  await page.selectOption('#scene',{index:3})
  await click('#add')
  const screenshot=name=>process.env.SNAP? page.screenshot({path:process.env.SNAP+name+touch+'.png'}):Promise.resolve()
  await screenshot('catalog')
  const buttons=await page.locator('#choices button').evaluateAll(bs=>bs.map(b=>b.dataset.type))
  assert.equal(new Set(buttons).size,buttons.length)
  assert.deepEqual(buttons.sort(),await page.evaluate(()=>[...Object.keys(types),'Hydrogen'].sort()))
  assert(await page.evaluate(()=>dlg.scrollWidth<=dlg.clientWidth+1))
  await page.fill('#matterSearch','scalar')
  assert.equal(await page.locator('#choices button:visible').count(),1)
  await page.fill('#matterSearch','')
  const x=touch?120:555,y=touch?230:299
  const choose=type=>click('#choices button[data-type="'+type+'"]')
  await choose('Planet');await place(x,y)
  await click('#panelClose')
  assert(await page.evaluate(()=>!selected&&items.length===1))
  for(const type of ['Black hole','Neutron star','Quasar','Red giant','White dwarf','Brown dwarf','Photon','Graviton','Higgs boson','W− boson','Gluon']){
   await click('#add');await choose(type);await place(x+120,y+95)
   await page.waitForFunction(t=>selected?.type===t&&selected.sr>0,type)
   if(type==='Quasar')await screenshot('quasar')
   await click('#dismiss')
   await page.waitForFunction(()=>!selected&&items.length===1&&items[0].type==='Planet')
  }
  await place(x,y);await click('#dismiss')
  assert(await page.evaluate(()=>!selected&&items.length===0))
  assert.deepEqual(errors,[])
  console.log(touch?'Phone matter checks passed':'Desktop matter checks passed')
  await page.close()
 }}finally{await browser.close()}
})()
