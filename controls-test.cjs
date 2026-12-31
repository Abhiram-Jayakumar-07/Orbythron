// Run with Playwright installed. Optional first argument overrides the local HTML URL.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{for(const touch of [false,true]){
const page=await b.newPage({viewport:touch?{width:390,height:844}:{width:1366,height:870},isMobile:touch,hasTouch:touch})
page.setDefaultTimeout(10000)
const errors=[];page.on('pageerror',e=>errors.push(e.message))
const click=sel=>page.locator(sel)[touch?'tap':'click']()
await page.goto(process.argv[2]||'file://'+__dirname+'/index.html')
await click('#sandbox')
await page.waitForSelector('#play',{state:'visible'})
await click('#play')
if(touch)await click('#menu')
await page.selectOption('#scene',{index:3})
const send=async (x,y,endX,endY,button='left')=>{
 if(touch){
 const sess=await page.context().newCDPSession(page)
 for(const [type,touchPoints] of [['touchStart',[{x,y}]],['touchMove',[{x:endX,y:endY}]],['touchEnd',[]]])await sess.send('Input.dispatchTouchEvent',{type,touchPoints})
 await sess.detach()
 }else{
 await page.mouse.move(x,y);await page.mouse.down({button});await page.mouse.move(endX,endY,{steps:4});await page.mouse.up({button})
 }
}
const points=touch?[[75,240],[205,345]]:[[520,320],[740,450]]
for(let [x,y] of points){
 await click('#add');await click('#choices button[data-type="Planet"]')
 await page[touch?'touchscreen':'mouse'][touch?'tap':'click'](x,y)
}
await page.waitForTimeout(150)
const state=()=>page.evaluate(()=>({data:items.map(p=>[p.sx,p.sy]),selected:items.indexOf(selected),run,yaw,dx,z,focus:document.activeElement.id}))
assert.equal((await state()).data.length,2)
const [x,y]=points[0];await send(x,y,x+55,y+55);await page.waitForTimeout(120)
let r=await state();assert.equal(r.selected,0);assert(Math.abs(r.data[0][0]-x-55)<.1);assert(Math.abs(r.data[1][0]-points[1][0])<.1)
if(!touch){
 await page.mouse.move(x+55,y+55);await page.mouse.down()
 await page.mouse.move(x+85,y+35);await page.keyboard.press('Escape');await page.mouse.up()
 await page.waitForTimeout(120)
 assert.deepEqual((await state()).data,r.data)
 await page.keyboard.press('f')
 await page.waitForTimeout(120)
 assert(Math.abs((await state()).data[0][0]-828)<.1)
 await page.keyboard.press('Home')
 await page.keyboard.press('Delete')
}else await click('#removeBody')
await page.waitForTimeout(120);assert.equal((await state()).data.length,1)
if(!touch){
 await send(555,333,655,333,'right');await page.waitForTimeout(200);assert.notEqual((await state()).yaw,r.yaw)
 await send(555,333,655,333,'middle');assert.equal((await state()).dx,100)
 await page.mouse.wheel(0,-100);await page.waitForTimeout(150);assert((await state()).z>1)
 await page.keyboard.press('Home');assert.equal((await state()).z,1)
}
if(touch){
 const session=await page.context().newCDPSession(page)
 for(const [type,touchPoints] of [['touchStart',[{x:100,y:250},{x:200,y:250}]],['touchMove',[{x:85,y:270},{x:235,y:270}]],['touchEnd',[]]]){
  await session.send('Input.dispatchTouchEvent',{type,touchPoints})
 }
 assert((await state()).z>1)
 await session.detach()
}
assert.deepEqual(errors,[])
console.log(touch?'Touch controls passed':'Desktop controls passed');await page.close()
}}finally{await b.close()}
})()
