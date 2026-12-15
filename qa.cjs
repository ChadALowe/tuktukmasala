const fs = require("fs"),
  src = fs.readFileSync("game.js", "utf8");
let test =
  src.slice(0, src.lastIndexOf("requestAnimationFrame(tick)")) +
  `
window.test=()=>{
function assert(q){if(!q)throw Error('failed '+state+' '+JSON.stringify(active())+' '+JSON.stringify(target()))}
function act(k){press(k);for(let i=0;i<100&&actions.busy;i++)run(1);assert(!actions.busy)}
function run(n,k){keys={[k]:true};for(let i=0;i<n;i++)update(.025);keys={}}
run(1);$('start').click();run(37,'w');run(22,' ');act('e');console.log(shop,home,foot.x,foot.z)
walkYaw=Math.atan2(foot.x-shop.x,foot.z-shop.z);run(round(dist(foot,shop)/.1),'w');act('f');assert(state==='load')
walkYaw=Math.atan2(foot.x-rear().x,foot.z-rear().z);run(round(dist(foot,rear())/.1),'w');act('f');assert(state==='drive');act('e');assert(driving)
run(35,'w');run(200);console.log('driven to',carpos.z)
impact(33);run(16);assert(state==='lost');v=0;act('e');walkYaw=Math.atan2(foot.x-drop.x,foot.z-drop.z);run(round(dist(foot,drop)/.1),'w');act('f');act('f');assert(state==='drive');act('e')
for(let i=0;i<2000&&carpos.z>home.z+2;i++)run(1,v<5?'w':'')
run(30,' ');act('e');act('f');assert(state==='carry');walkYaw=Math.atan2(foot.x-home.x,foot.z-home.z);run(round(dist(foot,home)/.1),'w');act('f');assert(state==='result'&&save.n===1);console.log('success',save.cash)
$('next').click();garage();[...$('menu').querySelectorAll('button')].find(b=>b.textContent.startsWith('Engine')).click();assert(JSON.parse(localStorage.malala1).engine===1);close();$('start').click();state='drive';left=.01;run(1);assert(state==='result');console.log('timeout passed')
for(let i=0;i<15;i++){
menu();orderNo=i;offer();$('start').click();assert(mode===modes[i]);driving=false
function go(p){foot.set(p.x,0,p.z);act('f')}
go(shop);go(rear());if(secondShop||state==='pickup'){go(shop);go(rear())}assert(state==='drive')
if(i===13){elapsed=9;update(.01);assert(stage===1)}
go(rear());go(home);if(state==='drive'){go(rear());go(home)}
assert(state==='result'&&save.n===i+2)}
menu();offer();console.log('15 order flows OK')
for(let i=0;i<9;i++){save.ride=i;persist();driving=true;state='pickup';v=0;run(3,'w');assert(Number.isFinite(carpos.x))}
custom(true);preview(.1);custom(false);preview(.1);console.log('fleet and previews OK')
menu();state='offer';longTrip=true;orderNo=15;offer();assert(home.name.includes('Farm'))
$('start').click();carpos.set(home.x,0,home.z+7);run(1);assert(chunks.size>0&&dist(carpos,home)<9)
for(let i=0;i<6;i++){view=i;run(1);renderer.render(scene,cam);assert(Number.isFinite(cam.position.x))}
console.log('farm, streamed terrain and six cameras OK')
carpos.set(0,0,0);state='drive';tipped=true;press('r');run(1);assert(!tipped)
for(let w of ['Sunny','Cloudy','Dust','Mist','Rain','Monsoon','Thunder']){setWeather(w);run(1);assert(rainObj.visible===rain)}
for(let i=0;i<6;i++){t=i*85;orderNo=0;run(1);assert(trafficEvent.length)}
console.log('recovery, weather and events OK')
save.cash=4000;company();for(let prefix of ['Purchase garage','Buy company auto','Hire driver']){[...$('menu').querySelectorAll('button')].find(b=>b.textContent.startsWith(prefix)).click()}
assert(save.drivers===1&&save.fleetSize===1&&save.office);console.log('company purchases OK')
}
`;
let code = require("esbuild").buildSync({
  stdin: { contents: test, resolveDir: process.cwd() },
  bundle: true,
  minify: true,
  write: false,
}).outputFiles[0].text;
fs.writeFileSync(
  "qa.html",
  fs
    .readFileSync("base.html", "utf8")
    .replace(
      "</style>",
      () => fs.readFileSync("responsive.css", "utf8") + "</style>",
    )
    .replace("GAMECODE", () => code),
);
require("./test.cjs")("qa.html", (page) => page.evaluate(() => window.test()));
