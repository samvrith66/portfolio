// Coordinates are percentages of each section. Shared edge terminals join adjacent sheets.
const blueprint = (() => {
  const plans = {
    top: ['SYSTEM',
      [[0,17],[12,17],[15,21],[49,21],[53,17],[77,17],[81,21],[98,21],[98,100]],
      [[0,64],[2,64],[2,83],[8,91],[41,91],[45,86],[53,86],[57,81],[57,48]],
      [[100,14],[87,14],[85,16],[53,16],[49,20],[19,20]]],
    about: ['DEVELOP',
      [[98,0],[98,77],[93,86],[70,86],[64,96],[2,96],[2,100]],
      [[0,12],[24,12],[28,6],[43,6],[47,15],[47,62]]],
    work: ['PROJECTS',
      [[2,0],[2,6],[5,11],[36,11],[39,6],[91,6],[98,15],[98,100]],
      [[0,86],[20,86],[24,92],[59,92],[62,88],[76,88]]],
    skills: ['MODULES',
      [[98,0],[98,14],[94,20],[76,20],[70,11],[51,11]],
      [[100,91],[86,91],[82,95],[6,95],[2,89],[2,100]]],
    path: ['PROCESS',
      [[2,0],[2,31],[6,36],[6,67],[12,75],[35,75],[39,80],[39,94],[44,100]],
      [[0,40],[3,40],[3,78],[8,84],[28,84],[32,89],[32,100]]],
    records: ['ARCHIVE',
      [[44,0],[44,23],[40,29],[40,86],[35,93],[2,93],[2,100]],
      [[32,0],[32,6],[27,12],[20,12]]],
    contact: ['CONNECT',
      [[2,0],[2,51],[9,67],[30,67],[36,53],[51,53]],
      [[0,86],[16,86],[22,72],[31,72],[38,56],[51,56]],
      [[100,9],[78,9],[72,21],[72,38],[63,53],[52,53]]]
  };
  // In stacked layouts the side gutters are the only uninterrupted signal runs.
  const narrow = [
    [[0,9],[94,9],[98,11],[98,100]],
    [[98,0],[98,96],[92,98],[2,98],[2,100]],
    [[2,0],[2,3],[7,5],[94,5],[98,7],[98,100]],
    [[98,0],[98,97],[91,99],[2,99],[2,100]],
    [[2,0],[2,2],[93,2],[98,4],[98,100]],
    [[98,0],[98,96],[90,98],[2,98],[2,100]],
    [[2,0],[2,89],[8,93],[92,93],[98,89],[98,52]]
  ];
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.setAttribute('aria-hidden','true');
  document.body.prepend(sheet);
  const parts = Object.entries(plans).map(([id,[word,...paths]],index) => {
    const section = document.getElementById(id);
    const layer = document.createElement('div');
    layer.className = 'draft';
    layer.setAttribute('aria-hidden','true');
    layer.innerHTML = '<div class="ghost">'+word+'</div><svg></svg>';
    section.append(layer);
    return {section,layer,svg:layer.lastChild,paths,index};
  });

  function draw(part,w,h) {
    const {index,svg,paths,section} = part;
    const small = w < 701;
    const inset = Math.round(w*.05);
    const y = index===0 ? h-(small?12:34) : 35;
    const right = index%2===0;
    const x = right ? w-inset : inset;
    const cross = (a,b) => `<path d="M${a-6} ${b}h12m-6 -6v12"/>`;
    const label = 'FIG. 0'+(index+1)+'  /  '+String(Math.round(part.top)).padStart(4,'0');
    let art = '';
    const routes = w<=900 ? [narrow[index]] : paths;
    routes.forEach((points,k) => {
      const coords = points.map(([a,b]) => [Math.round(a*w/100),Math.round(b*h/100)]);
      const d = 'M'+coords.map(p=>p.join(' ')).join('L');
      art += `<path class="wire" pathLength="1" d="${d}"/>`;
      for(const [a,b] of [coords[1],coords.at(-2),coords.at(-1)]){
        art += `<circle class="node" cx="${a}" cy="${b}" r="2.6"/>`;
      }
      if(k===0 || (!small && k===1 && (index===0 || index===6))){
        art += `<g class="signal"><circle class="pulse" r="2.7" style="offset-path:path('${d}');--speed:${11+index%4+k*3}s;--start:-${k?9:2}s"/></g>`;
      }
    });
    const sign = right ? -1 : 1;
    const tickX = x+sign*(small?110:165);
    art += `<g class="mark">${cross(x,y)}${cross(w-x,y)}
      <path d="M${tickX} ${y}h${sign*(small?50:125)}m0 -4v8M${tickX} ${y-4}v8"/></g>
      <text class="notation" x="${x+sign*15}" y="${y+3}" text-anchor="${right?'end':'start'}">${label}</text>`;
    if(!small){
      const z = Math.round(w*.023);
      art += `<g class="datum" transform="translate(${index%2?w-z:z} ${Math.round(h*.45)})">
        <path d="M0 -65V65${Array.from({length:14},(_,i)=>'M0 '+(i*10-65)+'h'+(i%3?4:9)).join('')}"/>
        <circle r="9" cy="-87"/>${cross(0,-87)}</g>`;
      if(index===0 || index===2){
        art += `<text class="notation" x="${w*.77}" y="${index===0?h*.13:58}">X ${Math.round(w*.77)}  +  Y ${index===0?Math.round(h*.13):58}</text>`;
      }
    }
    if(section.id==='skills'){
      for(const module of section.querySelectorAll('.spec')){
        const a = module.offsetLeft, b = module.offsetTop;
        art += `<path class="mark" d="M${a-7} ${b+5}v-12h12M${a+module.offsetWidth-5} ${b-7}h12v12"/>`;
      }
    }
    svg.innerHTML = art;
  }

  function measure(){
    for(const p of parts){
      const w=p.layer.clientWidth,h=p.layer.clientHeight,top=p.section.offsetTop;
      if(p.w===w && p.h===h && p.top===top) continue;
      Object.assign(p,{w,h,top});
      draw(p,w,h);
    }
  }
  function paint(scroll,vh,limit,reduced){
    const gridOffset = reduced ? 0 : -scroll*.085%(innerWidth<=700?128:160);
    sheet.style.transform = 'translate3d(0,'+gridOffset+'px,0)';
    for(const {layer,top,h,index} of parts){
      const visible = scroll+vh>=top && scroll<=top+h;
      layer.classList.toggle('active',visible);
      if(!visible) continue;
      const span = Math.max(1,Math.min(vh*.85,limit+vh-top));
      const enter = reduced || !index ? 1 : (scroll+vh-top)/span;
      const drift = reduced ? 0 : ((scroll+vh*.5-top-h*.5)/(vh+h)) * Math.min(vh*.16,135);
      const set=(key,val)=>layer.style.setProperty('--'+key,val);
      set('shift',drift.toFixed(2)+'px');
      set('undrawn',1-scrollCraftCue(enter,0,.96));
      set('show',scrollCraftCue(enter,0,.66));
      set('mark',scrollCraftCue(enter,.06,.43));
      set('note',scrollCraftCue(enter,.14,.56));
    }
  }

  document.addEventListener('visibilitychange',()=>{
    document.body.classList.toggle('asleep',document.hidden);
  });
  return {measure,paint};
})();
