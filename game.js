import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=id=>document.getElementById(id),scene=new T.Scene,cam=new T.PerspectiveCamera(60,1,.06,210),renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true}),PI=Math.PI,{sin,cos,abs,min,max,round,hypot}=Math
let seed=121,rand=()=> (seed=seed*16807%2147483647)/2147483647,pick=a=>a[Math.floor(rand()*a.length)],clamp=(v,a,b)=>min(b,max(a,v))
onresize=()=>{renderer.setPixelRatio(min(devicePixelRatio,1.45));renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize()
scene.background=new T.Color(0x86d6fa);scene.fog=new T.FogExp2(0xffebcb,.012)
let sun=new T.DirectionalLight(0xffebc0,2.05),sky=new T.HemisphereLight(0xfffaff,0xe9c3aa,1.85)
sun.position.set(-35,65,28);scene.add(sun,sky)
const green=0x00785b,yellow=0xffb410,black=0x142231,white=0xfff1cb,red=0xdb3525,metal=0xb6c4c5,glass=0x204053,wood=0x91452a,colors=[0xec7146,0x239f99,0xf9bb42,0xe4547c,0x3569aa,0x833e93,0xfff0d2],walls=[0xe89366,0x52c5b4,0xe6b84f,0xf69690,0x93bcd4,0xffdfab],cube=new T.BoxGeometry,ball=new T.SphereGeometry(.5,10,7),tube=new T.CylinderGeometry(.5,.5,1,12),mats=new Map
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p=scene,...a){return add(p,new T.Group,...a)}
function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.83,flatShading:true}));return mats.get(c)}
function box(p,c,x,y,z,w,h,d,g=cube){let o=add(p,new T.Mesh(g,mat(c)),x,y,z);o.scale.set(w,h,d);return o}
function orb(...a){return box(...a,ball)}
function cyl(p,c,x,y,z,w,h,d=w){return box(p,c,x,y,z,w,h,d,tube)}
let mergedMat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
function bake(p){let a=[];for(let o of [...p.children])if(o.isMesh&&!o.material.map&&!o.material.transparent){o.updateMatrix();let g=o.geometry.clone().applyMatrix4(o.matrix),c=o.material.color,arr=new Float32Array(g.attributes.position.count*3);for(let i=0;i<arr.length;i+=3)c.toArray(arr,i);if(!g.attributes.color)g.setAttribute('color',new T.BufferAttribute(arr,3));a.push(g);p.remove(o)}if(a.length)add(p,new T.Mesh(mergeGeometries(a),mergedMat))}
const signs={}
function sign(p,s,x,y,z,w,h,bg='#12413d',fg='#fff2ba'){
let key=s+bg+fg+w+h;if(!signs[key]){let a=document.createElement('canvas');a.width=512;a.height=round(512*h/w);let c=a.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,512,a.height);c.strokeStyle=c.fillStyle=fg;c.lineWidth=5;c.strokeRect(6,6,500,a.height-12);c.textAlign='center';c.textBaseline='middle';c.font='900 '+a.height*.64+'px Arial';c.fillText(s,256,a.height*.54,470);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;signs[key]=new T.MeshBasicMaterial({map:t})}
return box(p,signs[key],x,y,z,w,h,1,new T.PlaneGeometry)}
let shadowMat=new T.MeshBasicMaterial({color:0x211929,transparent:true,opacity:.31,depthWrite:false})
function shade(p,w,d){orb(p,shadowMat,0,.028,0,w,.016,d)}
function wheel(p,x,z,r=.55){let g=group(p,x,r/2,z);for(let [c,w,h] of [[0x111420,r,.21],[metal,r*.61,.225],[black,r*.32,.24]])cyl(g,c,0,0,0,w,h).rotation.z=PI/2;bake(g);return g}
function person(p,i=0){
let g=group(p),body=group(g),skin=pick([0x914725,0xaf6036,0x753b27,0xc47d51]),shirt=i?pick(colors):0x19acbb
let top=box(body,shirt,0,1,0,.49,.61,.31)
orb(body,skin,0,1.53,0,.405,.475,.39);orb(body,0x251d22,0,1.69,.023,.435,.24,.41)
for(let s of [-1,1]){orb(body,black,s*.08,1.54,-.18,.043,.045,.04);orb(body,skin,s*.195,1.49,0,.073,.12,.1)}
let legs=[],arms=[]
for(let s of [-1,1]){
let leg=group(body,s*.12,.75,0);box(leg,pickLeg(i),0,-.35,0,.19,.68,.24);box(leg,black,0,-.69,-.035,.2,.11,.32);bake(leg);legs.push(leg)
let a=group(body,s*.304,1.24,0);box(a,shirt,0,-.126,0,.15,.28,.24);box(a,skin,0,-.415,0,.13,.36,.15);bake(a);arms.push(a)}
if(i%3===1){cyl(body,shirt,0,.61,0,.6,.88,.47);box(body,yellow,0,1,-.182,.13,.81,.05).rotation.z=.55;orb(body,black,0,1.53,.18,.36,.44,.25)}
if(i%5===2||!i){orb(body,i?pick(colors):yellow,0,1.745,0,.49,.25,.46);if(!i)box(body,yellow,0,1.72,-.21,.4,.05,.23)}
if(i)bake(body);shade(g,.82,.62)
g.walk=(v,t,carry)=>{legs.forEach((l,j)=>{l.rotation.x=sin(t*10+j*PI)*v*.57;arms[j].rotation.x=carry?1.25:-l.rotation.x});body.position.y=abs(sin(t*10))*v*.045}
g.top=top;return g}
function pickLeg(i){return [black,0x3b485c,0xb28e5c][i%3]}
function auto(p,main=false){
let g=group(p),b=group(g),paint=main?green:pick(colors)
shade(g,2.5,3.6);wheel(g,0,-1.12,.68);for(let s of [-1,1])wheel(g,.84*s,.94,.68)
box(b,black,0,.46,0,1.73,.25,2.82)
box(b,paint,0,.81,.84,1.91,.73,1.29)
box(b,paint,0,.83,-1.08,1.69,.79,.78)
box(b,yellow,0,1.21,-1.1,1.72,.23,.78)
box(b,glass,0,1.65,-1.31,1.56,.76,.05).rotation.x=.16
box(b,black,0,1,.22,1.4,.6,.24)
box(b,black,0,1.64,1.27,1.82,1,.22)
box(b,0x172830,0,2.1,.1,1.99,.24,2.91)
box(b,yellow,0,2.04,.09,2.03,.08,2.97)
orb(b,black,0,2.19,.1,2,.23,2.94)
box(b,0x070e17,0,1.66,1.39,1.29,.55,.04)
box(b,0x39616b,0,1.66,1.42,1.18,.45,.03)
for(let s of [-1,1]){
box(b,yellow,.82*s,1.62,-1.27,.09,.87,.09).rotation.x=.16
box(b,metal,.93*s,1.59,.46,.05,.93,.05)
box(b,metal,s,1.65,-1.1,.46,.035,.035)
orb(b,black,1.21*s,1.72,-1.1,.23,.32,.15)
orb(b,white,.59*s,.91,-1.47,.31,.31,.095)
box(b,black,.77*s,.81,1.5,.255,.44,.08)
for(let i=0;i<3;i++)box(b,[white,0xff1710,yellow][i],.77*s,.68+i*.13,1.556,.19,.108,.05)
box(b,yellow,.93*s,1.5,1.32,.045,1,.06)
for(let i=0;i<6;i++)orb(b,i%2?red:yellow,s*(.78-i*.058),1.96-i*.11,1.46,.098,.116,.09)
box(b,metal,s*.94,.46,0,.06,.065,2.92)}
box(b,metal,0,.43,1.55,1.99,.09,.11)
box(b,yellow,0,1.115,1.493,1.92,.066,.04)
sign(b,'HORN  OK  PLEASE',0,.898,1.515,1.18,.26,'#006749','#fff4be')
sign(b,'MP  04  786',0,.596,1.52,.76,.202,'#ffb712','#171a21')
if(main)sign(b,'★  MALALA  ★',0,2.105,1.57,1.29,.235,'#bd2923')
bake(b);g.body=b;return g}

let shops=[],homes=[],hazards=[],actors=[],roads=[-84,-42,0,42,84],ground=group(),labels=['MANGO BAR','चाय • CHAI','BOMBAY TEXTILES','SPICE MART','RAJ MOTORS','SWEET HOUSE','फल • FRUIT','BOLLYWOOD','NIMBU SODA','KIRANA STORE'],restaurants=['CURRY PALACE','TANDOOR CLUB','MASALA HOUSE','CHAI & CHAAT','BIRYANI BROS']
box(ground,0x595861,0,-.16,0,300,.32,300)
for(let a of roads)for(let k=-1;k<=1;k+=2){
let g=group(ground);g.rotation.y=k===1?0:PI/2
for(let i=-88;i<=88;i+=4)if(abs(i-round(i/42)*42)>6)box(g,white,a,.008,i,.104,.012,1.91)
for(let s of [-1,1])box(g,0xffce63,a+s*5.61,.009,0,.096,.01,184)
bake(g)}
function tree(g,x,z){cyl(g,wood,x,2,z,.32,4);for(let j=0;j<5;j++)orb(g,pick([0x4c9635,0x78ac32,0x24794b]),x+sin(j*4)*1.12,4+rand()*2,z+cos(j*4),3.1,3.42,3)}
function block(x,z){
let root=group(scene,x,0,z)
box(root,0xc4ada1,0,.072,0,30,.145,30)
for(let i=0;i<4;i++){
let g=group(root);g.rotation.y=i*PI/2
for(let j=-1;j<=1;j++){
let f=group(g,8.55*j,0,12.86),h=7+3.1*Math.floor(rand()*4),wall=pick(walls),trim=pick([0x864134,0x145557,0x39415e,0x976538]),id=(x===-21&&z===-21&&i===1&&j===-1)?0:(i===0&&j===0&&abs(x)===63&&abs(z)===63)?1+Number(x>0)+2*Number(z>0):-1
let pos={x:x+round(cos(i*PI/2)*8.55*j+sin(i*PI/2)*13.55),z:z+round(cos(i*PI/2)*13.55-sin(i*PI/2)*8.55*j),name:id>=0?restaurants[id]:pick(labels),rot:i*PI/2}
if(id>=0)shops[id]=pos;else homes.push(pos)
box(f,wall,0,h/2,-3.5,8.5,h,7)
box(f,white,0,h,-3.5,8.65,.29,7.3);box(f,wall,0,h+.35,-.1,8.46,.67,.19)
if(rand()<.46)cyl(f,black,0,h+1,-2,2.13,2)
for(let k=5.36;k<h;k+=3.1){
for(let s of [-1,1]){
box(f,trim,s*2,k,0,1.95,1.98,.12);box(f,glass,s*2,k,.08,1.72,1.72,.08);box(f,white,s*2,k,.13,.075,1.73,.06)
box(f,white,s*2,k+1.06,.16,2.34,.13,.63)}
box(f,white,0,k-1.1,.25,8.54,.19,1)
if(rand()<.7){for(let l=-4;l<=4;l+=.5)box(f,trim,l,k-.6,.7,.046,.96,.05)
box(f,trim,0,k-.16,.71,8.35,.065,.09)
for(let l=-3;l<4;l+=2)if(rand()<.5)box(f,pick(colors),l,k-.64,.78,1.2,1.04,.04)}}
box(f,trim,0,1.62,.03,7.58,3.24,.09)
for(let s of [-1,1]){box(f,glass,s*2.36,1.52,.09,2.48,2.39,.09);box(f,white,s*2.36,1.52,.15,.06,2.39,.03)}
box(f,wood,0,1.32,.1,1.8,2.64,.15)
box(f,black,0,1.49,.2,1.55,2.22,.06)
let accent=id>=0?red:pick(colors)
for(let l=0;l<14;l++){box(f,l%2?accent:white,(l-6.5)*.57,2.89,.79,.57,.09,1.65).rotation.x=.29;box(f,l%2?accent:white,(l-6.5)*.57,2.55,1.56,.57,.29,.065)}
sign(f,pos.name,0,3.71,.22,7.88,1.16,id>=0?'#d43120':pick(['#13645d','#ac3633','#243057','#b34515']))
if(id>=0||rand()<.42){for(let s of [-1,1]){box(f,wood,s*2.5,.58,.75,2,.88,1);for(let l=0;l<8;l++)orb(f,s===1?yellow:red,s*2.5+rand()*1.6-.8,1.1,.5+rand()*.53,.37,.32,.35)}}
}
for(let l=-14;l<=14;l++)box(g,l%2?black:yellow,l,.09,14.96,1,.195,.21)
tree(g,12.62,13.89)
cyl(g,black,-11,3.85,14.24,.13,7.7)
for(let l=0;l<3;l++){let points=[];for(let m=0;m<=12;m++)points.push(new T.Vector3(-11+m*3.5,7.52-sin(m/12*PI)*(1+l*.55),14.26-l*.24))
g.add(new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:black})))}
for(let f of g.children)if(f.isGroup)bake(f)
for(let f of [...g.children])if(f.isGroup){for(let o of [...f.children])if(o.material===mergedMat){o.geometry.translate(f.position.x,0,f.position.z);g.add(o)}}
bake(g)}
bake(root)}
// Consolidate static architecture without losing vertex colours
for(let x of [-63,-21,21,63])for(let z of [-63,-21,21,63])block(x,z)
for(let i=0;i<4;i++){
let g=group();g.rotation.y=i*PI/2
for(let j=-100;j<=100;j+=8){box(g,pick(walls),j,4,-97,7.95,8+rand()*10,9);tree(g,j,-91);box(g,white,j,.4,-90,8,.8,.3)}
bake(g)
for(let j=0;j<13;j++)orb(g,white,rand()*180-90,20+rand()*18,-105,18,4,9)}
for(let x of roads)for(let z of roads.slice(1))for(let s of [0,1]){
let bump=rand()<.52,g=group(scene,...(s?[z-21,.012,x]:[x,.012,z-21]));g.rotation.y=s*PI/2
if(bump){for(let j=-5;j<=5;j++)box(g,j%2?yellow:black,j,.055,0,1,.115,.94)}
else{g.position[s?'z':'x']+=pick([-2,2]);cyl(g,0x302933,0,0,0,2.3,.027,1.6);cyl(g,0x403a39,0,.02,0,1.82,.025,1.3)}
bake(g);hazards.push({...g.position,bump,s})}
function cow(){
let g=group();box(g,white,0,.98,0,.74,.81,1.7);orb(g,wood,0,1.19,-.93,.7,.85,.71);box(g,white,0,1,-1.27,.49,.32,.31)
for(let s of [-1,1]){for(let j of [-1,1])box(g,white,s*.24,.42,.62*j,.17,.84,.19)
cyl(g,black,s*.26,1.65,-.93,.092,.43).rotation.z=-s*.42;orb(g,black,.21*s,1.31,-1.21,.09,.09,.09);orb(g,wood,.41*s,1.37,-.94,.4,.16,.23)}
shade(g,1.4,2.58);bake(g);return g}
function car(i){if(i%4===1)return auto(scene)
let g=group(),c=pick(colors)
if(i%4===2){wheel(g,0,-.65);wheel(g,0,.65);box(g,c,0,.57,0,.47,.54,1.48);let rider=person(g,i);rider.scale.setScalar(.84);rider.position.y=.34;rider.walk(0,0,true)}
else{for(let s of [-1,1])for(let j of [-1,1])wheel(g,s*.88,j*1.24,.71)
box(g,c,0,.76,0,1.88,.83,3.91);box(g,glass,0,1.39,.18,1.68,.64,2.35);box(g,c,0,1.75,.18,1.72,.14,2.4)
for(let s of [-1,1])for(let j of [-1,1])box(g,j>0?red:white,s*.61,.87,j*1.97,.46,.21,.05)}
shade(g,2,4);bake(g);return g}
for(let i=0;i<100;i++){
let type=i<25?'car':i<94?'walk':'cow',g=i<25?car(i):i<94?person(scene,i):cow(),s=i%2,dir=pick([-1,1]),lane=pick(roads),offset=type==='car'?2.75*dir:pick([-6.44,6.44]),u=rand()*170-85
actors.push({type,g,s,dir,lane,offset,u,v:i<25?5+rand()*5:.68+rand()*1.09,phase:rand()*40})}


const tuk=auto(scene,true),driver=person(scene),carpos=tuk.position,foot=driver.position
carpos.set(-2.7,0,-6);driver.visible=false

let save={ride:0,badges:[],perfect:0,cash:450,n:0,stars:0,engine:0,springs:0,heat:0,straps:0,coat:0,shirt:0,best:0,horn:0,...JSON.parse(localStorage.getItem('malala1')||'{}')}
const paints=[green,0xdf3535,0x005bbb,0xf27212,0xaa3399,0x1a2534],original=tuk.body.children.find(o=>o.material===mergedMat).geometry.attributes.color,base=original.array.slice()
let rack=group(tuk.body),sport=group(tuk.body)
box(rack,wood,0,2.33,.26,1.92,.09,2.23)
for(let s of [-1,1]){box(rack,metal,s*.93,2.47,.26,.07,.29,2.2);box(rack,metal,0,2.47,.26+s*1.07,1.9,.29,.07)}
for(let i=-1;i<=1;i++)box(rack,i?red:yellow,i*.55,2.6,.55,.51,.52,1.23)
for(let s of [-1,1]){box(sport,red,s*.78,2.32,1.12,.09,.46,.21);box(sport,yellow,s,1.3,.96,.08,.085,1.13)}
box(sport,red,0,2.57,1.15,2.34,.11,.44)
bake(sport);bake(rack)
function persist(){
rack.visible=save.ride===1;sport.visible=save.ride===2;
$('cash').innerHTML='<b>₹ '+save.cash+'</b>　★ '+(save.n?(save.stars/save.n).toFixed(1):'–')
localStorage.setItem('malala1',JSON.stringify(save))
let c=new T.Color(green),p=new T.Color(paints[save.coat])
for(let i=0;i<original.count;i++)if(abs(base[i*3+1]-c.g)<.00001&&base[i*3]===0)original.setXYZ(i,p.r,p.g,p.b)
original.needsUpdate=true;driver.top.material=mat([0x19acbb,...colors][save.shirt])}
persist()
let bag=group();box(bag,0xff9320,0,.28,0,.61,.54,.44);box(bag,red,0,.53,0,.64,.11,.47);box(bag,white,0,.27,0,.13,.54,.46);for(let s of [-1,1])box(bag,wood,s*.14,.64,0,.04,.22,.04);box(bag,wood,0,.74,0,.32,.04,.04);bake(bag);bag.visible=false
let marker=group(),glow=new T.MeshBasicMaterial({color:0xffbf15,side:T.DoubleSide}),ring=add(marker,new T.Mesh(new T.RingGeometry(1,1.16,40),glow),0,.2,0);ring.rotation.x=-PI/2
let pin=add(marker,new T.Mesh(new T.ConeGeometry(.41,.68,6),glow));pin.rotation.x=PI
let client=person(scene,4);client.visible=false
let state='offer',driving=true,v=0,yaw=0,walkYaw=0,t=0,left=0,hp=100,temp=100,jump=0,vy=0,lean=0,lastHit=-5,view=0,orbit=0,keys={},shop,home,meal,limit,reward,mode,drop,orderNo=save.n,muted=false,rain=false,dark=false,toastTime=0,paused=()=>!$('menu').hidden
let audio,engine,gain
function sound(){if(!audio){audio=new AudioContext;engine=audio.createOscillator();engine.type='triangle';gain=audio.createGain();gain.gain.value=0;engine.connect(gain).connect(audio.destination);engine.start()}audio.resume()}
function beep(f=520,d=.13){if(!audio||muted)return;let a=audio.createOscillator(),g=audio.createGain();a.frequency.value=f;a.type='triangle';g.gain.setValueAtTime(.24,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);a.connect(g).connect(audio.destination);a.start();a.stop(audio.currentTime+d)}
function note(s){$('toast').hidden=false;$('toast').innerHTML=s;toastTime=t+2.2}
let dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),active=()=>driving?carpos:foot,rear=()=>({x:carpos.x+1.82*sin(yaw),z:carpos.z+1.82*cos(yaw)}),target=()=>state==='pickup'?shop:state==='lost'?drop:state==='load'?rear():home
function offer(){
state='offer';shop=shops[orderNo%5]
if(!orderNo)home=homes.find(a=>a.x===-7&&a.z< -44&&a.z> -69)||homes[0]
else{let options=homes.filter(a=>dist(a,shop)>55);home=options[(orderNo*37)%options.length]}
meal=['Butter chicken + naan','Mango lassi × 3','Paneer tikka','Family biryani','Samosa box','Dal makhani','Gulab jamun','Masala dosa'][orderNo%8]
mode=['Classic','Fragile','Express','Keep hot','Monsoon'][orderNo%5];limit=round((mode==='Express'?40:78)+dist(home,shop)*.7);reward=round(140+dist(home,shop)*1.25+orderNo%5*24)
$('order').hidden=false;$('order').innerHTML='<small>CURRYDASH　 /　 ORDER '+String(orderNo+1).padStart(3,'0')+'</small><h2>'+meal+'</h2><div class=mint>'+shop.name+' → № '+(homes.indexOf(home)+1)+'</div><p>'+mode+'　•　'+clock(limit)+'　•　 ₹'+reward+' + tip</p><button class=gold id=start>Accept delivery　 →</button>'
$('start').onclick=()=>{sound();beep();state='pickup';hp=temp=100;left=limit;$('order').hidden=$('brand').hidden=true;rain=mode==='Monsoon';dark=orderNo%6===3||orderNo%6===4;client.position.set(home.x,.15,home.z);client.rotation.y=home.rot;client.visible=true;view=0;orbit=0;if(!driving)walkYaw=Math.atan2(foot.x-carpos.x,foot.z-carpos.z)}
}
function clock(s){return Math.floor(Math.ceil(max(0,s))/60)+':'+String(Math.ceil(max(0,s))%60).padStart(2,'0')}
function menu(s){keys={};$('menu').hidden=!s;$('menu').innerHTML=s||'';if(gain)gain.gain.value=0}
function finish(ok){
v=0;bag.visible=client.visible=false;state='result'
let stars=ok?clamp(Math.ceil((hp*.6+temp*.25+15*left/limit)/20),1,5):0,pay=ok?round(reward*(hp/130+.23)+stars*12+left*.41):0
if(ok){save.cash+=pay;save.n++;save.stars+=stars;save.best=max(save.best,round(left));if(hp>=99.99)save.perfect++;for(let [test,label] of [[left>limit/2,'Curry in a Hurry'],[save.perfect>=10,'No Spill, No Problem'],[mode==='Monsoon','Rain Rider'],[mode==='Fragile'&&hp===100,'Lassi Survivor'],[save.n>=12,'Curry Legend']])if(test&&!save.badges.includes(label))save.badges.push(label);orderNo++;persist()}
menu('<small>CURRYDASH　 /　 RECEIPT</small><h2>'+(ok?'Delivered!　₹'+pay:hp<=0?'Curry spilled!':temp<=0?'Order went cold':'Out of time')+'</h2><b>'+'★'.repeat(stars)+'☆'.repeat(5-stars)+'</b><p>'+meal+'<br>Condition '+round(hp)+'%　•　Heat '+round(temp)+'%<br>'+clock(left)+' to spare</p><button class=gold id=next>'+(ok?'Next order':'Try again')+'</button>');$('next').onclick=()=>{menu();offer()};beep(ok?850:140,.55)}
function exit(){if(abs(v)>1.5)return note('Brake before getting out')
for(let angle of [yaw+PI/2,yaw-PI/2,yaw,yaw+PI].sort((a,b)=>dist({x:carpos.x+sin(a)*2,z:carpos.z+cos(a)*2},target())-dist({x:carpos.x+sin(b)*2,z:carpos.z+cos(b)*2},target()))){
let x=carpos.x+sin(angle)*1.91,z=carpos.z+cos(angle)*1.91;if(open(x,z,.32)){foot.set(x,.15,z);break}}
v=0;driving=false;driver.visible=true;walkYaw=Math.atan2(foot.x-target().x,foot.z-target().z);orbit=0;view=0}
function interact(key){
if(paused()||state==='offer')return
let d=dist(active(),target()),near=dist(foot,carpos)<3.45
if(driving){exit();return}
if(key==='e'&&near&&!['load','carry'].includes(state)){driving=true;driver.visible=false;orbit=0;return}
if(state==='pickup'&&d<2.55||state==='lost'&&d<2.55){state='load';bag.visible=true;walkYaw=Math.atan2(foot.x-rear().x,foot.z-rear().z)}
else if(state==='load'&&dist(foot,rear())<3.12){state='drive'}
else if(state==='drive'&&near){state='carry';walkYaw=Math.atan2(foot.x-home.x,foot.z-home.z)}
else if(state==='carry'&&d<2.7)return finish(true)
else if(state==='carry'&&near){state='drive'}
else return note('Move closer to the marker')
beep(680)}
function close(){if(state!=='result')menu()}
function garage(){
menu('<small>MOTOR MARKET　 /　 ₹'+save.cash+'</small><h2>Workshop</h2><p>'+['Rookie','Courier','Rickshaw Royalty','Curry Legend'][min(3,Math.floor(save.n/4))]+'　•　'+save.n+' deliveries　•　Best '+save.best+'s spare</p><div id=parts></div><p>Fleet　•　Unlock at 3 and 6 deliveries</p><div id=fleet></div><p>Paint　'+['Emerald','Chilli','Ocean','Mango','Berry','Midnight'][save.coat]+'</p><button id=paint>Respray ↻</button><button id=outfit>Shirt '+(save.shirt+1)+' ↻</button><button id=horn>Horn '+(save.horn+1)+' ↻</button><p>Badges　'+save.badges.length+'/5<br>'+save.badges.join(' • ')+'</p><button class=gold id=back>Done</button>')
for(let [i,label] of ['Classic','Cargo King • safer','Chilli Rocket • faster'].entries()){
let b=document.createElement('button');b.textContent=(save.ride===i?'✓ ':'')+label;b.disabled=save.n<i*3;b.onclick=()=>{save.ride=i;persist();garage()};$('fleet').append(b)}
for(let [k,name] of Object.entries({engine:'Engine',springs:'Suspension',heat:'Insulation',straps:'Cargo straps'})){
let b=document.createElement('button'),cost=200*(save[k]+1);b.textContent=name+' '+save[k]+'/3　'+(save[k]===3?'MAX':'₹'+cost);b.disabled=save.cash<cost||save[k]===3;b.onclick=()=>{save.cash-=cost;save[k]++;persist();garage()};$('parts').append(b)}
for(let [id,k,n] of [['paint','coat',6],['outfit','shirt',8],['horn','horn',3]])$(id).onclick=()=>{save[k]=(save[k]+1)%n;persist();garage();if(k==='horn'){sound();beep(260+save.horn*110,.42)}}
$('back').onclick=close}
$('garage').onclick=()=>{if(state!=='result')garage()}
function help(){if(state==='result')return
menu('<small>MASALAPUR　 /　 PAUSED</small><h2>Driver’s guide</h2><p>W S　Accelerate / reverse or walk<br>A D　Steer or turn on foot<br>Shift　Run　•　Space　Brake<br>E　Get in or out　•　F　Handle food<br>C　Camera　•　Drag to look around<br>M　Map　•　H　Horn　•　R　Recover<br>Esc　Pause or resume<br>Pad　Left stick / triggers • A handle • X exit • B brake</p><p>Follow the yellow marker. Carry the order to the rear of your auto. Slow down for bumps and potholes. If the bag falls out, stop and collect it. The timer starts at pickup.</p><button id=weather>Rain '+(rain?'on':'off')+'</button><button id=night>'+(dark?'Day':'Night')+'</button><button id=mute>Sound '+(muted?'off':'on')+'</button><button id=back class=gold>Resume</button>')
$('weather').onclick=()=>{rain=!rain;help()};$('night').onclick=()=>{dark=!dark;help()};$('mute').onclick=()=>{muted=!muted;help()};$('back').onclick=close}
$('help').onclick=help
function press(k){
if(k==='escape')return paused()?close():help()
if(paused())return
sound();keys[k]=true
if(state==='offer'){if(k==='enter')$('start').click();return}
if(k==='e'||k==='f')interact(k)
if(k==='h')beep(260+save.horn*110,.48)
if(k==='m')$('map').classList.toggle('big')
if(k==='c')view=(view+1)%3
if(k==='r'&&driving){v=0;yaw=0;if(abs(carpos.x-42*round(carpos.x/42))<7)carpos.x=round(carpos.x/42)*42;else{carpos.z=round(carpos.z/42)*42;yaw=PI/2}}
}
onkeydown=e=>{if(!e.repeat)press(e.key.toLowerCase())};onkeyup=e=>keys[e.key.toLowerCase()]=false;onblur=()=>{keys={};if(state!=='offer'&&!paused())help()}
$('view').onpointermove=e=>{if(e.buttons){if(driving)orbit-=e.movementX*.007;else walkYaw-=e.movementX*.007}}
$('map').style.pointerEvents='auto';$('map').onclick=()=>$('map').classList.toggle('big')
for(let [k,l] of Object.entries({a:'◀',d:'▶',e:'E',f:'F',' ':'Brake',s:'▼',w:'▲'})){let b=document.createElement('button');b.innerText=l;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(k)};b.onlostpointercapture=b.onpointerup=()=>keys[k]=false;$('touch').append(b)}
offer()

const grid=n=>abs(n-round(n/42)*42),open=(x,z,r)=>max(abs(x),abs(z))<90-r&&min(grid(x),grid(z))<8-r
let gamepadKeys={},padButtons=[]
function poll(){
let pad=navigator.getGamepads?.()[0];if(!pad)return
for(let [i,key] of [[0,'f'],[2,'e'],[3,'c'],[9,'escape'],[4,'m'],[5,'h']]){
let down=pad.buttons[i]?.pressed;if(down&&!padButtons[i])press(state==='offer'&&i===0?'enter':key);padButtons[i]=down}
gamepadKeys={a:pad.axes[0]<-.27,d:pad.axes[0]>.27,w:pad.axes[1]<-.31||pad.buttons[7]?.pressed,s:pad.axes[1]>.31||pad.buttons[6]?.pressed,' ':pad.buttons[1]?.pressed}}
let rainGeo=new T.BufferGeometry(),drops=new Float32Array(1800);for(let i=0;i<1800;i++)drops[i]=rand()*26-13
rainGeo.setAttribute('position',new T.BufferAttribute(drops,3));let rainObj=new T.Points(rainGeo,new T.PointsMaterial({color:0xc6ecff,size:.073}));scene.add(rainObj)
let light=add(tuk,new T.PointLight(0xffeaab,38,12),0,1.55,-3)
function impact(amount){
if(t-lastHit<.66)return
lastHit=t;vy=2+min(3,amount*.09);beep(100,.21)
if(state!=='drive')return
let hurt=amount*(save.ride===1?.64:1)*(mode==='Fragile'?1.35:1)/(1+save.springs*.27+save.straps*.17)
hp=max(0,hp-hurt)
if(hurt>24&&hp>0){state='lost';drop=rear();if(!open(drop.x,drop.z,.25))drop={x:carpos.x,z:carpos.z};note('Bag fell out! Stop and retrieve it')}
else note('Food damage −'+round(hurt)+'%')}
let held=k=>Number(!!keys[k]||!!gamepadKeys[k]),turn=()=>held('a')+held('arrowleft')-held('d')-held('arrowright'),gas=()=>held('w')+held('arrowup')-held('s')-held('arrowdown')
function update(dt){
t+=dt
let play=state!=='offer',q=active()
if(play&&state!=='pickup'){left-=dt;temp=max(0,temp-dt*(rain?.83:.51)/(1+save.heat*.48));if(left<=0||hp<=0||mode==='Keep hot'&&temp<=0)return finish(false)}
if(play&&driving){
let acc=gas(),steer=turn()
v+=acc*dt*(v*acc<0?19:9+save.engine);v*=Math.exp(-dt*(held(' ')?6:acc?.15:1.12));v=clamp(v,-7,19+save.engine*3+[0,-2,6][save.ride])
yaw+=steer*dt*clamp(v/4,-1,1)*(rain?1.43:1.85)
lean+=(-steer*v*.009-lean)*dt*6
let x=q.x-sin(yaw)*v*dt,z=q.z-cos(yaw)*v*dt
if(open(x,z,1.7))q.set(x,0,z)
else{if(abs(v)>5)impact(abs(v)*2);v*=-.24}
for(let h of hazards){let dx=abs(h.x-x),dz=abs(h.z-z)
if((h.bump?(h.s?dz:dx)<5.7&&(h.s?dx:dz)<.66:dx<1.42&&dz<1.1)&&abs(v)>5.8)impact((abs(v)-5.8)*(h.bump?2.5:3.1))}
}else if(play){
walkYaw+=turn()*dt*2.55
let step=gas()*(keys.shift?6:4)*dt,x=q.x-step*sin(walkYaw),z=q.z-step*cos(walkYaw)
if(open(x,q.z,.23))q.x=x;if(open(q.x,z,.23))q.z=z
driver.rotation.y=walkYaw;driver.walk(step?1:0,t,state==='load'||state==='carry');q.y=min(grid(q.x),grid(q.z))>6?.15:0
}
for(let a of actors){
let {g,type,s,dir,lane,offset,phase}=a,vehicle=type==='car',delta=dir*dt*a.v,side=lane+offset
if(!vehicle){let f=(t+phase)%38;if(f<12)side=lane+offset*cos(f*PI/6);if(type==='cow')side=lane+sin(t*.39+phase)*5}
if(vehicle&&dist(g.position,carpos)<5&&(s?carpos.x-g.position.x:carpos.z-g.position.z)*dir>0&&abs(s?carpos.z-g.position.z:carpos.x-g.position.x)<1.95)delta=0
a.u+=delta;if(abs(a.u)>89)a.u=-dir*88
let x=s?a.u:side,z=s?side:a.u
if(!play&&x>-7&&x<5&&z>-11&&z<4){g.visible=false;continue}
g.visible=true;let dx=x-g.position.x,dz=z-g.position.z
if(dx||dz)g.rotation.y=Math.atan2(-dx,-dz)
g.position.set(x,abs(side-lane)>6?.15:0,z)
if(dist(g.position,q)>62)g.visible=false;if(g.walk&&g.visible)g.walk(.72,t+phase,false)
if(driving&&play&&dist(g.position,q)<(vehicle?2.24:1.36)&&abs(v)>2.8){
if(abs(v)>6)impact(abs(v)*1.65)
v*=.19;if(!vehicle){note('Give way! −5 seconds');if(state!=='pickup')left-=5}}
}
vy-=dt*14;jump=max(0,jump+vy*dt);if(jump===0)vy=0
tuk.rotation.y=yaw;tuk.body.position.y=jump+sin(t*19)*.006;tuk.body.rotation.z=lean;tuk.body.rotation.x=-vy*.026
if(state==='drive'){let r=rear();bag.position.set(r.x-.12*sin(yaw)+lean*2,.46+jump*1.64,r.z-.12*cos(yaw));bag.rotation.set(-vy*.08,yaw,lean*2)}
if(state==='lost'){bag.position.set(drop.x,.16,drop.z);bag.rotation.set(0,0,0)}
if(state==='carry'||state==='load'){bag.position.set(foot.x-.55*sin(walkYaw),foot.y+.85,foot.z-.55*cos(walkYaw));bag.rotation.set(0,walkYaw,0)}
if(gain){gain.gain.value=driving&&play&&!muted?.062:0;engine.frequency.value=48+abs(v)*5+sin(t*23)*2}
let goal=target();if(!driving&&state==='pickup'&&dist(foot,shop)>22&&dist(carpos,foot)>3.45)goal=carpos;marker.visible=play
marker.position.set(goal.x,0,goal.z);pin.position.y=2.46+sin(t*4)*.18
let ang=driving?yaw+orbit:walkYaw
if(!play)ang=yaw+.54
let radius=play?(driving?[6.35,4.85,7.4][view]:3.43):6.98
let height=play?(driving?[3.42,2.38,6][view]:2.34):2.4
let cx=sin(ang),cz=cos(ang)
for(let d=.25;d<radius;d+=.24)if(!open(q.x+cx*d,q.z+cz*d,.1)){radius=d-.23;break}
tuk.visible=true;if(!driving){for(let i=0;i<radius;i+=.2)if(hypot(q.x+cx*i-carpos.x,q.z+cz*i-carpos.z)<1.36){tuk.visible=false;break}}if(radius<1.7)height=1.66;driver.visible=!driving&&radius>1.15;cam.position.set(q.x+cx*radius,height,q.z+cz*radius)
cam.lookAt(q.x-cx*(play?2.4:1.5),play?(radius<1.7?1.41:1.05):1.19,q.z-cz*(play?2.4:1.5))
sky.intensity=dark?.54:rain?1.29:1.85;sun.intensity=dark?.18:rain?.73:2.05;light.visible=dark
scene.background.set(dark?0x151d42:rain?0x899eaa:0x86d6fa);scene.fog.color.set(dark?0x222d50:rain?0xaab8c4:0xffebcb)
rainObj.visible=rain;if(rain){rainObj.position.copy(q);for(let i=1;i<drops.length;i+=3){drops[i]-=dt*16;if(drops[i]<-2)drops[i]+=15}rainGeo.attributes.position.needsUpdate=true}
if(t>toastTime)$('toast').hidden=true
for(let id of ['task','map','prompt','speed','touch'])$(id).hidden=!play
if(!play)return
let d=dist(q,goal),near=dist(foot,carpos)<3.45
let title={pickup:goal===carpos?'Return to tuk tuk':shop.name,load:'Load at the rear',drive:'Door № '+(homes.indexOf(home)+1)+' • '+home.name,carry:'Hand over food',lost:'Recover your bag'}[state]
let action=driving?(d<10?'E　Exit tuk tuk':'WASD　Drive　 •　 Space　Brake'):state==='load'&&d<3.12?'F　Load food':state==='drive'&&near?(d<10?'F　Unload food':'E　Enter tuk tuk'):state==='pickup'&&dist(foot,shop)<2.55?'F　Collect order':state==='carry'&&d<2.7?'F　Deliver order':state==='lost'&&d<2.55?'F　Retrieve bag':near&&state==='pickup'?'E　Enter tuk tuk':'WASD　Walk　 •　 Shift　Run'
let bearing=Math.atan2(goal.x-q.x,q.z-goal.z)+(driving?yaw:walkYaw)
$('task').innerHTML='<small>'+mode.toUpperCase()+'　 /　 '+(state==='pickup'?'PICKUP':clock(left))+'</small><br>'+title+'<br><b style="display:inline-block;transform:rotate('+bearing+'rad)">↑</b> '+round(d)+' m　<span class=mint>'+meal+'</span>'
$('prompt').innerHTML=action
$('speed').innerHTML='<b>'+ (driving?round(abs(v)*3.6)+' km/h':'ON FOOT')+'</b><br>Food '+round(hp)+'%　•　Heat '+round(temp)+'%'
drawMap(q,goal)}
function pathTo(q,g){
let street=p=>grid(p.x)<grid(p.z)?{x:42*round(p.x/42),z:p.z,h:false}:{x:p.x,z:42*round(p.z/42),h:true}
let a=street(q),b=street(g)
if(dist(q,g)<10)return [g]
if(a.h!==b.h)return [a,a.h?{x:b.x,z:a.z}:{x:a.x,z:b.z},b,g]
let axis=a.h?'z':'x',along=a.h?'x':'z'
if(a[axis]===b[axis])return [a,b,g]
let n=roads.slice().sort((x,y)=>abs(x-a[along])+abs(x-b[along])-abs(y-a[along])-abs(y-b[along])||abs(x-a[along])-abs(y-a[along]))[0]
return [a,{...a,[along]:n},{...b,[along]:n},b,g]}
function drawMap(q,goal){
let c=$('map').getContext('2d'),big=$('map').classList.contains('big'),s=big?3:4
c.setTransform(s,0,0,s,300-(big?0:q.x*s),300-(big?0:q.z*s));c.fillStyle='#142438';c.fillRect(-300,-300,600,600)
for(let n of roads){c.fillStyle='#526779';c.fillRect(-90,n-6,180,12);c.fillRect(n-6,-90,12,180)}
function dot(p,r,col){c.beginPath();c.arc(p.x,p.z,r,0,PI*2);c.fillStyle=col;c.fill()}
let route=pathTo(q,goal)
c.beginPath();c.moveTo(q.x,q.z);for(let a of route)c.lineTo(a.x,a.z);c.strokeStyle='#ffce48';c.lineWidth=1.5;c.stroke()
for(let h of hazards)if(h.bump)dot(h,1.25,'#ff8753')
for(let a of actors)if(a.type==='car')dot(a.g.position,1.1,'#dcd9cb')
if(!driving)dot(carpos,3,'#13dca5')
let k=big?1:min(1,65/dist(q,goal));dot({x:q.x+(goal.x-q.x)*k,z:q.z+(goal.z-q.z)*k},5,'#ffc322')
c.save();c.translate(q.x,q.z);c.rotate(driving?-yaw:-walkYaw);c.beginPath();c.moveTo(0,-6);c.lineTo(4,5);c.lineTo(0,3);c.lineTo(-4,5);c.closePath();c.fillStyle='#fcffff';c.fill();c.restore()}
let last=performance.now()
function tick(now){poll();let dt=min(.25,(now-last)/1000);last=now;if(!paused()){while(dt>.035&&!paused()){update(.035);dt-=.035}if(!paused())update(dt);renderer.render(scene,cam)}requestAnimationFrame(tick)}
requestAnimationFrame(tick)
