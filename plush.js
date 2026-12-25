// Original plush characters. All joints use a 200-unit square with the origin at its center.
const Plush = (() => {
  'use strict';
  const sin=Math.sin,cos=Math.cos,pi=Math.PI,tau=2*pi;
  const ink='#75351f',bean='#482319',vanilla='#fff1d3';
  const fur={
    bear:['#ffe092','#f7a552','#be592e'],
    frog:['#e0f595','#9fda6a','#539e61'],
    panda:['#ffbb63','#f57437','#aa362a'],
    robot:['#fff8cf','#ffc759','#e17532'],
    kitten:['#ffdf95','#ffa23b','#e16926'],
    puppy:['#fff0ba','#f7c069','#d4743e'],
    milk:['#fffef7','#fff2d7','#f3bc94'],
    cream:['#fffdf6','#fff4df','#facf9d'],
    cocoa:['#bc7653','#83432f','#502629'],
    mint:['#d2fbda','#79d7c4','#358ba0'],
    rose:['#ffc19a','#ff5f59','#ca2e31'],
    cloud:['#fff','#fff8ee','#c6d9f8'],
    steel:['#f1fbff','#a8bddd','#6578a0'],
  };
  let c;
  function set(ctx){c=ctx;c.lineJoin='round';c.lineCap='round';}
  function place(x,y,a=0,sx=1,sy=sx){ c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy); }
  function end(){ c.restore(); }
  function grad(stops,x,y,X,Y){
    const g=c.createLinearGradient(x,y,X,Y);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  function coat(type,y=-75,h=150){return grad(fur[type],-10,y,15,y+h);}
  function paint(fill,stroke,w){
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke && w){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
  }
  function oval(x,y,rx,ry,fill,stroke=null,w=3,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);paint(fill,stroke,w);
  }
  function box(x,y,w,h,r,fill,stroke,lw=3){
    c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,stroke,lw);
  }
  const paths=new Map();
  function path(d,fill,stroke=null,w=3){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    const p=paths.get(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p);}
  }
  function line(d,col,w=2){path(d,null,col,w);}
  function pair(f){for(const i of [-1,1]){place(0,0,0,i,1);f(i);end();}}
  function star(x,y,r,fill='#ffe278',stroke='#b75c22'){
    c.beginPath();
    for(let j=0;j<10;j++){
      const a=pi*j/5,d=r*(j%2?.57:1);
      c.lineTo(x+d*sin(a),y-d*cos(a));
    }
    c.closePath();paint(fill,stroke,r*.17);
  }
  function heart(ctx,x,y,r,a=0,color='#fa6262'){
    set(ctx);place(x,y,a,r/20);
    path('M0 -10C-14 -30 -38 -5 0 20C38 -5 14 -30 0 -10',color,'#b53639',2.1);
    oval(-10,-9,4.5,2.5,'#fff7df',null,0,-.58);end();
  }
  function cheek(x,y,w,h){
    oval(x,y,w,h,'#ff877aaf');
    place(x,y,0,w/10,h/6);
    line('M-6 2L-3 -2 M-1 2L2 -2 M4 2L7 -2','#ed6352a8',1.25);end();
  }
  function eye(mood,t,look=0){
    const dy=mood==='watch'?-3:0;
    if(mood==='laugh')line('M-8 1Q0 -11 8 1',bean,4.3);
    else if(mood==='snug'||mood==='sleep'||sin(t*1.9)>.994)line('M-8 0Q0 8 8 0',bean,3.4);
    else{
      place(look,dy);
      const wide=mood==='oh'?1.18:1;
      oval(0,0,7.7*wide,9.8*wide,grad(['#321711','#54291c','#924021'],0,-9,0,10),bean,1.25);
      oval(-2,-4,3.2,3.3,'#fff');oval(2,5,1.6,1.5,'#ffca8b');end();
    }
  }
  function face(x,y,s,mood,t,nose=false,look=0){
    place(x,y,0,s);
    pair(i=>{
      cheek(42,13,11.7,7.7);place(28,0);eye(mood,t,i*look);end();
      if(mood==='oh')line('M23 -19Q28 -23 33 -20',bean,2.5);
    });
    if(nose){
      path('M-6 0Q-6 -5 0 -5Q7 -5 6 0Q1 7 -2 4Z',nose==='cat'?'#ed7764':bean);
      oval(-2,-2,1.8,1,'#fff1cfbd');line('M0 3L0 8',bean,1.9);
    }
    place(0,nose?9:7);
    if(mood==='oh')oval(0,7,5.3,6.3,'#853835',bean,2);
    else if(mood==='snug'||mood==='sleep')line(nose?'M-10 0Q-6 8 0 1Q6 8 10 0':'M-8 0Q0 10 8 0',bean,2.6);
    else{
      const laughing=mood==='laugh';place(0,0,0,laughing?1.15:1,laughing?1.17:1);
      path('M-13 0Q-6 3 0 -1Q6 3 13 0C13 28 -13 28 -13 0Z','#952f2a',bean,2.2);
      path('M-10 11Q0 3 10 11Q0 25 -10 11','#ff8381');end();
    }
    end();end();
  }
  function dumpling(t,mood){
    const pastry=coat('milk',-56,133);
    pair(i=>oval(29,57,17,14,pastry,ink,3.2,.2*i));
    path('M-75 15C-75 -28 -44 -40 -21 -59Q-9 -78 0 -68Q12 -79 19 -60C41 -43 71 -36 76 8C82 51 43 68 0 68C-44 68 -75 52 -75 15',pastry,ink,3.6);
    path('M-52 -24Q-26 -46 -18 -54Q-18 -40 -52 -24M-26 -25Q-8 -46 -7 -59Q2 -36 -26 -25M9 -59Q29 -40 26 -27Q10 -37 9 -59M23 -47Q41 -42 50 -23Q27 -34 23 -47','#f5c398');
    line('M-61 -11Q-56 -20 -48 -25M-66 2L-65 -2','#fff',5);
    pair(i=>{
      place(62,30,-.69+.22*sin(t*5+i));
      path('M-7 -5C-5 -41 37 -29 23 0Q19 13 5 16',coat('milk',-25,50),ink,3);end();
    });face(0,3,1.08,mood,t);
  }
  function kitten(t,mood){
    place(33,21,.16*sin(4*t));
    const tail='M0 0C44 3 51 -32 44 -45';
    line(tail,ink,23);line(tail,'#ffaf4d',17);
    line('M41 -29L53 -31M32 -14L43 -10M17 -7L22 6','#cf5d23',4);end();
    oval(0,19,50,36,coat('kitten',-12,60),ink);
    path('M-91 28L0 51L92 28L0 85Z','#d69e6f',ink);
    path('M-97 25L2 8L96 26L7 53L0 84L-9 53Z',coat('cream',12,55),ink,3.3);
    path('M0 82L-21 32L1 22L19 33Z','#fffdf2',ink,2.5);
    line('M-6 50L0 73L5 49','#f4c58c',3);
    place(0,-23,.06*sin(t*2.9));
    const head=coat('kitten',-65,125);
    pair(()=>{
      path('M24 -43Q40 -64 58 -60Q69 -53 56 -9Z',head,ink,3.5);
      path('M35 -37Q45 -50 54 -51Q56 -43 50 -25Z','#ff8e83');
    });
    path('M-65 1C-65 -23 -36 -49 0 -49C36 -49 65 -23 65 1C67 64 -67 64 -65 1',head,ink,3.4);
    path('M-57 19C-48 -4 -20 4 -10 -12Q0 -30 11 -12C23 5 46 -4 57 19C47 53 -44 53 -57 19','#fff4dd');
    pair(()=>{
      path('M13 -46Q24 -48 29 -42L18 -26Q12 -20 13 -46M62 -8L45 -10L63 0M62 2L49 6L62 11','#d76320');
      line('M49 7L72 2M50 14L71 18','#853920',2.3);
    });
    path('M-7 -47Q0 -8 7 -47','#d76320');
    face(0,-.3,.89,mood,t,'cat');end();
    pair(()=>{oval(33,25,16,12,coat('milk',13,26),ink,3,-.2);line('M28 31L29 36M36 32L38 35','#b2764a',1.7);});
  }
  function cloud(t,mood){
    place(-7,12,.26*sin(2*t));
    pair(()=>{line('M22 18L31 55','#92535a',2);star(31,59,12);});end();
    path('M-62 -16C-58 -55 -29 -61 -14 -52C6 -84 56 -68 56 -26C92 -30 101 15 75 31Q66 51 40 45C33 67 -14 67 -26 47Q-51 59 -66 36C-101 33 -101 -12 -62 -16Z',coat('cloud',-40,107),'#745061',3.5);
    line('M-53 -23Q-46 -47 -25 -43M-9 -41Q6 -66 30 -53','#fff',6);
    pair(i=>{place(59,24,.14*sin(t*4+i));path('M-6 -1C-4 -21 29 -19 19 1Q14 10 4 11',coat('cloud',-6,23),'#82616e',2.4);end();});
    star(49,-34,14);face(0,-3,1,mood,t);
  }
  function puppy(t,mood){
    const f=coat('puppy',-85,140);
    place(0,0,0,.88,.88);
    place(28,43,.5*sin(t*12));line('M0 7Q20 -17 42 -1',ink,19);line('M0 7Q20 -17 42 -1','#f0a357',13);end();
    oval(0,46,47,38,f,ink);oval(0,50,30,30,vanilla);
    pair(i=>{
      oval(33,71,19,19,coat('puppy',52,42),ink);
      oval(33,75,9,8,'#ef8264');
      place(39,27,.36*sin(t*10+i));
      oval(14,0,23,15,coat('milk',-15,30),ink,3,-.4);end();
    });
    path('M-46 15Q0 25 46 15Q40 41 5 54Q-30 48 -46 15',coat('mint',16,40),ink);star(5,41,9);
    place(0,-17,.08*sin(t*7));oval(0,-4,68,56,f,ink,3.7);
    pair(i=>{
      place(49,-38,.33*sin(t*10+i));path('M-6 -5C27 -40 62 9 45 27Q27 45 10 17Z',coat('cocoa',-20,50),ink);end();
    });
    path('M-40 26Q-46 1 -17 -6Q-7 -9 -7 -58L8 -58Q5 -6 20 -5Q43 -3 40 23Q7 66 -40 26',vanilla);
    face(0,-4,1.1,mood,t,true);
    if(mood==='laugh'||mood==='happy')path('M-9 25Q-12 40 1 41Q12 40 10 24','#ff7971',ink,1.8);
    end();end();
  }
  // Embroidered heat shield, paired flaps, cloth tag and soft engine bells.
  function starship(t,mood){
    const steel=coat('steel',-80,158),edge='#423346';
    pair(()=>{
      place(19,46,.09*sin(t*4));
      path('M5 -27Q19 -27 30 -6L43 20Q46 38 30 33L7 26Z',steel,edge,3.3);
      path('M14 -21L34 25L9 20Z','#687795');
      c.setLineDash([2,4]);line('M22 -9L38 24L35 28L18 24','#fffbec',2);end();
      path('M22 -59Q29 -64 35 -54L50 -27Q56 -12 29 -21Z',steel,edge);
      path('M33 -47L44 -26L31 -29Z','#6e809d');
    });
    place(36,44,-.22);box(0,-6,17,12,2,vanilla,edge,1.6);heart(c,10,0,4);end();
    for(const x of [-19,0,19]){
      place(x,73);path('M-6 -5L-10 11Q-9 17 9 12L6 -5',coat('steel',0,24),edge,3);
      oval(0,12,7,3,'#ffae7d',edge,1.7);end();
    }
    const hull='M0 -90C24 -89 36 -47 36 -17L36 60Q36 79 0 78Q-36 79 -36 60L-36 -17C-36 -47 -24 -89 0 -90Z';
    path(hull,grad(['#8d9bb5','#eff9ff','#fffaf0','#abbdd3','#637797'],-37,0,43,0),edge,3.4);
    c.save();c.clip(paths.get(hull));
    path('M-33 -17Q6 -11 18 -23L9 -30Q29 -28 26 -80L46 -80L44 84L22 80L25 24Q8 11 -34 20Z','#38435d');
    box(-36,-24,72,52,19,'#354056');
    line('M-28 -42Q0 -37 31 -42M-36 38Q0 45 36 38M-35 60Q0 65 35 60','#627089ac',1.2);
    for(let j=0;j<4;j++)box(-19+j*10,-52,7,7,2,'#384661');
    c.setLineDash([2,3]);
    line('M-29 -10Q-30 -19 -15 -19H16Q30 -19 30 -8V6Q30 22 16 22H-16Q-31 22 -30 7Z','#c3d2e0',1.3);
    line('M-28 30V57Q-28 71 0 71Q27 71 27 57V29M-25 -32Q-24 -65 -3 -85','#596884',1.7);
    line('M31 32V58Q31 66 22 71M29 -31L18 -60','#fff',1.6);end();
    star(0,51,9,'#ffcd66','#86502e');
    pair(()=>{
      cheek(20,8,5.5,3.5);
      if(mood==='snug'||mood==='sleep')line('M8 -3Q13 3 18 -3','#fefbee',2.8);
      else if(mood==='laugh')line('M8 -2Q13 -9 18 -2','#fefbee',2.8);
      else{oval(13,-3,3.8,5.4,'#fff8d8');oval(14,-5,1.4,1.4,'#fff');}
    });
    if(mood==='oh')oval(0,8,3,3.5,'#ffcdbe');
    else if(mood==='laugh')path('M-6 5Q0 8 6 5Q0 24 -6 5','#ff958d','#fff',1.7);
    else line('M-5 6Q0 13 5 6','#ffecd2',2.3);
  }
  const tint = id=>id==='panda'?'cocoa':id;
  function pads(type){
    const color=type==='frog'?'#ffe889':type==='panda'?'#ffa68b':'#fc8e77';
    oval(0,3,9,8.5,color);
    oval(-10,-6,4.4,4.7,color); oval(0,-11,4.7,4.7,color);oval(10,-6,4.4,4.7,color);
  }
  function hugger(type,t,mood,hugging,look){
    const watching=mood==='watch';
    const f=coat(type,-85,119), base=tint(type),metal=type==='robot';
    if(type==='panda') {
      const tail='M20 52Q82 83 75 12';line(tail,ink,36);line(tail,'#f37830',30);
      line('M48 42L41 69M62 37L77 57M61 23L89 22','#943e2b',9);
    }
    oval(0,39,51,43,coat(base,5,83),ink);
    oval(0,50,31,26,vanilla);
    if(metal) heart(c,0,46,13);
    pair(i=>{
      place(40,64,.35+.12*cos(t*3+i));
      oval(0,0,24,23,coat(base,-28,51),ink);
      oval(0,2,18,18,metal?'#748692':vanilla);
      if(metal)star(0,1,9);else pads(type);end();
    });
    if(!metal) {
      const color=type==='panda'?'mint':'rose';
      place(27,20,.18*sin(t*4));
      path('M0 3Q18 -12 32 1T65 3Q58 35 32 25T0 5',coat(color,-5,38),ink,2.6);end();
      path('M-45 6Q-46 31 4 38Q19 41 41 12Z',coat(color,11,31),ink,2.5);
      oval(21,30,11,10,coat(color,20,19),ink,2);
    }
    place(0,watching?-25:-23,.045*sin(t*2)+.014*look);
    if(type==='frog'){
      path('M-66 8Q-70 -11 -48 -30C-59 -80 -3 -78 0 -48C6 -78 56 -79 51 -28Q74 -9 68 14C60 64 -60 63 -66 8Z',f,ink,3.4);
      oval(0,23,54,21,'#f7ffca');
      pair(i=>{oval(28,-39,17,18,'#ffffe9');place(28,-39);eye(mood,t,i*look);end();cheek(44,3,12,8);});
      if(watching||mood==='laugh'||mood==='happy')path('M-26 1Q0 7 26 1Q0 53 -26 1','#ff7565',ink);
      else line('M-31 0Q0 24 31 0',bean,3);
      star(51,-50,12);
    } else if(metal){
      line('M0 -42L0 -60',ink,6);oval(0,-60,10,10,coat('rose',-70,19),ink);
      pair(()=>box(48,-23,21,43,9,coat('mint',-23,42),ink));
      box(-60,-47,120,90,30,f,ink,3.5);
      box(-51,-34,102,63,24,'#423042',ink);
      pair(i=>{
        if(mood==='snug')line('M14 -8Q20 1 28 -8','#97ffda',4);
        else if(mood==='laugh')line('M14 -7Q20 -18 28 -7','#97ffda',4);
        else box(16+i*look,watching?-20:-15,10,17,5,'#97ffda');
        oval(31,6,8,4,'#f68e81');
      });line('M-9 4Q0 19 9 4','#ffe29f',3.8);
      line('M-44 -33Q-39 -40 -26 -40','#ffffd8',3.4);
    } else {
      pair(()=>{
        if(type==='panda'){
          path('M24 -38Q58 -83 63 -58Q68 -41 54 -9Z','#fff0cc',ink);
          path('M37 -37Q58 -65 56 -50L50 -23Z','#8b4736');
        }else{
          oval(46,-38,25,24,coat('bear',-63,49),ink);
          oval(46,-38,14,14,'#ff9481','#a64d2c',2);
        }
      });
      path('M-66 4Q-63 -43 -16 -49Q-2 -67 -5 -52Q9 -63 9 -49Q56 -49 66 -1C80 69 -80 67 -66 4Z',f,ink,3.3);
      line('M-55 -16Q-44 -36 -22 -40','#ffe49b',3.4);
      if(type==='panda'){
        pair(()=>{
          path('M10 6Q34 -9 45 -27Q76 -4 56 25L32 37Z',vanilla);
          oval(24,-14,9,5,vanilla,null,0,.1);
          oval(27,10,11,16,'#9c472d',null,0,-.38);
        });
      }else pair(()=>line('M21 -16Q26 -20 32 -17',ink,2.7));
      oval(0,17,26,24,vanilla);
      face(0,watching?-2:1,.96,mood,t,true,look);
    }
    end();if(hugging)return;
    pair(i=>{
      place(43,27,-.3+.15*sin(4*t+i));
      oval(13,4,24,17,coat(base,-21,45),ink);oval(28,-2,19,18,metal?'#91e8df':vanilla,ink);
      if(metal)heart(c,28,-2,10);else {place(28,-1,.9);pads(type);end();}end();
    });
  }
  const friends={dumpling,kitten,cloud,puppy,starship};
  function draw(ctx,id,x,y,size,angle=0,t=0,mood='happy',stretch=1,hugging=false,look=0) {
    set(ctx);place(x,y,angle,size/200/Math.sqrt(stretch),size/200*stretch);
    if(friends[id])friends[id](t,mood);else hugger(id,t,mood,hugging,look);
    end();
  }
  // Arms in body coordinates. Shoulder, elbow and wrist stay attached while
  // the paw rolls from pads-forward to a closed mitt around the plush.
  function reach(ctx,type,x,y,size,angle,side,pose,part='all'){
    set(ctx);
    place(x,y,angle,side*size/200,size/200);
    const {wx,wy,ex,ey,roll,turn,curl}=pose;
    const base=tint(type),metal=type==='robot',green=type==='frog';
    const thick=(green?32:metal?34:39)-curl*6;
    const startX=37,startY=33;
    const sleeve=grad(fur[base],ex-14,ey-26,ex+7,ey+39);
    // Two quadratic arcs meet at the elbow.
    function stroke(color,width){
      c.beginPath();c.moveTo(startX,startY);
      c.quadraticCurveTo(ex,ey+(startY-ey)*.27,ex,ey);
      c.quadraticCurveTo(ex+(wx-ex)*(.14+.23*curl),ey+(wy-ey)*.59+curl*11,wx,wy);
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    if(part!=='mitt'){
      stroke(ink,thick+6);stroke(sleeve,thick);
      if(metal){
        oval(ex,ey,19,18,coat('mint',ey-19,37),ink,2.6);
        oval(ex,ey,9,9,'#ffe39a',ink,2.4);
        oval(ex,ey,3,3,ink);
      }else{
        place(ex,ey,0,1-curl*.68);
        if(green){
          oval(4,0,5,6,'#45986599');oval(9,-9,3,4,'#45986599');
        }else{
          line('M-11 2Q-11 12 -19 15','#fffbdc77',3.2);
        }
        end();
      }
    }
    if(part==='sleeve'){end();return;}
    place(wx,wy,turn,1-.30*curl);
    const r=metal?25:green?26:27;
    const paw=coat(base,-32,58);
    if(metal){
      box(-24,3,48,24,10,coat('mint',4,22),ink,2.7);
      for(let i=-1;i<=1;i++)box(i*15-7,-31+5*Math.abs(i),14,25,7,paw,ink,2.8);
      box(-24,-14,48,33,13,paw,ink,3);
    }else{
      const pawPath=green?
        'M-19 16Q-23 12 -25 -4C-39 -22 -18 -33 -11 -17L-9 -13C-13 -39 13 -38 10 -14C22 -34 39 -14 25 -2Q22 12 18 18Q-2 30 -19 16Z':
        'M-26 4C-32 -8 -25 -27 -12 -22C-9 -35 10 -35 12 -22C27 -26 33 -7 26 5C23 31 -22 30 -26 4Z';
      path(pawPath,paw,ink,3.1);
      line('M-7 -25Q-3 -30 3 -28','#fff7cf',2.6);
    }
    if(roll<1){
      c.save();c.globalAlpha=1-roll;
      if(metal)heart(c,0,1,10);
      else{
        oval(0,-2,r*.83,r*.75,green?'#c6ed86':type==='panda'?'#a15d45':'#ffe4b2');
        place(0,-1,0,1.21);pads(type);end();
      }
      c.restore();
    }
    if(roll>0){
      c.save();c.globalAlpha=roll;
      line('M-12 -21L-10 -16M12 -21L10 -16',ink,2);
      if(metal)oval(0,0,7,7,'#81dac7',ink,2);
      else line('M-20 -10Q-22 -6 -20 -2','#fff7cd91',3.4);
      c.restore();
    }
    end();end();
  }
  function embrace(ctx,type,x,y,size,t,ship){
    set(ctx);place(x,y,0,size/200);
    const base=tint(type),coatColor=coat(base,12,55);
    // One arm wraps around the back, the other tucks under the chin.
    place(0,0,.03*sin(4*t));
    path('M-54 9C-87 26 -39 70 5 63Q36 56 15 36C-7 22 -29 38 -39 15',coatColor,ink,2.5);
    line('M8 38Q16 41 14 45M6 44Q15 48 12 51',ink,1.35);
    line('M-47 23Q-42 31 -29 34','#fff3c976',3.5);end();
    place(ship?-17:0,0,-.03*sin(t*4));
    path('M68 22C93 28 75 66 51 62Q37 60 42 45Q45 38 55 35Q60 29 68 22',coatColor,ink,2.5);
    line('M42 45Q47 40 52 41M42 51Q47 45 51 47',ink,1.35);end();
    end();
  }
  return {draw,reach,heart,embrace};
})();
