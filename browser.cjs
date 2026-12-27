const {chromium}=require('playwright')
;(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
let p=await b.newPage({hasTouch:true}),errors=[]
p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
p.on('console',e=>{if(e.type()==='error')console.error(e.text())})
p.setDefaultTimeout(3500)
await p.goto(process.argv[2]||'http://127.0.0.1:18652/')
for(let [width,height] of [[1280,800],[390,844],[844,390]]){
await p.setViewportSize({width,height})
await p.screenshot({path:'/tmp/'+width+'.png'})
for(let i=0;i<7;i++){
await p.locator('nav button').nth(i).tap()
if(i===2)for(let j=0;j<7;j++)await p.locator('aside select').first().selectOption(String(j))
if(i===0){await p.locator('#tools button').nth(1).tap();await p.locator('#play').tap();await p.locator('#play').tap()}
if(!await p.locator('#data').innerText())throw Error('blank')
}
await p.locator('#lang').tap();await p.locator('nav button').first().tap()
}
await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
await p.context().setOffline(true);await p.reload()
console.log(await p.locator('h1').innerText(),errors.length)
if(errors.length)throw errors[0]
}finally{await b.close()}
})()
