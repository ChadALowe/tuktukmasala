const {chromium}=require('playwright-core');(async()=>{
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--disable-gpu-sandbox']})
try{let p=await b.newPage({viewport:{width:1200,height:720}})
p.on('pageerror',e=>console.log(e.stack));p.on('console',m=>console.log(m.text().slice(0,200)))
await p.goto(require('url').pathToFileURL(require('path').resolve('../outputs/Tuk Tuk Malala.html')).href)
await p.waitForTimeout(1400);await p.screenshot({path:'test.jpg'})
if(process.argv[2])await eval(process.argv[2])
}finally{await b.close()}})()
