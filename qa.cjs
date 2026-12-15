const fs=require('fs'),src=fs.readFileSync('game.js','utf8')
let test=src.slice(0,src.lastIndexOf('requestAnimationFrame(tick)'))+`
window.test=()=>{
function assert(q){if(!q)throw Error('failed '+state+' '+JSON.stringify(active())+' '+JSON.stringify(target()))}
function run(n,k){keys={[k]:true};for(let i=0;i<n;i++)update(.025);keys={}}
run(1);$('start').click();run(37,'w');run(22,' ');press('e');console.log(shop,home,foot.x,foot.z)
walkYaw=Math.atan2(foot.x-shop.x,foot.z-shop.z);run(round(dist(foot,shop)/.1),'w');press('f');assert(state==='load')
walkYaw=Math.atan2(foot.x-rear().x,foot.z-rear().z);run(round(dist(foot,rear())/.1),'w');press('f');assert(state==='drive');press('e');assert(driving)
run(35,'w');run(200);console.log('driven to',carpos.z)
impact(33);assert(state==='lost');v=0;press('e');walkYaw=Math.atan2(foot.x-drop.x,foot.z-drop.z);run(round(dist(foot,drop)/.1),'w');press('f');press('f');assert(state==='drive');press('e')
for(let i=0;i<2000&&carpos.z>home.z+2;i++)run(1,v<5?'w':'')
run(30,' ');press('e');press('f');assert(state==='carry');walkYaw=Math.atan2(foot.x-home.x,foot.z-home.z);run(round(dist(foot,home)/.1),'w');press('f');assert(state==='result'&&save.n===1);console.log('success',save.cash)
$('next').click();garage();$('parts').firstChild.click();assert(JSON.parse(localStorage.malala1).engine===1);close();$('start').click();state='drive';left=.01;run(1);assert(state==='result');console.log('timeout passed')
}
`
let code=require('esbuild').buildSync({stdin:{contents:test,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('qa.html',fs.readFileSync('base.html','utf8').replace('GAMECODE',()=>code))
eval(fs.readFileSync('test.cjs','utf8').replace('../outputs/Tuk Tuk Malala.html','qa.html').replace("await p.waitForTimeout(1400);await p.screenshot({path:'test.jpg'})","await p.evaluate(()=>window.test())"))
