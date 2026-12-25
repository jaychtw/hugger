// The assist view projects the same altitude sampled for the overhead camera.
const Stage=(()=>{
  'use strict';
  const {sin,cos,PI,min,max}=Math, tau=PI*2;
  const clamp=n=>min(1,max(0,n)),mix=(a,b,t)=>a+(b-a)*t;
  function smooth(a,b,t){ const p=clamp((t-a)/(b-a));return p*p*(3-2*p); }
  function disk(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
  }
  function star(c,x,y,r,color='#fff9aa'){
    c.fillStyle=color;c.beginPath();
    for(let j=0;j<8;j++){
      const a=PI*j/4,k=(j%2?.3:1)*r;
      c.lineTo(x+cos(a)*k,y+sin(a)*k*1.25);
    }
    c.closePath();c.fill();
  }
  function burst(c,x,y,r,t,laugh,low){
    if(t<0||t>2.75)return;
    c.save();c.globalAlpha=sin(PI*clamp(t/2.75))**.44;
    for(let i=0;i<(low?6:24);i++){
      let u=clamp(t/(1.7+i%7*.15)),a=i*2.4;
      let rad=r*(low?.4:(.19+.36*(1-(1-u)**4)))*(1+(i%4)*.18);
      const X=x+rad*cos(a),Y=y+rad*sin(a)+r*(low?0:(laugh?u*u*.32:-.3*u));
      const size=r*(.014+i%3*.009);
      if(i%4===0)Plush.heart(c,X,Y,size*1.4,a/12);
      else if(i%4===1)disk(c,X,Y,size*.6,'#fffdea');
      else star(c,X,Y,size,i%4===2?'#fff6c9':'#ffcf4a');
    }
    c.restore();
  }
  function glint(c,x,y,r){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#fffdec');g.addColorStop(.68,'#fffadb99');g.addColorStop(1,'#fff5bd00');
    disk(c,x,y,r,g);
  }
  function trail(c,id,x,y,s,f,t){
    const v=f.cue;
    if(v<=.01)return;
    c.save();c.translate(x,y);
    if(id==='dumpling'||id==='starship'){
      const ship=id==='starship';
      for(let i=0;i<10;i++){
        const d=(i%5)/4,dir=i<5?-1:1;
        c.globalAlpha=v*(.9-d*.38);
        const X=dir*s*(ship?.1+d*.24:.21+d*.22);
        const Y=s*(ship?.44+d*.17:-.24-d*.2)+s*.03*sin(t*12+i);
        disk(c,X,Y,s*(.055+d*.035),ship&&i%5===0?'#ffe68a':'#fffef5');
      }
    }else if(id==='puppy'){
      for(let i of [-1,1])Plush.heart(c,i*s*.39,-s*.28,s*v*.09,i*.29);
    }else{
      c.lineWidth=max(2,s*.017);c.lineCap='round';c.strokeStyle='#ffffeb';c.globalAlpha=v*.86;
      for(let i=0;i<3;i++){
        c.beginPath();const a=t*3+i*tau/3;c.arc(0,0,s*(.49+.05*i),a,a+1.12);c.stroke();
      }
    }
    c.restore();
  }
  function arms(c,w,h,id,t,open,close,palmX,palmY,far=0){
    const k=min(w,h*1.21),r=k*(w<h?.242:.19)*(1-.13*close);
    for(const side of [-1,1]){
      const wave=(id==='frog'?1.6:id==='robot'?.45:1);
      const dx=sin(t*2+side)*.008*wave;
      const dy=sin(t*2.5+side*.7)*.012*wave;
      const spread=min(w*(.325+.07*open),k*(.419+.07*open));
      const X=mix(w/2+side*(spread+k*dx),palmX+side*r*.48,close);
      const Y=mix(h*(.72+dy-.119*open+far),palmY+side*k*.011,close);
      const base=w/2+side*min(w*.45,k*(.56-.13*close));
      Plush.arm(c,id,base,h+r*.48,X,Y,r,side,close,t);
    }
  }

  function pair(c,hug,friend,x,y,s,t,kind,anim=1,low=false){
    const laugh=kind==='late'||kind==='early';
    const wobble=kind==='wobble';
    const u=clamp(anim),v=low?0:1-u;
    const dir=kind==='early'?-1:1;
    const bounce=low?0:(laugh?Math.abs(sin(8*t))*.025:sin(3*t)*.014);
    let a=low?0:sin(2.6*t)*(laugh?.083:.055);
    if(laugh)a+=dir*tau*smooth(0,1,u)*(low?0:1);
    if(wobble)a+=v*.56*sin(u*PI*3.6);
    c.save();c.translate(x+s*dir*v*.09,y+s*bounce-v*s*(laugh?.095:0));
    c.rotate(a);
    const mood=laugh?'laugh':wobble?'happy':'snug';
    if(!laugh){
      // A little face peeks over the hugger's crossed paws.
      Plush.draw(c,hug,-.118*s,-.043*s,.84*s,.14,t,mood,1,1);
      Plush.draw(c,friend,.158*s,.103*s,.575*s,-.19,t,mood);
      Plush.embrace(c,hug,0,0,s,t,friend==='starship');
      Plush.heart(c,.26*s,-.267*s,.071*s,.2);
      Plush.heart(c,.38*s,-.178*s,.041*s,.36,'#ff9896');
    }else{
      Plush.draw(c,hug,-dir*.138*s,.045*s,.792*s,-dir*.61,t,'laugh');
      Plush.draw(c,friend,dir*.19*s,-.012*s,.618*s,dir*(kind==='early'?.72:2.24),t,'laugh');
      Plush.heart(c,-.01*s,-.277*s,.066*s,-.23);
      star(c,-.4*s,-.24*s,.037*s);
      star(c,.417*s,.245*s,.036*s);
    }
    c.restore();
  }
  function sideView(c,w,h,state,f,zone){
    const compact=w<610||w<h*.88;
    const height=min(compact?178:254,h*(compact?.235:.323),w*.435);
    const width=height*.48,x=w-width-max(state.right||0,10,min(32,w*.024)),top=max(state.safe+55,h*.118);
    const level=height*.68,span=height*.525;
    c.save();c.translate(x,top);
    c.beginPath();c.roundRect(0,0,width,height,width*.45);
    c.fillStyle='#fff7dfed';c.strokeStyle='#8e5733';c.lineWidth=2.6;
    c.fill();c.stroke();c.save();c.clip();
    const off=width*.5;
    const g=c.createLinearGradient(0,0,0,height);
    g.addColorStop(0,'#6cc5e5');g.addColorStop(1,'#ffeac9');
    c.beginPath();c.roundRect(5,5,width-10,height-10,width*.435);
    c.fillStyle=g;c.fill();c.clip();
    c.fillStyle=zone?'#ff9c73':'#ffdc89';
    c.fillRect(0,level-span*.1,width,span*.2);
    c.setLineDash([2.5,4]);c.lineWidth=2;c.strokeStyle='#5d483278';c.beginPath();
    c.moveTo(off,height*.085);c.lineTo(off,level);c.stroke();c.setLineDash([]);
    for(const i of [-1,1]){
      const sx=off+width*i*.34;
      Plush.heart(c,sx,level,zone?width*.089:width*.066);
    }
    Plush.draw(c,state.hug,off,height*.84,width*.56,0,0,'happy');
    Plush.draw(c,state.friend,off+width*.4*f.x,level-span*f.z,width*.45,state.low?0:sin(f.angle)*.15,0,'happy');
    c.restore();c.restore();
  }
  function render(c,w,h,s,t){
    const {hug,friend,low,screen,result:kind,after}=s;
    const T=low?0:t,k=min(w,h),cx=w/2,cy=h*.474;
    c.clearRect(0,0,w,h);
    Breeze.draw(c,w,h,T,screen==='home',low);
    if(screen==='home'){
      if(w>h*.89)arms(c,w,h,hug,T,0,0,cx,cy,.125);
      else for(const i of [-1,1])Plush.arm(c,hug,cx+i*w*.59,h+w*.16,cx+i*w*.439,h*.89+sin(T*2+i)*4,w*.245,i,.08,T);
      return;
    }
    if(screen!=='game')return;
    const tumble=kind==='early'||kind==='late';
    const fade=kind?smooth(.47,.83,after):0;
    const f=Flight.sample(friend,s.elapsed);
    const z=f.z;
    const zone=!kind&&Flight.judge(friend,s.elapsed)==='grace';
    const scale=k*(w<h?.813:.572);
    const early=kind==='early',late=kind==='late';
    const pull=kind?smooth(0,early?.27:.15,after):0;
    const impulse=kind&&!low?sin(after*16)*Math.exp(-4*after):0;
    const bob=low?0:impulse*(tumble?.095:.046)*k;
    let size=mix(scale*(.245+.755*(1-z)**1.6),scale*(late?1.28:1.06),pull);
    let x=cx+f.x*k*(1-pull);
    let y=mix(cy-.237*h*z+f.y*k,cy+(late?.32:early?-.02:.027)*k,pull)+bob;
    let a=low?0:f.angle*(early?1-smooth(.0,.24,after):1);
    if(kind&&kind==='wobble')a+=impulse*.59;
    if(early&&!low)a-=smooth(.2,.74,after)*2;
    if(late&&!low)a+=smooth(.04,.59,after);
    if(fade<1){
      c.save();
      c.globalAlpha=1-fade;
      const mood=kind?(tumble?'oh':'snug'):friend==='dumpling'&&z>.21?'sleep':zone?'laugh':f.cue>.6?'oh':'happy';
      glint(c,x,y,size*.73);
      if(zone){
        c.save();c.translate(x,y);c.rotate(T*.45);
        for(let i=0;i<12;i++){
          const a=i*tau/12;star(c,cos(a)*size*.535,sin(a)*size*.492,size*(.029+.009*sin(T*8+i)),'#fff7ae');
        }c.restore();
      }
      if(!kind)trail(c,friend,x,y,size,f,T);
      const closing=kind?smooth(0,.178,after):0;
      if(early)arms(c,w,h,hug,T,s.open,closing,cx,cy+.155*k+bob);
      Plush.draw(c,friend,x,y,size,a,T,mood,low?1:f.stretch*(1-impulse*.26));
      if(!early)arms(c,w,h,hug,T,s.open,closing,cx,cy+(late?.22:.16)*k+bob);
      c.restore();
    }
    if(fade>0){
      c.save();c.globalAlpha=fade;
      const radius=min(h*.677,w*.96)*(1+.11*(1-fade));
      glint(c,cx,cy,radius*.71);
      pair(c,hug,friend,cx,cy,radius,T,kind,smooth(.48,tumble?1.53:1.8,after),low);
      c.restore();
    }
    if(kind)burst(c,cx,cy,k*.79,after-(early?.16:0),tumble,low);
    if(!kind&&s.assist)sideView(c,w,h,s,f,zone);
  }
  return {render,pair};
})();
