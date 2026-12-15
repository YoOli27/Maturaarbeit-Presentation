// Jeder Tastendruck beendet die vorherige Bewegung. Der Zustand der Folie
// wird sofort gesetzt und hängt nie von einem laufenden Übergang ab.
const motion = (()=>{
  const ease='cubic-bezier(.22,.72,.2,1)';
  const running=new Set();
  let modelFrame, pluckStart;
  function animate(el,frames,duration,delay=0,easing=ease){
    if(!el)return;
    const a=el.animate(frames,{duration,delay,easing,fill:'backwards'});
    running.add(a);
    a.onfinish=()=>running.delete(a);
    return a;
  }
  function leave(el,frames,duration){
    const a=animate(el,frames,duration,0,'ease-in');
    if(!a)return;
    a.effect.updateTiming({fill:'both'});
    // Endzustand halten, bis die alte Folie vollständig verdeckt ist.
    a.onfinish=null;
  }
  function clear(){
    for(const a of running){a.onfinish=null;a.cancel()}
    running.clear();
    clearTimeout(pluckStart);
    cancelAnimationFrame(plucking);
    cancelAnimationFrame(bending);
    cancelAnimationFrame(modelFrame);
    for(const el of all('.departing,.outgoing,.incoming')){
      el.classList.remove('departing','outgoing','incoming');
    }
  }
  function rise(el,delay=0,distance=30,duration=510){
    animate(el,[{opacity:0,translate:`0 ${distance}px`},{opacity:1,translate:'0 0'}],duration,delay);
  }
  function photo(el,sign,delay=0){
    if(!el)return;
    const edge=sign>0?'inset(0 96% 0 0)':'inset(0 0 0 96%)';
    const end=getComputedStyle(el).clipPath;
    animate(el,[{clipPath:edge,opacity:0},{opacity:1,offset:.14},{clipPath:end==='none'?'inset(0 0 0 0)':end,opacity:1}],615,delay);
    animate(el,[{scale:1.045,translate:`${sign*16}px 0`},{scale:1,translate:'0 0'}],820,delay);
  }
  function explode(delay,manual){
    const origin=performance.now()+delay;
    function render(now){
      const elapsed=Math.max(0,now-origin);
      const wait=manual?950:0;
      const t=manual&&elapsed<820?1-elapsed/820:Math.min(1,Math.max(0,(elapsed-wait)/1520));
      projectModel(t*t*(3-2*t));
      if(elapsed<wait+1520)modelFrame=requestAnimationFrame(render);
    }
    render(origin);
  }
  function panoramaIn(section){
    // Ufer in der Nähe bewegen sich weiter.
    section.querySelectorAll('.shore').forEach((el,i)=>{
      const y=4+3*i;
      animate(el,[{transform:`translateY(${y}px)`},{transform:'translateY(0)'}],900+85*i,50);
    });
    animate(section.querySelector('.sun'),[{transform:'translateY(26px)'},{transform:'translateY(0)'}],1540,50);
    rise(section.querySelector('h2'),190,30,740);
    rise(section.querySelector('p'),330,20,640);
  }
  function illuminate(k,full){
    if(full)rise($('#piano'),100,32,600);
    const keys=all(k?'#piano div:not(.black)':'#piano div');
    keys.forEach((key,j)=>{
      const highlight=key.classList.contains('black')?'#195ac8':'#99c6ff';
      const shadow=getComputedStyle(key).boxShadow;
      const tint=color=>`inset 0 0 0 200px ${color}, ${shadow}`;
      const rest={translate:'0 0',boxShadow:tint('transparent')};
      animate(key,[rest,{boxShadow:tint(highlight),translate:'0 7px',offset:.36},rest],410,(full?280:10)+j*92);
    });
  }
  function instrument(k,full){
    if(full)rise($('.front'),80,22,630);
    const points=all(k?'.pin1 > g':'.pin0 > g');
    points.forEach((el,j)=>{
      el.style.transformBox='fill-box';
      el.style.transformOrigin='center';
      animate(el,[{opacity:0,scale:.4},{opacity:1,scale:1.34,offset:.62},{opacity:1,scale:1}],340,(full?320:10)+j*37);
    });
  }
  function clamps(k,play){
    bend(k===2?1:k, k===1&&play);
    if(!play)return;
    if(k===0)rise($('.longbar'),70,-29);
    if(k===1)rise($('.longbar [data-at="1"]'),410,9,350);
    if(k===2){
      // Die 16 Lamellen bleiben sichtbar, während die lange Stange abhebt.
      const long=$('.longbar');
      long.classList.add('outgoing');
      const hide=animate(long,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-64px)'}],345);
      hide.onfinish=()=>{running.delete(hide);long.classList.remove('outgoing')};
      all('#bars [data-at="2"] .pieces rect').forEach((el,i)=>{
        const dx=178+i*1024/15-(Number(el.getAttribute('x'))+18);
        animate(el,[{transform:`translateX(${dx}px)`},{transform:'translateX(0)'}],530,60);
      });
      all('#bars [data-at="2"] .fastening').forEach((el,j)=>{
        animate(el,[{opacity:0,transform:'translateY(-76px)'},{opacity:1,transform:'translateY(0)'}],495,200+j*95);
      });
    }
  }
  function bridge(current,previous,sign){
    previous.classList.add('departing');
    // Das gleiche Foto wandert aus der Mitte in die linke Hälfte des Vergleichs.
    if(previous.matches('.layout') && current.matches('.order')){
      const from=previous.querySelector('.front').getBoundingClientRect();
      const own=current.querySelector('.own');
      const to=own.getBoundingClientRect();
      const zoom=stage.getBoundingClientRect().width/stage.offsetWidth;
      const dx=(from.left-to.left)/zoom, dy=(from.top-to.top)/zoom;
      const ratio=from.width/to.width;
      previous.classList.remove('departing');
      animate(own,[
        {translate:`${dx}px ${dy}px`,scale:ratio},
        {translate:'0 0',scale:1}
      ],680,0,'cubic-bezier(.42,0,.16,1)');
      return;
    }
    const exit=previous.querySelector('.copy:not([data-at]),.copy.on,.caption.on,.intro,.landtitle,:scope > h2');
    leave(exit,[{opacity:1,translate:'0 0'},{opacity:0,translate:`0 ${-sign*20}px`}],145);
    leave(previous.querySelector('.chapter'),[{opacity:1},{opacity:0}],110);
    rise(current.querySelector('.chapter'),130,7,305);
    current.querySelectorAll('header rect').forEach((el,j)=>{
      el.style.transformOrigin='center';
      el.style.transformBox='fill-box';
      animate(el,[{scale:'1 1'},{scale:'1 .46',offset:.43},{scale:'1 1'}],310,(sign>0?j:6-j)*33);
    });
    const reveal=animate(current,[{opacity:0},{opacity:1}],420,0,'cubic-bezier(.37,0,.16,1)');
    const images=previous.querySelectorAll('.frame,.hero,.front,.own,.standard,#metalle,.case,.complete,#coil,#modell,.pair,.trio,#piano,#vibration,#bars,.pressureline,.references');
    for(const el of images){
      leave(el,[{opacity:1,translate:'0 0'},{opacity:0,translate:`${-sign*33}px 0`}],255);
    }
    reveal.effect.updateTiming({fill:'both'});
    reveal.onfinish=()=>{
      reveal.cancel();
      running.delete(reveal);
      previous.classList.remove('departing');
      for(const a of running){
        if(previous.contains(a.effect.target)){a.cancel();running.delete(a)}
      }
    };
  }
  function swapFrames(oldFrame,frame,sign){
    if(oldFrame && oldFrame!==frame){
      oldFrame.classList.add('outgoing');
      const hide=animate(oldFrame,[{opacity:1},{opacity:0}],450,0,'ease-in');
      hide.onfinish=()=>{
        running.delete(hide);
        oldFrame.classList.remove('outgoing');
        frame?.classList.remove('incoming');
      };
      frame?.classList.add('incoming');
    }
    photo(frame,sign);
  }
  function start(current,previous,k,oldStep,oldFrame,manual=false){
    const full=current!==previous;
    const sign=full?Math.sign(slides.indexOf(current)-slides.indexOf(previous)):k<oldStep?-1:1;
    const play=manual||!reduced.matches;
    const get=selector=>current.querySelector(selector);
    const is=cls=>current.classList.contains(cls);
    const frame=get('.frame:not(.before):not(.after):not([data-at]),.frame.on')||get(k?'.frame.after':'.frame.before');
    if(is('pressure'))clamps(k,play);
    if(is('sound')){
      // Erst nach dem Aufbau der Grafik anzupfen, damit die erste Auslenkung sichtbar ist.
      if(full&&play&&!manual){
        setLength(k?399:650);
        setTongue(k?399:650,0);
        pluckStart=setTimeout(()=>pluck(k),400);
      }else pluck(k,manual,!full&&!manual);
    }
    if(is('box')&&!k){
      if(full&&play)rise(get('#modell'),145,19);
      if(play)explode(manual?0:full?400:140,manual);
      else projectModel(1);
    }
    if(!play)return;
    if(full&&previous)bridge(current,previous,sign);

    // Gezielte Wiederholung und Zwischenschritte lassen unveränderte Elemente stehen.
    if(!full){
      if(is('sound'))return;
      if(is('pressure')){
        if(!manual)rise(get('p.on'),70,12);
        return;
      }
      if(is('keys')){
        illuminate(k,false);
        if(!manual)rise(get('.copy'),0,14);
        return;
      }
      if(is('layout')){
        instrument(k,false);
        return;
      }
      if(is('box')||is('beech')){
        if(!(is('box')&&!k&&manual))swapFrames(oldFrame,frame,sign);
        if(!manual)rise(get('.copy.on,.caption.on'),60,14);
        return;
      }
    }
    if(is('agenda')){
      current.querySelectorAll('li').forEach((item,i)=>rise(item,90+i*85,18,430));
      animate(get('.waves'),[{translate:'-95px 0',opacity:0},{translate:'0 0',opacity:1}],760);
      return;
    }
    if(is('album')){animate(get('img'),[{opacity:0},{opacity:1}],520);return}
    if(is('land')){panoramaIn(current);return}
    if(is('cover')){
      rise(get('h1'),30,28,670);
      rise(get('.intro p'),170,18,650);
      animate(get('.hero'),[{opacity:0,translate:'44px 17px',rotate:'4deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],920);
      animate(get('.waves'),[{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],1140,80);
      return;
    }
    const title=get('.copy:not([data-at]),.copy.on,.caption.on,:scope > h2');
    rise(title,full?160:0,sign*26,530);
    if(is('sound'))rise(get('#vibration'),45,20);
    if(is('forms')||is('compare')){
      [...current.querySelectorAll('figure')].forEach((figure,j)=>{
        rise(figure,125+105*j,sign*38,610);
      });
    }
    if(is('keys'))illuminate(k,true);
    if(is('layout'))instrument(k,true);
    if(is('order')){
      if(!previous?.matches('.layout'))rise(get('.own'),30,18,490);
      rise(get('.standard'),previous?.matches('.layout')?415:155,25,490);
    }
    if(is('samples')){
      [...current.querySelectorAll('.probe')].forEach((el,j)=>{
        animate(el,[{opacity:0,transform:`translateX(${sign*42}px)`},{opacity:1,transform:'translateX(0px)'}],480,125+j*74);
      });
    }
    if(is('steel')){
      rise(get('#coil'),40,24,620);
      animate(get('.ribbon'),[{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0)'}],880,190);
    }
    if(is('failure'))rise(get('.case'),60,32,720);
    if(is('finish')){
      animate(get('.complete'),[{opacity:0,scale:.95},{opacity:1,scale:1}],780);
    }
    if(is('sources'))get('.references').querySelectorAll(':scope > div').forEach((col,j)=>rise(col,170+j*90,22));
    if(frame)photo(frame,sign,full?95:0);
  }
  return {start,clear};
})();
