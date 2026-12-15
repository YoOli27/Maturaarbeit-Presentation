// Alle Skizzen verwenden relative Grössen. Die Fotos bleiben eigene WebP-Dateien.
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const repeat = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join('');
const svg = (box, title, shape) => `<svg viewBox="${box}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">${shape}</svg>`;
const line = (d,color,w=2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const dot = (x,y,r,color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const ink='#30231e', accent='var(--accent)', brass='#ce8a3c', cream='#fff6df';
const mark = svg('0 0 54 46','',repeat(7,i=>`<rect x="${i*8}" y="${[12,8,4,0,4,8,12][i]}" width="5" height="${[20,27,35,46,35,27,20][i]}" rx="2.5" fill="currentColor"/>`));
all('section').forEach(el=>{
  el.insertAdjacentHTML('afterbegin',`<header><button aria-label="Folienübersicht öffnen">${mark}</button><span class="chapter">${el.dataset.label}</span></header>`);
});
const waveArt = svg('0 0 1600 900','',repeat(34,i=>{
  const t=i/33;
  return line(`M${472+t*212} 940 C${770-t*40} ${710-t*150} ${820+t*60} ${895-t*199} ${1094+t*60} ${409+t*92} S${1540-t*79} ${255+t*200} 1690 ${-102+t*395}`,accent,1.45);
}));
all('.waves').forEach(el=>el.innerHTML=waveArt);

// Konturen in den Koordinaten der jeweiligen Fotovorlage
const views = {
  kalimba: {
    box:'29 26 857 892', image:'0 0 925 950',
    alt:'Olivers Kalimba mit je acht unteren und fünf oberen Lamellen auf jeder Seite.',
    outline:`M41 229 Q41 210 56 197 C82 174 100 164 122 163 L242 161 V142 L263 143 L264 161 L510 159 L510 75 Q519 67 531 74 L532 159 L571 158 L572 119 Q580 110 593 119 L593 158 L629 157 L629 95 Q640 85 651 94 L651 157 L689 157 L690 92 Q699 80 711 90 L712 157 L752 156 L754 42 Q765 30 776 43 L774 156 L845 156 Q864 156 868 167 L872 243 L874 811 Q873 842 847 869 Q817 897 797 902 L66 907 Q43 907 42 898 L44 525 Z`
  },
  okoume: {
    box:'42 87 825 420', image:'70 30 440 850',
    alt:'Gebeizter Okoumé-Korpus mit den Schalllöchern, ohne Lamellen.',
    outline:'M93 117 L102 104 L103 96 L110 92 L396 57 Q405 57 408 67 L498 848 Q498 857 490 857 L229 826 L222 831 L200 827 L198 822 L163 815 L160 811 L125 808 Q113 807 112 794 Z',
    transform:'translate(910 0) rotate(90)'
  }
};
all('[data-photo]').forEach((el,idx)=>{
  const key=el.dataset.photo, v=views[key];
  const [x,y,w,h]=v.image.split(' ');
  let labels='';
  if(el.classList.contains('front')){
    const lower=[[138,759],[172,745],[205,734],[239,725],[278,708],[311,696],[345,682],[383,678],[528,683],[563,669],[600,656],[633,649],[665,641],[704,630],[738,618],[770,613]];
    const upper=[[123,616],[182,601],[246,560],[310,554],[363,534],[527,519],[585,502],[646,491],[703,480],[764,469]];
    labels=[lower,upper].map((group,i)=>`<g class="pins pin${i}">${group.map(([cx,cy])=>`<g>${dot(cx,cy,12.5,i?'#fff':'#181513')+dot(cx,cy,10.4,i?'#000':'#fff')}</g>`).join('')}</g>`).join('');
  }
  el.innerHTML=svg(v.box,v.alt,`<defs><clipPath id="cut${idx}"><path d="${v.outline}"/></clipPath></defs>
    <g transform="${v.transform||''}"><image href="bilder/${key}.webp" x="${x}" y="${y}" width="${w}" height="${h}" clip-path="url(#cut${idx})"/></g>${labels}`);
});

// Fünf getrennte Sichtfenster auf das Originalfoto. Die Proben behalten ihren
// gemeinsamen Massstab und werden für die Präsentation waagrecht ausgerichtet.
const proben = [
  [217, 2.45, 'M212 216 Q483 200 772 192 L775 217 Q501 228 213 241 Z'],
  [432, 3.1, 'M209 426 L781 397 Q784 406 785 433 L578 451 L209 467 Z'],
  [613, 0, 'M234 611 Q238 595 251 596 L257 602 L267 596 Q281 597 289 583 L684 592 Q709 595 732 614 Q715 626 684 633 L289 642 Q284 629 268 630 L260 624 L251 630 Q234 630 234 611 Z'],
  [784, 3.7, 'M209 779 L351 778 L389 780 L431 776 L511 774 L584 766 Q698 759 730 747 L753 742 L802 740 L803 749 L810 749 L815 782 L746 794 L724 797 L691 797 L596 809 L557 809 L437 817 L207 824 Z'],
  [946, 2.3, 'M220 920 L331 918 Q582 906 795 902 Q804 903 804 911 L805 961 L801 964 L223 985 L220 977 Z']
];
$('#metalle').innerHTML=svg('0 0 688 584','Fünf Metallproben aus meinen Versuchen, in der Mitte eine Nagelfeile.',`
  <defs>
    <image id="probenfoto" href="bilder/versuche.webp" width="1008" height="1152"/>
    ${proben.map(([, ,d],i)=>`<clipPath id="probe${i}"><path d="${d}"/></clipPath>`).join('')}
  </defs>
  ${proben.map(([y,r],i)=>`<g class="probe"><g transform="translate(-158 ${52+i*117-y}) rotate(${r} 504 ${y})"><use href="#probenfoto" clip-path="url(#probe${i})"/></g></g>`).join('')}`);

// Seitenansicht einer Metallzunge zwischen Auflagen und Druckstange
function label(x,y,t,anchor='start',color=ink) {
  return `<text x="${x}" y="${y}" font-size="31" fill="${color}" text-anchor="${anchor}">${t}</text>`;
}
function grain(w,h){
  return repeat(Math.floor(h/8),i=>line(`M0 ${i*8+4} q${w/4} ${Math.sin(i)*8} ${w/2} 0 t${w/2} 0`,'#9f612f55',1.3));
}
const metal = `<defs>
  <linearGradient id="steel" x1="0" x2="0" y1="0" y2="1">
    <stop stop-color="#635f5d"/><stop offset=".24" stop-color="#bcbab5"/><stop offset=".36" stop-color="#ece8de"/><stop offset=".48" stop-color="#85817c"/><stop offset=".83" stop-color="#393634"/><stop offset="1" stop-color="#67625b"/>
  </linearGradient></defs>`;
$('#vibration').innerHTML=svg('-14 49 1360 435','Eine Druckstange hält die Lamelle auf zwei Messingstäben. Das freie Ende schwingt nach dem Anzupfen.',`
  <g transform="translate(58,312)"><rect width="1215" height="88" rx="3" fill="#e2b07b"/>${grain(1215,88)}</g>
  ${[208,545].map(cx=>dot(cx,281,35,ink)+dot(cx,281,32,brass)+dot(cx-4,275,24,'#e6ac59')).join('')}
  ${dot(377,186,52,ink)+dot(377,186,49,'#8a8882')+dot(369,177,32,'#bdbcb5')}
  <g id="length">
    ${line('M545 241H1195','#b7a898',2)}
    ${line('M545 132v27m0 -13H1195m0 -14v27',accent,2.5)}</g>
  <path id="tongue" d="M116 241H1195" stroke="${accent}" stroke-width="12" stroke-linecap="round" fill="none"/>
`);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let plucking;
function setLength(length){
  $('#length').setAttribute('transform',`translate(545) scale(${length/650} 1) translate(-545)`);
}
function setTongue(length,dy){
  const left=63+(length-399)*53/251;
  $('#tongue').setAttribute('d',`M${left} 241H545 q${length*.5} 0 ${length} ${dy}`);
}
function pluck(short,manual=false,change=false){
  cancelAnimationFrame(plucking);
  const still=reduced.matches&&!manual;
  const start=performance.now(), target=short?399:650;
  const move=change && !still ? .34 : 0;
  let changing=move>0;
  if(!changing)setLength(target);
  const frame=now=>{
    const elapsed=(now-start)/1000;
    if(elapsed<move){
      const u=elapsed/move;
      const length=target+(short?251:-251)*(1-u*u*(3-2*u));
      setLength(length);
      setTongue(length,0);
    }else{
      if(changing){
        setLength(target);
        changing=false;
      }
      // Nur das Anzupfen wiederholen. Nach 3,2 s Schwingung folgt eine halbe Sekunde Ruhe.
      const t=(elapsed-move)%3.7;
      const y=(short?41:55)*(t<.24?Math.sin(t/.24*Math.PI/2):Math.cos((t-.24)*(short?29:16))*Math.exp(-1.55*(t-.24)));
      setTongue(target,still?(t<.45?34:0):(t>=3.2?0:y));
    }
    if(!still||elapsed<.5) plucking=requestAnimationFrame(frame);
  };
  frame(start);
}

// Drei räumliche Ansichten mit derselben vereinfachten Lamellenanordnung
function body(type){
  const membrane=type==='membrane', hollow=type==='box';
  const size=hollow?58:24;
  const ring=membrane?`<path d="M25 147a176 117 0 0 0 352 0v44a176 117 0 0 1-352 0Z" fill="#af6c40" stroke="${ink}" stroke-width="2"/>
    <ellipse cx="201" cy="147" rx="176" ry="117" fill="#db9958" stroke="${ink}" stroke-width="2"/>
    <ellipse cx="201" cy="147" rx="166" ry="109" fill="#ffefd6" stroke="${ink}" stroke-width="2"/>
    <ellipse cx="201" cy="147" rx="157" ry="101" fill="none" stroke="#bf8a5c" stroke-dasharray="4 6"/>`:'';
  const tongues=repeat(9,i=>{
    const x=40+i*22,y=169-Math.abs(4-i)*17;
    return line(`M${x} 14V${y}`,ink,14)+line(`M${x} 14V${y}`,'#dddcd3',10)+line(`M${x-2} 16V${y-2}`,'white',2);
  });
  return svg('0 0 402 321',({box:'Hohle Holzschachtel mit Schallloch',board:'Flache massive Holzplatte',membrane:'Kleiner Klangkörper auf einer gespannten Membran'})[type],`
    ${ring}<g transform="${membrane?'translate(83 47) scale(.59)':'translate(0 4)'}">
    <g transform="matrix(.94 -.22 .36 .72 38 82)" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round">
      <path d="M0 232H256l${-size*.46} ${size*1.2} H${-size*.46}Z" fill="#b77c50"/>
      <path d="M0 0v232l${-size*.46} ${size*1.2}V${size*1.2}Z" fill="#935732"/>
      <rect width="256" height="232" rx="4" fill="#ecc18b"/>
      ${grain(256,232)}
      ${hollow?dot(128,172,40,ink)+dot(128,172,37,'#b77c50')+dot(128,174,34,'#473026'):''}
      ${line('M13 36H243M13 86H243',ink,10)}${line('M13 34H243M13 84H243','#ce8738',6)}
      ${tongues}
      ${line('M13 58H243',ink,19)}${line('M13 57H243','#625f5b',15)}${line('M13 53H243','#c2bfb6',4)}
      ${[17,239].map(x=>dot(x,57,7,'#aaa79d')+line(`M${x-3} 57h6`,ink)).join('')}
    </g></g>`);
}
all('[data-body]').forEach(el=>el.innerHTML=body(el.dataset.body));

// In Tonhöhenfolge anordnen, damit die Animation beim hohen C endet.
const octave = ['C','Cis','D','Dis','E','F','Fis','G','Gis','A','B','H','C'];
let whiteKeys = 0;
$('#piano').innerHTML = octave.map(name=>{
  if(['Cis','Dis','Fis','Gis','B'].includes(name)){
    return `<div class="black" style="left:${100*whiteKeys/8}%"><span class="before">${name}</span></div>`;
  }
  whiteKeys++;
  return `<div>${name}</div>`;
}).join('');

// Ein Band mit sichtbarer Wicklung und einem freien Ende
$('#coil').innerHTML=svg('0 0 670 595','Illustration eines aufgewickelten schmalen Federstahlbands',metal+`
  <g transform="rotate(-16 336 330)">
  ${repeat(34,i=>{
    const rx=126+i*4.2, ry=69+i*2.35;
    return `<path d="M${336-rx} 264a${rx} ${ry} 0 0 1 ${2*rx} 0v32a${rx} ${ry} 0 0 0 -${2*rx} 0Z" fill="#66615b" stroke="#393836" stroke-width="2"/>`;
  })}
  ${repeat(34,i=>`<ellipse cx="336" cy="264" rx="${126+i*4.2}" ry="${69+i*2.35}" stroke="#524d48" fill="none" stroke-width="1.9"/>`)}
  <path d="M71 264a265 147 0 0 0 530 0v32a265 147 0 0 1-530 0Z" fill="url(#steel)" stroke="${ink}" stroke-width="2"/>
  <g class="ribbon"><path d="M601 264Q605 417 238 457L15 485v32l223-28Q605 449 601 296Z" fill="${accent}" stroke="${ink}" stroke-width="2"/>
  ${line('M18 489L238 461Q600 421 600 268','#97c4ff',2.5)}</g></g>`);

// Frontansicht. Schrauben drücken aussen auf die Stange, die Mitte hebt sich relativ dazu.
function clamp(x,w,n,bent){
  const end=x+w;
  const pieces=repeat(n,i=>{
    const px=x+88+i*(w-176)/(n-1);
    return `<rect x="${px-18}" y="240" rx="3" width="36" height="17" fill="#a6a5a0" stroke="${ink}" stroke-width="2.5"/>`;
  });
  return `<g><g class="pieces">${pieces}</g><g class="fastening">
    ${[x+31,end-31].map(px=>`
      <rect x="${px-9}" y="173" width="18" height="140" fill="#a39f95" stroke="${ink}" stroke-width="2"/>
      <rect x="${px-26}" y="165" rx="4" width="52" height="27" fill="#736c65" stroke="${ink}" stroke-width="2"/>
      ${line(`M${px} 66v73m-16 -17l16 17 16 -17`,accent,6)}`).join('')}
    <g fill="none" class="${bent?'flexbar':''}">
      <path d="M${x} 216H${end}" stroke="${ink}" stroke-width="50"/>
      <path d="M${x+2} 216H${end-2}" stroke="#67635e" stroke-width="46"/>
      <path d="M${x+2} 207H${end-2}" stroke="#bdbab2" stroke-width="10"/>
    </g>
  </g></g>`;
}
$('#bars').innerHTML=svg('0 0 1380 400','Blick auf die Stirnseiten der Lamellen. Die lange Stange biegt sich zwischen den Schrauben nach oben. Kürzere Stangen halten die Lamellen auch in der Mitte.',`
  <rect x="46" y="257" width="1288" height="81" rx="6" fill="#e2b07b"/>
  <g transform="translate(46 257)">${grain(1288,81)}</g>
  <g class="longbar">${clamp(90,1200,16,true)}
  <g data-at="0">${label(690,132,'Druckstange','middle')}${line('M690 148v39',ink)}
    ${label(690,387,'Lamellen','middle')}${line('M690 358L656 254',ink)}</g>
  <g data-at="1">${line('M690 157V232M682 167L690 157L698 167M682 222L690 232L698 222',accent,3)}
    ${label(690,63,'zu wenig Druck','middle',accent)}</g></g>
  <g data-at="2">${clamp(90,540,8,false)}${clamp(750,540,8,false)}</g>`);
let bending;
function bend(step,animate){
  cancelAnimationFrame(bending);
  const start=performance.now();
  const frame=now=>{
    const t=animate?Math.min(1,(now-start)/850):1;
    const d=step===1?1-(1-t)**3:0;
    all('.flexbar path').forEach((p,i)=>{
      const a=i?2:0, y=i===2?207:216;
      p.setAttribute('d',`M${90+a} ${y}H195 C335 ${y} 455 ${y-d*94} 690 ${y-d*94} S1045 ${y} 1185 ${y} H${1290-a}`);
    });
    if(t<1) bending=requestAnimationFrame(frame);
  };
  frame(start);
}

// Pixelpanorama für die Live-Vorführung.
function panorama(){
  let seed=45674;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const c=['#121729','#253453','#694968','#d18271','#654965','#493955','#2d2c48','#191c31','#101525','#ffc897'];
  const id='eve';
  const rect=(x,y,w,h,color,op=1)=>`<rect x="${Math.round(x)}" y="${Math.round(y)}" width="${w}" height="${h}" fill="${color}" opacity="${op}"/>`;
  let art=`<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">
  ${[0,.41,.64,.72,1].map((s,i)=>`<stop offset="${s}" stop-color="${c[[0,1,2,3,6][i]]}"/>`).join('')}</linearGradient></defs>
  <g shape-rendering="crispEdges">${rect(0,0,400,225,'url(#'+id+')')}`;
  art+=repeat(145,()=>{const x=rand()*400,y=rand()*137,l=rand();return rect(x,y,1,1,c[9],l)});
  art+=repeat(20,()=>{let x=rand()*400,y=rand()*70+64;return rect(x,y,Math.round(rand()*36+7),1,c[9],.28)+rect(x-4,y+2,13,1,c[9],.16)});
  art+='<g class="sun">'+rect(279,87,48,48,c[9],.06)+rect(284,92,38,38,c[9],.13)+rect(290,98,26,26,c[9])+'</g>';
  function tree(x,y,h,color){
    let t=rect(x-1,y-h,2,h,color);
    for(let i=2;i<h*.91;i+=2){
      const r=Math.floor(i*.21+rand()*2);
      t+=rect(x-r,y-h+i,2*r+1,2,color);
    }
    return t;
  }
  [4,5,6,7,8].forEach((k,j)=>{
    art+='<g class="shore">';
    const base=158+j*8;
    let edge=0;
    for(let x=0;x<=400;x+=2){
      edge=.84*edge+rand()*3-1.5;
      let y=Math.round(base-11-((Math.cos(x*.043+j*4)+1)*8+Math.sin(x*.14+j)*3)*(1+j*.1)-
        Math.pow(Math.abs(x-220)/210,3)*47+edge);
      if((j===2&&x>192&&x<354)||(j===3&&x>105&&x<337)||(j===4&&x>61&&x<371)) continue;
      if(j>=2){
        const [l,r]=[[192,354],[105,337],[61,371]][j-2];
        const depth=Math.min(1,Math.abs(x-(x<230?l:r))/46);
        y=Math.round(base+(y-base)*depth);
      }
      art+=rect(x,y,2,base-y+1,c[k]);
      if(j>=1 && rand()>.56 && base-y>6) art+=tree(x,y+2,Math.floor((rand()*.8+.3)*j*6+4),c[k]);
    }
    if(j<4) art+=rect(0,base+1,400,2,c[k],.27);
    if(j===4) art+=rect(0,base,400,36,c[k]);
    art+='</g>';
  });
  art+=repeat(124,()=>rect(300+(rand()-.5)*85,162+rand()*28,Math.floor(rand()*12+1),1,c[9],rand()*.65));
  art+=repeat(107,()=>rect(rand()*400,164+rand()*26,Math.floor(rand()*14+2),1,c[7],.24));
  art+='<g class="shore">'+tree(18,188,89,c[8])+tree(37,190,61,c[8])+tree(394,196,100,c[8])+'</g>';
  return svg('0 0 400 225','',art+'</g>');
}
$('.night .sky').innerHTML=panorama();

// Konturen des ersten Blender-Entwurfs aus kalimba.glb in cm, einschliesslich
// der schrägen Öffnung. Nur die Darstellung der Holzoberflächen ist stilisiert.
function makeModel(){
  const outline=[[0,0],[30,4],[30,16],[0,16]];
  const slot=[[1,1],[29,5],[29,8],[1,4]];
  const parts=[
    // Grundriss, Unter- und Oberkante, Versatz in der Explosionsansicht
    [outline,0,.5,[0,0,-10]],
    [[[0,16],[1,15],[29,15],[30,16]],.5,2,[0,2.1,0]],
    [[[30,4],[30,16],[29,15],[29,5]],.5,2,[2,0,0]],
    [[[0,0],[1,1],[1,15],[0,16]],.5,2,[-2,0,0]],
    [[[0,0],[30,4],[29,5],[1,1]],.5,2,[0,-2.1,0]],
    [[[1,12],[29,12],[29,14],[1,14]],1.5,2,[0,0,4.4]],
    [outline,2,2.5,[0,0,10.6]],
    [[[0,14],[30,14],[30,16],[0,16]],2.5,3,[0,0,14.4]]
  ];
  const face=(color,stroke=1.6)=>`<path fill="${color}" fill-rule="evenodd" stroke="#59311f" stroke-linejoin="round" stroke-width="${stroke}"/>`;
  const grainPattern=`<pattern id="maple" patternUnits="userSpaceOnUse" width="210" height="47">
    ${repeat(7,i=>line(`M0 ${i*7+2} q53 ${Math.sin(i*25)*7} 105 0t105 0`,'#8d482451',.95))}
    </pattern>`;
  const bodyParts=parts.map((_,i)=>`<g class="panel">
    ${face('#9f5738')}${repeat(4,()=>face('#bf7146'))}
    ${i===6?repeat(4,()=>face('#8e472e')):''}
    ${face(i===7||i===5?'#e4905e':'#edb885')}${face('url(#maple)',0)}
  </g>`).join('');
  $('#modell').innerHTML=svg('0 0 800 730','Explosionsansicht des Blender-Entwurfs. Boden, vier Seiten, Verstärkung, Decke mit schlitzförmiger Öffnung und obere Leiste.',`
    <defs>${grainPattern}</defs>
    <path id="guides" stroke="${accent}" stroke-width="1.6" fill="none" stroke-dasharray="6 7"/>
    ${bodyParts}`);
  const faces=all('#modell .panel').map(g=>[...g.children]);
  const path=points=>'M'+points.join('L')+'Z';
  return progress=>{
    const a=-.07-progress*.27, b=.8-.385*progress;
    const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    const scale=20.4-2.1*progress;
    function point(x,y,z){
      x-=15;y-=8;z-=1.5+progress*2;
      return [(400+scale*(x*ca+y*sa)).toFixed(2),(365+scale*((x*sa-y*ca)*sb-z*cb)).toFixed(2)];
    }
    $('#guides').setAttribute('d',outline.map(([x,y])=>'M'+point(x,y,-10*progress)+'L'+point(x,y,2+10.6*progress)).join(''));
    $('#maple').setAttribute('patternTransform',`rotate(${Math.atan2(sa*sb,ca)*180/Math.PI})`);
    parts.forEach(([poly,z0,z1,[dx,dy,dz]],index)=>{
      const project=(points,z)=>points.map(([x,y])=>point(x+dx*progress,y+dy*progress,z+dz*progress));
      const f=faces[index];
      const base=project(poly,z0),top=project(poly,z1);
      const cut=index===6, low=cut?project(slot,z0):[],high=cut?project(slot,z1):[];
      f[0].setAttribute('d',path(base)+(cut?path(low):''));
      function sides(bottom,upper,start){
        upper.forEach((p,i)=>{
          const j=(i+1)%4;
          const el=f[i+start];
          el.setAttribute('d',path([p,upper[j],bottom[j],bottom[i]]));
          el.setAttribute('fill',start===5?'#87462b':Math.abs(p[0]-upper[j][0])<110?'#a45b38':'#c77c50');
        });
      }
      sides(base,top,1);
      if(cut)sides(low,high,5);
      const surface=path(top)+(cut?path(high):'');
      f[f.length-2].setAttribute('d',surface);
      f[f.length-1].setAttribute('d',surface);
    });
  };
}
const projectModel=makeModel();
projectModel(1);
