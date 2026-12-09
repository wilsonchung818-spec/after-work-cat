/* Original, layered 2D cat rig. No WebGL, video decoder or frame atlas. */
(() => {
  const PALETTES = {
    '布偶猫': {fur:'#f3eee4',shade:'#c4b4a7',point:'#74665f',eye:'#7baec6',long:true,mask:true},
    '波斯猫': {fur:'#fff5e7',shade:'#ddc9bb',point:'#e9d7c9',eye:'#bd9351',long:true,flat:true},
    '暹罗猫': {fur:'#e4d1b3',shade:'#b7a18c',point:'#544840',eye:'#79b4d5',mask:true,slim:true},
    '缅因猫': {fur:'#af947a',shade:'#766354',point:'#54463e',eye:'#c9bd72',long:true,tabby:true},
    '阿什拉猫': {fur:'#d9b57c',shade:'#ad8657',point:'#65503d',eye:'#a7b577',spots:true,slim:true},
    '孟加拉豹猫': {fur:'#ddb77d',shade:'#ac8159',point:'#6b5140',eye:'#b5bd75',spots:true,tabby:true},
    '俄罗斯蓝猫': {fur:'#9aa7b1',shade:'#6e7d89',point:'#566570',eye:'#a9c67d',slim:true}
  };
  let background;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function ellipse(c,x,y,rx,ry,fill,stroke,rot=0) { c.beginPath();c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.8;c.stroke();} }
  function path(c,d,fill,stroke,width=1.8){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke(p);}}
  function gradient(c,x,y,r,a,b){const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
  function cat(c,{breed='布偶猫',time=0,mode='idle',elapsed=0,lookX=0,lookY=0,scale=1,x=300,y=510}={}){
    const p=PALETTES[breed]||PALETTES['布偶猫']; const happy=mode==='pet'; const feeding=mode==='feed';const playing=mode==='play';const sleepy=mode==='sleep';
    const feedBlend=feeding?Math.min(clamp(elapsed/.7,0,1),clamp((6-elapsed)/.7,0,1)):0;
    const breath=Math.sin(time*2)*1.3;const bob=feeding?Math.sin(elapsed*11)*3:playing?Math.abs(Math.sin(time*6))*6:0;
    c.save();c.translate(x,y);c.scale(scale,scale);c.lineCap='round';
    ellipse(c,0,6,95,13,'#4d3c3526');
    // Tail: a separate articulated chain, rooted behind the haunch.
    c.save();c.translate(46,-34);c.rotate(Math.sin(time*1.8)*.15+(playing?.2:0));
    path(c,'M 0 0 C 75 22 122 -2 117 -63 C 114 -104 87 -103 89 -76 C 104 -41 72 -18 23 -26',p.point,'#594c4655',2);
    path(c,'M 95 -80 Q 107 -49 91 -27',null,p.shade,9);c.restore();
    // Hindquarters and torso, soft cel shadows underneath the lit fur.
    ellipse(c,0,-92+34*feedBlend,(p.slim?56:67)+12*feedBlend,99-39*feedBlend+breath,gradient(c,-25,-126,132,p.fur,p.shade),'#6c5a5055');
    ellipse(c,-47,-34,31,39,p.shade,'#6c5a5038');ellipse(c,47,-34,31,39,p.shade,'#6c5a5038');
    c.save();c.globalAlpha=1-feedBlend;c.translate(0,30*feedBlend);
    path(c,'M -32 -151 Q -47 -119 -36 -74 Q -18 -40 0 -42 Q 29 -40 39 -84 L 29 -153',p.fur);
    if(p.long){path(c,'M -51 -156 L -66 -134 L -54 -137 L -63 -111 L -49 -116 L -49 -95 L -34 -111 L -24 -91 L -14 -104 L 1 -87 L 13 -105 L 27 -96 L 35 -116 L 52 -103 L 49 -126 L 62 -117 L 54 -145',p.fur,'#93827755',1);}c.restore();
    if(p.tabby){for(const s of [-1,1]){path(c,`M ${s*49} -104 q ${-s*10} 12 ${-s*8} 23`,null,p.point,4);path(c,`M ${s*57} -78 q ${-s*8} 7 ${-s*10} 18`,null,p.point,3);}}
    if(p.spots){for(let i=0;i<12;i++){const s=i%2?1:-1;ellipse(c,s*(36+(i%3)*7),-133+Math.floor(i/2)*18,4,6,null,p.point,.4*s);}}
    // Front legs: shoulder rotation gives the reach and swat a real silhouette change.
    for(const s of [-1,1]){c.save();c.translate(s*25,-105);const reach=playing&&s===(lookX<0?-1:1)?-s*(1.8+Math.sin(elapsed*7)*.3):happy&&s===-1?Math.sin(elapsed*5)*.12:0;c.rotate(reach);path(c,'M -14 0 Q -18 31 -15 84 Q -19 103 1 104 Q 23 104 18 88 L 13 4',gradient(c,-5,25,95,p.fur,p.shade),'#74625766',1.5);ellipse(c,0,91,20,12,p.fur,'#74625755');for(let i=-1;i<2;i++)path(c,`M ${i*7} 95 l 0 5`,null,'#a18e7f80',1);c.restore();}
    // Head and ears follow a damped target independent of the body.
    c.save();c.translate(lookX*7+9*feedBlend,-186+breath+bob+158*feedBlend);c.rotate(feeding?(.12+Math.sin(elapsed*8)*.035)*feedBlend:happy?Math.sin(elapsed*3)*.09:lookX*.1);
    const outline='#68574d';
    for(const s of [-1,1]){c.save();c.translate(s*49,-39);c.rotate(s*(Math.sin(time*2.1+s)*.035+(playing?.07:0)));path(c,`M ${-s*26} 16 Q ${-s*18} -27 ${s*12} -65 Q ${s*29} -35 ${s*25} 19 Z`,p.mask?p.point:p.fur,outline,1.6);path(c,`M ${-s*10} 4 Q ${-s*9} -20 ${s*11} -47 Q ${s*20} -18 ${s*16} 6`, '#d8aba5');path(c,`M ${s*10} -37 L ${s*8} -18 L ${s*15} -23`,null,'#fff3e5b0',2);if(p.long)path(c,`M ${s*10} -64 l ${s*2} -11 l ${s*4} 13`,null,p.point,2);c.restore();}
    const face='M -66 -42 Q -38 -68 0 -63 Q 39 -68 67 -40 Q 75 -12 69 12 L 77 22 L 64 23 L 68 35 L 52 33 Q 34 59 0 60 Q -36 59 -53 36 L -69 38 L -64 24 L -77 23 L -69 10 Q -77 -14 -66 -42 Z';
    path(c,face,gradient(c,-24,-34,115,p.fur,p.shade),outline,1.7);
    if(p.mask){path(c,'M -62 -38 Q -31 -64 -6 -44 L -21 -11 L -40 26 L -66 14 Q -75 -11 -62 -38',p.point);path(c,'M 62 -38 Q 30 -64 6 -44 L 21 -11 L 40 26 L 66 14 Q 75 -11 62 -38',p.point);if(breed==='布偶猫')path(c,'M 0 -44 Q -8 -13 -34 18 Q -21 46 0 44 Q 28 38 37 19 Q 8 -10 0 -44',p.fur);}
    if(p.tabby){for(const s of [-1,1]){path(c,`M ${s*12} -52 L ${s*14} -29 M ${s*26} -48 L ${s*23} -32 M ${s*61} -9 L ${s*49} -3 M ${s*64} 4 L ${s*49} 9`,null,p.point,3.5);}}
    if(p.spots){for(const s of [-1,1])for(let i=0;i<4;i++)ellipse(c,s*(49+i%2*8),-23+Math.floor(i/2)*17,2,3,p.point);}
    // Almond eyes, inset iris, slit pupils and two catchlights.
    const blink=(time%4.6)>4.39||sleepy||happy; const close=blink?.09:1;
    for(const s of [-1,1]){c.save();c.translate(s*30,-5+lookY*3);c.rotate(s*-.1);if(blink){path(c,'M -17 3 Q 0 -8 17 3',null,outline,2);c.restore();continue;}c.scale(1,close);const eye='M -18 0 Q -5 -16 15 -4 Q 20 -1 18 2 Q 1 17 -18 0 Z';path(c,eye,'#fff9e8',outline,2);c.save();c.clip(new Path2D(eye));ellipse(c,lookX*4,1,10,14,gradient(c,-1,4,16,'#d6edf0',p.eye));ellipse(c,lookX*4,0,playing?4.4:2.7,11,'#30383e');ellipse(c,lookX*4-3,-5,3,4,'#fffdf4');ellipse(c,lookX*4+4,5,1.8,2,'#ffffffaa');c.restore();c.restore();}
    // Muzzle and fine whiskers.
    ellipse(c,-13,24,21,16,'#fff5e3c7');ellipse(c,13,24,21,16,'#fff5e3c7');
    path(c,'M -7 18 Q 0 14 7 18 Q 5 24 0 25 Q -5 24 -7 18','#c88d8e','#9d7472',1);
    path(c,'M 0 25 L 0 30 Q -8 37 -14 29 M 0 30 Q 8 37 14 29',null,outline,1.2);
    if(feeding)ellipse(c,2,35+Math.sin(elapsed*9)*2,5,5,'#d99399');
    for(const s of [-1,1]){for(let i=0;i<3;i++){path(c,`M ${s*26} ${20+i*6} Q ${s*57} ${12+i*10} ${s*91} ${11+i*12}`,null,'#fffbebba',1.3);ellipse(c,s*(19+i*4),23+i%2*5,1,1,'#9d8b7b');}}
    // Hair strands are stable geometry, never randomized per frame.
    if(p.long)for(const s of [-1,1])for(let i=0;i<8;i++){path(c,`M ${s*(52+i%2*5)} ${-19+i*6} l ${s*9} ${2+i%3}`,null,'#fff9ed77',1);}
    path(c,'M -22 -47 Q -11 -52 -4 -47 M 4 -47 Q 12 -51 23 -46',null,'#fff8e98c',1.4);
    c.restore();c.restore();
  }
  const portraitCache=new Map();
  window.CatArt={
    portrait(breed){if(portraitCache.has(breed))return portraitCache.get(breed);const el=document.createElement('canvas');el.width=280;el.height=280;const c=el.getContext('2d');c.fillStyle='#efe8df';c.fillRect(0,0,280,280);ellipse(c,205,45,110,110,'#e2dccb');cat(c,{breed,x:140,y:330,scale:1.12});const url=el.toDataURL('image/webp',.8);portraitCache.set(breed,url);return url;},
    mount(canvas, options={}){
      const c=canvas.getContext('2d',{alpha:false});const abort=new AbortController();let raf=0,last=0,manual=false,dead=false,inView=true,sound=false,audio;
      const sim={time:0,mode:'idle',elapsed:0,lookX:0,lookY:0,x:300,targetX:300,pointer:{x:330,y:300},dragging:false,paused:document.hidden,frames:0};
      const particles=[];const note=document.querySelector('#scene-caption');
      if(!background){background=new Image();background.src='assets/anime-room.webp';}
      function caption(text){if(note)note.textContent=text;}
      function voice(mode){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();const osc=audio.createOscillator(),gain=audio.createGain();osc.connect(gain);gain.connect(audio.destination);osc.type='sine';const now=audio.currentTime;osc.frequency.setValueAtTime(mode==='pet'?110:600,now);osc.frequency.exponentialRampToValueAtTime(mode==='pet'?65:330,now+.34);gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.055,now+.04);gain.gain.exponentialRampToValueAtTime(.001,now+.45);osc.start(now);osc.stop(now+.5);}catch{}}
      function trigger(mode){sim.mode=mode;sim.elapsed=0;if(mode==='play'){caption('按住画面拖动羽毛，看它追过来。');}if(mode==='pet'){caption('舒服得眯起了眼，还往你手里蹭。');for(let i=0;i<5;i++)particles.push({x:sim.x-50+i*25,y:240,age:-i*.17,type:'heart'});}if(mode==='feed')caption('开饭啦！它低头吃得很认真。');if(mode==='sleep')caption('嘘……它蜷在阳光里打了个盹。');voice(mode);options.onInteract?.(mode);}
      function coords(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*600,y:(e.clientY-r.top)/r.height*600};}
      canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);sim.pointer=coords(e);sim.dragging=true;if(sim.mode==='play'){options.onInteract?.('play');}else if(Math.abs(sim.pointer.x-sim.x)<130&&sim.pointer.y>190&&sim.pointer.y<535)trigger('pet');},{signal:abort.signal});
      canvas.addEventListener('pointermove',e=>{sim.pointer=coords(e);if(sim.dragging&&sim.mode==='pet'&&sim.elapsed>.4){sim.elapsed=.3;if(particles.length<14)particles.push({x:sim.pointer.x,y:sim.pointer.y,age:0,type:'heart'});}},{signal:abort.signal});
      const up=()=>sim.dragging=false;canvas.addEventListener('pointerup',up,{signal:abort.signal});canvas.addEventListener('pointercancel',up,{signal:abort.signal});
      function step(dt){if(sim.paused)return;sim.time+=dt;sim.elapsed+=dt;sim.frames++;const target=sim.mode==='play'?sim.pointer:{x:300+Math.sin(sim.time*.7)*38,y:280};sim.lookX+=(clamp((target.x-sim.x)/160,-1,1)-sim.lookX)*Math.min(1,dt*7);sim.lookY+=(clamp((target.y-300)/160,-1,1)-sim.lookY)*Math.min(1,dt*7);sim.targetX=sim.mode==='play'?clamp(target.x,195,405):300;sim.x+=(sim.targetX-sim.x)*Math.min(1,dt*3);if(sim.mode!=='idle'&&sim.elapsed>({pet:4,feed:6,play:30,sleep:8}[sim.mode]||4)&&!sim.dragging){sim.mode='idle';sim.elapsed=0;caption('摸摸它的头，或选一个小互动。');}for(let i=particles.length-1;i>=0;i--){particles[i].age+=dt;if(particles[i].age>2)particles.splice(i,1);}}
      function draw(){const dpr=Math.min(window.devicePixelRatio||1,1.5),size=Math.min(900,Math.round((canvas.clientWidth||400)*dpr));if(canvas.width!==size){canvas.width=canvas.height=size;}c.setTransform(size/600,0,0,size/600,0,0);c.fillStyle='#e9d6bb';c.fillRect(0,0,600,600);if(background.complete&&background.naturalWidth)c.drawImage(background,0,0,600,600);else{c.fillStyle='#b9c4ad';c.fillRect(40,210,520,110);c.fillStyle='#d0b797';c.fillRect(0,340,600,260);ellipse(c,300,490,230,65,'#f7ebd7');}
        // Slow light motes and drifting curtain provide depth behind the character.
        for(let i=0;i<8;i++){const xx=(i*79+Math.sin(sim.time*.3+i)*12)%600,yy=(i*67-sim.time*5%600+600)%600;ellipse(c,xx,yy,1.5+i%2,1.5+i%2,'#fff9d6a0');}
        if(options.decor==='sunset'){c.fillStyle='#ffbd7c18';c.fillRect(0,0,600,600);}if(options.decor==='holiday'){for(let i=0;i<7;i++)ellipse(c,40+i*85,35+Math.sin(i)*12,4,4,['#e0a197','#d7dca5'][i%2]);}
        if(options.second)cat(c,{breed:options.second,time:sim.time+1.5,x:435,y:470,scale:.58,lookX:-.4,mode:'idle'});
        cat(c,{breed:options.breed,time:sim.time,mode:sim.mode,elapsed:sim.elapsed,lookX:sim.lookX,lookY:sim.lookY,x:sim.x,y:520,scale:1.1});
        if(sim.mode==='feed'){c.save();c.translate(310,533);ellipse(c,0,5,43,12,'#51443c28');path(c,'M -39 -6 L -30 15 Q 0 29 31 15 L 39 -6 Z','#a9bcad','#71867a',2);ellipse(c,0,-5,39,11,'#dbe3cb','#71867a');ellipse(c,0,-5,30,7,'#ab7c53');for(let i=0;i<10;i++)ellipse(c,-23+i%5*11,-8+Math.floor(i/5)*6,3,2,sim.elapsed<4?'#d0a470':'#ab7c53');c.restore();}
        if(sim.mode==='play'){const q=sim.pointer,ty=q.y+Math.sin(sim.time*8)*5;c.save();path(c,`M ${q.x+80} ${q.y-95} L ${q.x+18} ${q.y-28}`,null,'#a08366',5);path(c,`M ${q.x+18} ${q.y-28} Q ${q.x-15} ${q.y-10} ${q.x} ${ty}`,null,'#f7f3df',1.5);for(let i=0;i<3;i++)ellipse(c,q.x+(i-1)*10,ty+8,7,22,['#d9a6b3','#b1bdcd','#f3d298'][i],null,(i-1)*.45);c.restore();}
        for(const p of particles){if(p.age<0)continue;c.save();c.globalAlpha=Math.max(0,1-p.age/2);c.fillStyle='#d69ba2';c.font='25px serif';c.fillText('♥',p.x+Math.sin(p.age*3)*9,p.y-p.age*52);c.restore();}
      }
      function loop(now){raf=0;if(dead||manual||sim.paused||!inView)return;const dt=last?Math.min(.08,(now-last)/1000):0;last=now;if(dt>=1/32){step(dt);draw();last=now;}else if(dt){last=now-dt*1000;}raf=requestAnimationFrame(loop);}
      function resume(){if(dead||manual||sim.paused||!inView)return;if(!raf){last=0;raf=requestAnimationFrame(loop);}}
      document.addEventListener('visibilitychange',()=>{sim.paused=document.hidden;if(sim.paused){cancelAnimationFrame(raf);raf=0;audio?.suspend();}else resume();},{signal:abort.signal});
      const observer=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(inView)resume();else{cancelAnimationFrame(raf);raf=0;}},{threshold:.01});observer.observe(canvas);
      draw();resume();
      return {trigger,setSound(value){sound=value;if(sound)voice('pet');},advance(ms){manual=true;cancelAnimationFrame(raf);raf=0;step(Math.min(ms/1000,60));draw();},snapshot(){return {mode:sim.mode,time:+sim.time.toFixed(2),elapsed:+sim.elapsed.toFixed(2),cat:{x:+sim.x.toFixed(1),y:520},toy:sim.mode==='play'?sim.pointer:null,paused:sim.paused,frames:sim.frames,coordinateSystem:'600x600, origin top-left, x right, y down'};},destroy(){dead=true;cancelAnimationFrame(raf);observer.disconnect();abort.abort();audio?.close();},draw};
    }
  };
})();
