// Deterministic UI smoke tests. No browser, local network or dependencies needed.
// The tiny DOM below exercises event routing and time. It does not measure layout.
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=process.env.HUGGER_HTML
 ? Array.from(fs.readFileSync(process.env.HUGGER_HTML,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]).join('\n')
 : ['flight','plush','breeze','profile','stage','sound','game'].map(n=>fs.readFileSync(path.join(__dirname,'..',n+'.js'),'utf8')).join('\n');

function setup(save={},block=false) {
 const events={},els={},tick={now:100},noop=()=>{};
 const canvas=new Proxy({},{get:()=>()=>({addColorStop:noop})});
 let frame;
 class Element {
  constructor(id,tagName='DIV'){this.id=id;this.tagName=tagName;this.dataset={};this.classList={toggle:noop};this.nodes=[];}
  set innerHTML(s){
   this.html=s;this.nodes=[];
   for(const match of s.matchAll(/<(button|div|canvas|input)\b([^>]*)>/g)){
    const [,tag,attrs]=match,id=attrs.match(/\bid="(.*?)"/)?.[1]||'';
    const el=new Element(id,tag.toUpperCase());
    el.width=Number(attrs.match(/width="(\d+)"/)?.[1]||300);el.height=Number(attrs.match(/height="(\d+)"/)?.[1]||150);
    if(id)els[id]=el;
    for(const key of attrs.matchAll(/data-(\w+)="(.*?)"/g))el.dataset[key[1]]=key[2];
    this.nodes.push(el);
   }
  }
  querySelectorAll(q){return this.nodes.filter(el=>q.slice(6,-1) in el.dataset);}
  querySelector(){return null;}
  getContext(){return canvas;}
  addEventListener(type,f){events[type]=f;}
  focus(){document.activeElement=this;}
  matches(){return false;}
  closest(){return this;}
  replaceChildren(){this.innerHTML='';}
  showModal(){this.open=true;}
  close(){this.open=false;}
  setPointerCapture(){}
 }
 for(const id of ['world','ui','popup','status'])els[id]=new Element(id);
 Object.assign(els.world,{clientWidth:390,clientHeight:844});
 const document={getElementById:id=>els[id],documentElement:new Element(),body:new Element(),addEventListener:Element.prototype.addEventListener};
 const context={document,devicePixelRatio:1,matchMedia:()=>({matches:false}),Path2D:class{},getComputedStyle:()=>({top:12}),
  performance:{now:()=>tick.now},addEventListener:document.addEventListener,requestAnimationFrame:fn=>frame=fn,
  localStorage:{getItem:()=>{if(block)throw Error('unavailable');return save.json;},setItem:(k,v)=>{if(block)throw Error('unavailable');save.json=v;}}
 };
 context.window=context;
 vm.runInNewContext(source,context);
 const sounds=[];
 const play=context.HugSound.play;
 context.HugSound.play=(id,...args)=>{sounds.push(id);play(id,...args);};
 function find(key){
   const root=els.popup.open?els.popup:els.ui;
   const el=root.nodes.find(el=>el.dataset.do===key);
   assert.ok(el,'Missing visible action '+key);
   return el;
 }
 function event(name,params={}){events[name]({target:document.body,preventDefault:noop,pointerId:1,isPrimary:true,button:0,code:'Space',...params});}
 function advance(n){while(n>0){let delta=Math.min(n,80);n-=delta;tick.now+=delta;frame(tick.now);}}
 return {sounds,click:key=>event('click',{target:find(key)}),event,advance,els,document,
 down:(pointerType='touch')=>event('pointerdown',{target:find('catch'),pointerType}),up:()=>event('pointerup')};
}

test('Starship, hold/release, album reload, language and photo replay',()=>{
 const saves={},g=setup(saves);
 g.click('play');g.click('pick.friend.starship');g.click('start');g.down();
 g.advance(5800);assert.match(g.els.hint.html,/Let go/);g.up();g.advance(1780);
 assert.match(g.els.ui.html,/Graceful Hug/);
 const record=JSON.parse(saves.json);assert.equal(record.total,1);
 assert.equal(record.book['bear.starship.grace'].kind,'grace');
 const b=setup(saves);b.click('album');b.click('lang');
 assert.match(b.els.ui.html,/完美擁抱/);
 b.click('photo.bear.starship.grace');b.click('pair');
 assert.match(b.els.ui.html,/星艦玩偶/);
 b.advance(7100);b.advance(1800);assert.match(b.els.ui.html,/滾成一團/);
 assert.equal(Object.keys(JSON.parse(saves.json).book).length,2);
});
test('Space, early tumble, wobble and unattended lap',()=>{
 const save={},g=setup(save);
 g.event('keydown');g.event('keydown');g.advance(200);
 g.event('keydown');g.event('keyup');g.advance(1500);
 assert.match(g.els.ui.html,/Boop &amp; Tumble|Boop & Tumble/);
 g.click('again');g.advance(4710);g.down('mouse');g.up();g.advance(1600);
 assert.match(g.els.ui.html,/Wobbly Save/);g.click('next');g.advance(9000);
 assert.match(g.els.ui.html,/Lap Pileup/);
 assert.equal(JSON.parse(save.json).total,3);
});
test('pause, pointer cancellation, settings, and storage fallback',()=>{
 const g=setup({},true);
 g.click('settings');g.click('mute');g.click('low');g.click('assist');g.click('yes');
 g.click('play');g.click('pick.friend.cloud');assert.match(g.els.tip.textContent,/2 more/);
 g.click('start');g.advance(3600);g.down();g.event('pointercancel');g.advance(9000);
 assert.ok(g.els.popup.open);g.click('resume');g.event('blur');g.advance(8000);
 g.click('resume');g.advance(1580);g.down();g.up();g.advance(1800);assert.match(g.els.ui.html,/Graceful Hug/);
 g.click('album');assert.match(g.els.ui.html,/1 \/ 40/);assert.match(g.els.ui.html,/unavailable/);
});
test('nine rounds unlock every choice even when all end in tumbles',()=>{
 const save={},g=setup(save);g.click('play');g.click('start');
 for(let n=1;n<=9;n++){
  g.advance(6800);g.advance(1470);
  if(n<9)g.click('again');
 }
 g.click('change');assert.doesNotMatch(g.els.ui.html,/ locked/);
 assert.equal(JSON.parse(save.json).total,9);
});
test('all 40 memories can be collected',()=>{
 const save={json:JSON.stringify({total:9})},g=setup(save);
 g.click('play');
 for(const hug of ['bear','frog','robot','panda']){
  for(const [id,delay] of Object.entries({dumpling:4400,kitten:5200,cloud:6400,puppy:5600,starship:5000})){
   g.click('pick.hug.'+hug);g.click('pick.friend.'+id);g.click('pick.sky.twilight');g.click('start');
   g.advance(820+delay);g.down();g.up();g.advance(1520);assert.match(g.els.ui.html,/Graceful Hug/);
   g.click('again');g.advance(240);g.down();g.up();g.advance(1520);g.click('change');
  }
 }
 const photos=JSON.parse(save.json).book;assert.equal(Object.keys(photos).length,40);
 g.click('album');assert.match(g.els.ui.html,/40 \/ 40/);
});

test('landing and reward wait for contact and fire once per round',()=>{
 for (const [elapsed,kind,delay] of [[5000,'grace',250],[4470,'wobble',250],
                                      [3100,'early',238],[5810,'late',85]]) {
  const save={},g=setup(save);
  g.click('play');g.click('pick.friend.starship');g.click('start');
  g.advance(820+elapsed);g.down();g.up();g.advance(delay-5);
  assert.equal(g.sounds.includes(kind),false);
  assert.equal(JSON.parse(save.json).total,0);
  g.advance(10);
  assert.equal(g.sounds.at(-1),kind);
  assert.equal(JSON.parse(save.json).total,1);
  g.advance(2200);
  assert.equal(g.sounds.filter(id=>id===kind).length,1);
  assert.equal(JSON.parse(save.json).total,1);
 }
});
