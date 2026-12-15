const stage=$('#stage'), slides=all('section'), dialog=$('#jump');
let page=-1, step=0;
const num=i=>String(i).padStart(2,'0');
const count=i=>Number(slides[i].dataset.steps||1);
const names=['Der Bau einer chromatischen Kalimba','Inhaltsverzeichnis','Der Klang meiner Kindheit','Wie entsteht ein Ton?','Drei Bauformen','Von C bis C','Zwei Ebenen','Anordnung der Töne','Wie klingt eine Nagelfeile?','Federstahl','Ein Kasten aus Okoumé','Der erste Klangtest','Die Druckverteilung','Massive Eiche','Acht Lamellen','Zehn kleine Auflagen','Meine Kalimba','Klangvergleich','Haggstrom','Reflexion','Quellenverzeichnis'];
slides.forEach((el,i)=>{
  el.setAttribute('aria-roledescription','Folie');
  el.setAttribute('aria-label',`${i+1} von ${slides.length}. ${names[i]}`);
  const item=document.createElement('button');
  item.innerHTML=`<b>${num(i+1)}</b> ${names[i]}`;
  item.onclick=()=>{hideList();show(i)};
  $('#list').appendChild(item);
});

function fit(){
  const w=innerWidth,h=innerHeight,p=w/h<.93;
  stage.classList.toggle('portrait',p);
  stage.style.setProperty('--s',Math.min(w/(p?800:1600),h/(p?1340:900)));
}
addEventListener('resize',fit);
fit();
function show(i,k=0){
  if(i<0||i>=slides.length)return;
  k=Math.max(0,Math.min(count(i)-1,k));
  if(page===i&&step===k)return;
  motion.clear();
  const previous=slides[page],current=slides[i],oldStep=step;
  const oldFrame=current===previous ?
    [...current.querySelectorAll('.frame,#modell')].find(el=>el.getClientRects().length) : null;
  if(previous!==current){
    if(previous){
      previous.classList.remove('active');
      previous.inert=true;
    }
    current.classList.add('active');
    current.inert=!dialog.hidden;
  }
  page=i;step=k;
  current.dataset.step=k;
  current.querySelectorAll('[data-at]').forEach(el=>el.classList.toggle('on',Number(el.dataset.at)===k));
  if(current.classList.contains('layout')){
    current.querySelector('.front svg').setAttribute('aria-label',k
      ? '16 weisse Punkte auf den unteren Lamellen und 10 schwarze auf den erhöhten, wie die Tasten am Klavier.'
      : '16 weisse Punkte auf den unteren Lamellen entsprechen den weissen Klaviertasten.');
  }
  motion.start(current,previous,k,oldStep,oldFrame);
  $('#announce').textContent=`Folie ${page+1}. ${names[page]}. ${count(page)>1?'Schritt '+(k+1)+' von '+count(page):''}`;
  const hash='#'+(i+1)+(k?'.'+(k+1):'');
  if(location.hash!==hash)try{history.replaceState(null,'',hash)}catch{}
}
function loadHash(){
  const [p,s]=location.hash.slice(1).split('.').map(Number);
  show(Number.isInteger(p)&&p>0&&p<=slides.length?p-1:0,Number.isInteger(s)?s-1:0);
}
addEventListener('hashchange',loadHash);
function next(){if(step+1<count(page)) show(page,step+1); else show(page+1)}
function prev(){if(step)show(page,step-1);else if(page)show(page-1,count(page-1)-1)}
function replay(){
  motion.clear();
  const current=slides[page];
  motion.start(current,current,step,step,null,true);
}
function openList(){
  dialog.hidden=false;
  slides[page].inert=true;
  all('#list button').forEach((el,i)=>el.classList.toggle('selected',i===page));
  $('#list .selected').focus();
}
function hideList(){
  dialog.hidden=true;
  slides[page].inert=false;
  slides[page].querySelector('header button').focus({preventScroll:true});
}
async function fullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen();
    else if(document.webkitFullscreenElement)document.webkitExitFullscreen();
    else document.documentElement.webkitRequestFullscreen();
  }catch{ $('#full').hidden=true }
}
if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)$('#full').hidden=true;
$('#full').onclick=()=>{hideList();fullscreen()};
$('#again').onclick=()=>{hideList();replay()};
all('header button').forEach(btn=>{
  btn.onclick=openList;
  // Ein kurzer Tipp bleibt auch direkt nach einer Drehung des Displays erkennbar.
  let start;
  btn.addEventListener('touchstart',e=>{
    start=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  btn.addEventListener('touchend',e=>{
    const end=e.changedTouches[0];
    if(start&&Math.hypot(start.clientX-end.clientX,start.clientY-end.clientY)<12){
      e.preventDefault();
      openList();
    }
    start=null;
  },{passive:false});
});
$('#close').onclick=hideList;
$('#vibration').onclick=replay;
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(!dialog.hidden){
    if(['Escape','g','G'].includes(e.key)){e.preventDefault();hideList()}
    else if(['r','R','f','F'].includes(e.key)){
      e.preventDefault();
      hideList();
      e.key.toLowerCase()==='r'?replay():fullscreen();
    }
    else if(e.key.startsWith('Arrow')){
      e.preventDefault();
      const list=all('#list button');
      const increment=(stage.classList.contains('portrait')||['ArrowUp','ArrowDown'].includes(e.key)?1:Math.ceil(list.length/2)) * (['ArrowUp','ArrowLeft'].includes(e.key)?-1:1);
      list[(list.indexOf(document.activeElement)+increment+list.length)%list.length].focus();
    }
    return;
  }
  const action=({' ':e.shiftKey?prev:next,ArrowRight:next,ArrowDown:next,PageDown:next,ArrowLeft:prev,ArrowUp:prev,PageUp:prev,
    Home:()=>show(0),End:()=>show(slides.length-1),f:fullscreen,g:openList,r:replay})[e.key.length===1?e.key.toLowerCase():e.key];
  if(action){e.preventDefault();if(!e.repeat)action()}
});
let touch, swipeEnded=-500;
stage.addEventListener('click',e=>{
  if(!dialog.hidden||e.target.closest('button,.references,#jump')||performance.now()-swipeEnded<400)return;
  const box=stage.getBoundingClientRect();
  const x=(e.clientX-box.left)/box.width;
  if(x<.30)prev();
  if(x>.70)next();
});
stage.addEventListener('touchstart',e=>{
  touch=e.touches.length===1&&dialog.hidden&&!e.target.closest('a,button')?e.touches[0]:null;
},{passive:true});
stage.addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4){
    swipeEnded=performance.now();
    dx<0?next():prev();
  }
  touch=null;
},{passive:true});
loadHash();
