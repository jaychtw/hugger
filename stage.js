// The assist view projects the same altitude sampled for the front-facing camera.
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
  // The observer stays below the catch. Two linked paws, a face and the
  // approaching toy share one continuous view, even during the roll.
  function render(c,w,h,s,t){
    const {hug,friend,low,screen,result:kind,after}=s;
    const T=low?0:t,k=min(w,h),cx=w/2;
    c.clearRect(0,0,w,h);
    Breeze.draw(c,w,h,T,screen==='home',low);
    if(screen!=='game')return;
    const f=Flight.sample(friend,s.elapsed),z=f.z;
    const zone=!kind&&Flight.judge(friend,s.elapsed)==='grace';
    const early=kind==='early',late=kind==='late',laugh=early||late;
    const u=kind?after:0;
    const grab=kind?smooth(0,early?.154:.176,u):0;
    const gather=kind?smooth(early?.24:.074,laugh?.63:.56,u):0;
    const impact=kind?max(0,u-(early?.238:.085)):0;
    const spring=low?0:sin(impact*17)*Math.exp(-6*impact);
    const sway=low?0:sin(T*2.6)*(laugh?.083:.055)*gather;
    const tilt=kind==='wobble'&&!low?.52*sin(impact*11)*Math.exp(-3.2*impact):0;
    const direction=early?-1:1;
    const roll=laugh&&!low?direction*tau*smooth(.37,1.39,u):0;
    const settle=sin(PI*gather);
    const resultSize=min(h*.66,w*.96);
    const heroSize=min(h*.43,w*.639);
    const scale=min(h*.344,w*.481)*(friend==='kitten'?.93:1);
    const ny=h*(w<h*.79?.68:.665),cy=h*.474;
    const lift=heroSize*(.57+.076*s.open);
    const approach=1-clamp(z);
    // The landing point is just above the hugger's forehead. On very
    // tall screens the open sky takes up the extra vertical distance.
    const high=h*min(.295,(w<=h?.232:.20)+max(0,h/w-1)*.04);
    const landing=ny-heroSize*.79;
    const bob=sin(T*2.82)*heroSize*.009;
    const cameraLift=low?0:resultSize*(spring*.044+settle*(laugh?-.048:.035));
    const anchorY=cy+(low?0:gather*resultSize*(laugh?Math.abs(sin(8*T))*.025:sin(3*T)*.014));
    const body=mix(heroSize,(laugh?.792:.84)*resultSize,gather);
    const angle=mix(0,laugh?-direction*.61:.14,gather);
    const drop=max(0,-z);
    const preX=cx+f.x*k*.12-heroSize*.08*smooth(.09,.45,drop);
    const preY=ny+bob-.02*heroSize*s.open;
    const endX=cx-(laugh?direction*.138:.118)*resultSize;
    const endY=anchorY+(laugh?.045:-.043)*resultSize;
    const hx=mix(preX,endX,gather)-(laugh?0:grab*(1-gather)*heroSize*.20);
    const hy=mix(preY,endY,gather)+cameraLift;
    const destX=cx+(laugh?direction*.19:.158)*resultSize;
    const destY=anchorY+(laugh?-.012:.103)*resultSize;
    const aimX=cx+f.x*k+heroSize*.305*smooth(.09,.45,drop);
    const aimY=mix(high,landing,approach)+f.y*k+drop*heroSize*.73;
    const at=early?smooth(0,.238,u):grab;
    let x=mix(aimX,cx+(late?.34:early?0:.048)*heroSize,at);
    let y=mix(aimY,late?ny+heroSize*.09:ny-heroSize*(early?.837:.73),at);
    x=mix(x,destX,gather);
    y=mix(y,destY,gather)+cameraLift-(low||!early?0:k*.095*settle);
    const size=mix(mix(scale*(.36+.64*approach**1.55),scale,at),
      resultSize*(laugh?.618:.575),gather);
    const spin=low?0:Math.atan2(sin(f.angle),cos(f.angle));
    const a=mix(spin,low?0:laugh?direction*(early?.72:2.24):-.19,gather);
    const mood=kind?(laugh?(u>.34?'laugh':'oh'):kind==='wobble'?'happy':'snug'):
      friend==='dumpling'&&z>.21?'sleep':zone?'laugh':f.cue>.6?'oh':'happy';
    const reaction=kind?mood:'watch';

    c.save();
    if(kind){
      c.translate(cx,cy);c.rotate(roll+tilt+sway);c.translate(-cx,-cy);
    }
    glint(c,hx,hy,body*.79);
    if(!kind)glint(c,x,y,size*.72);
    if(zone){
      c.save();c.translate(x,y);c.rotate(T*.45);
      for(let i=0;i<12;i++){
        const p=i*tau/12;
        star(c,cos(p)*size*.525,sin(p)*size*.491,size*(.033+.01*sin(T*8+i)));
      }c.restore();
    }
    const gaze=low||kind?0:max(-3.5,min(3.5,(x-hx)/k*16));
    Plush.draw(c,hug,hx,hy,body,angle,T,reaction,1-spring*.065,true,gaze);
    if(!kind)trail(c,friend,x,y,size,f,T);
    const paw=(side,part)=>{
        const flex=sin(T*3+side)*(hug==='frog'?4:2);
        const spread=(hug==='frog'?105:99)+16*s.open;
        const farX=spread+flex,farY=-200*lift/heroSize+flex;
        // Convert the moving contact point to shoulder-local coordinates.
        const offset=(side*(x-hx)+scale*(friend==='starship'?.282:.355))*200/body;
        const level=(early?-116:late?20:-111);
        const shutX=early?24:max(8,offset);
        const reach=mix(farX,shutX,grab);
        const raised=mix(farY,level,grab);
        const holdX=side<0?-35:(friend==='starship'?96:110);
        const end=side<0?62:45;
        const scoop=smooth(0,1,gather);
        const wx=mix(reach,laugh?72:holdX,scoop);
        const wy=mix(raised,laugh?18:end,gather)+(laugh?0:21*settle);
        const ex=mix(mix(83+6*s.open,82,grab),laugh?55:side<0?54:89,gather);
        const ey=mix(-1+flex,side<0?38:24,gather);
        const turn=mix(-.23-.12*s.open,-1.05,grab);
        Plush.reach(c,hug,hx,hy,body,angle,side,{
          wx,wy,ex,ey,turn:mix(turn,laugh?.72:side<0?-1.47:-1.99,gather),
          roll:laugh?grab*(1-gather):grab, curl:gather
        },part);
    };
    if(laugh){paw(-1);paw(1);}else paw(1,'sleeve');
    Plush.draw(c,friend,x,y,size,a,T,mood,low?1:mix(f.stretch,1,gather)*(1-spring*.19));
    if(!laugh){paw(-1);paw(1,'mitt');}
    if(kind&&gather>.18){
      const r=resultSize*smooth(.18,1,gather);
      if(laugh){
        Plush.heart(c,cx-.01*r,anchorY-.277*r,.066*r,-.23);
        star(c,cx-.4*r,anchorY-.24*r,.037*r);
        star(c,cx+.417*r,anchorY+.245*r,.036*r);
      }else{
        Plush.heart(c,cx+.26*r,anchorY-.267*r,.071*r,.2);
        Plush.heart(c,cx+.38*r,anchorY-.178*r,.041*r,.36,'#ff9896');
      }
    }
    c.restore();
    if(kind)burst(c,cx,cy,k*.79,u-(early?.16:0),laugh,low);
    if(!kind&&s.assist)sideView(c,w,h,s,f,zone);
  }
  return {render,pair};
})();
