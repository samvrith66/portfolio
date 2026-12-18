function setupWorkbench(){
  const sections=[...document.querySelectorAll('body > section')];
  const names=['Home','About','Projects','Capabilities','Experience','Notes','Contact'];
  const palette=$('#palette'), inspect=$('#inspection'), search=$('#search'), results=$('#results');
  const theme=$('#theme-switch'), trigger=$('#commands-open');
  const number=n=>String(n+1).padStart(2,'0');

  function visit(section,target=section){
    if(target===section) section.tabIndex=-1;
    if(location.hash!=='#'+section.id) location.hash=section.id;
    target.focus({preventScroll:true});
    section.scrollIntoView();
  }
  function selectProject(i){
    go(i);
    visit($('#work'),sel.children[i]);
  }

  // Native modal dialogs keep the rest of the document inert and restore focus.
  function dismiss(dialog){
    if(dialog.classList.contains('leaving'))return;
    if(motion.matches){dialog.close();return}
    dialog.classList.add('leaving');
    setTimeout(()=>{dialog.close();dialog.classList.remove('leaving')},145);
  }
  for(const dialog of [palette,inspect]){
    dialog.querySelector('[data-close]').onclick=()=>dismiss(dialog);
    dialog.oncancel=e=>{e.preventDefault();dismiss(dialog)};
    dialog.onclick=e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss(dialog);
    };
  }

  // The palette delegates to the same links and controls as the page.
  const actions=[
    ...sections.map((s,i)=>[names[i],'Section',()=>visit(s),['landing','profile','work','skills','education timeline','certifications achievements','get in touch'][i]]),
    ...P.map((p,i)=>[p.n,'Project',()=>selectProject(i),'explore '+p.t.join(' ')]),
    ['Download résumé','File',()=>$('.term a[download]').click(),'resume pdf cv'],
    ['Open GitHub','Profile',()=>$('.term a[href*="github.com"]').click()],
    ['Open LinkedIn','Profile',()=>$('.term a[href*="linkedin.com"]').click()],
    ['Contact me by email','Email',()=>$('.term a[href^="mailto:"]').click()],
    ['Switch theme','Display',()=>theme.click(),'light dark mode'],
    ['Open interactive terminal','System',()=>visit($('#top'),input),'console shell']
  ];
  let matches=[],active=0;
  function highlight(index){
    if(!matches.length)return;
    active=(index+matches.length)%matches.length;
    const options=results.children;
    for(let i=0;i<options.length;i++)options[i].setAttribute('aria-selected',i===active);
    search.setAttribute('aria-activedescendant',options[active].id);
    options[active].scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function filter(){
    const normalize=text=>text.toLowerCase().replace(/[-\s]+/g,' ').trim();
    const query=normalize(search.value);
    const terms=query.split(' ');
    const rank=([title])=>{
      const name=normalize(title);
      return name===query?0:name.startsWith(query)?1:name.includes(query)?2:3;
    };
    matches=actions.filter(([title,type,,keywords=''])=>{
      const text=normalize(title+' '+type+' '+keywords);
      return terms.every(term=>text.includes(term));
    }).sort((a,b)=>rank(a)-rank(b));
    results.replaceChildren();
    search.removeAttribute('aria-activedescendant');
    matches.forEach(([title,type],i)=>{
      const option=document.createElement('div');
      option.setAttribute('role','option');
      option.id='command-'+i;
      option.innerHTML='<small>'+type+'</small><span>'+title+'</span>';
      option.onclick=()=>execute(i);
      results.append(option);
    });
    if(!matches.length)results.textContent='No matching commands.';
    highlight(0);
  }
  function execute(i){
    if(!matches[i]||palette.classList.contains('leaving'))return;
    // External actions need the original click/keypress for browser activation.
    palette.close();
    matches[i][2]();
  }
  function openPalette(){
    if(inspect.open||palette.open)return;
    search.value='';
    palette.showModal();
    filter();
    search.focus();
  }
  if(/Mac|iPhone|iPad/.test(navigator.platform))trigger.querySelector('kbd').textContent='⌘ K';
  trigger.onclick=openPalette;
  search.oninput=filter;
  search.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Enter'){e.preventDefault();execute(active)}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();highlight(active+(e.key==='ArrowDown'?1:-1))}
  };
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();
      if(e.repeat||inspect.open)return;
      if(palette.open)dismiss(palette);else openPalette();
    }
    if(e.key==='Escape'&&!inspect.open&&!palette.open)stopMatrix();
  });

  // Project workflows follow the repositories' README diagrams and demo flows.
  const records={
    BolPay:{
      features:['Multilingual voice prompts','Scam checks and explicit confirmation','Family-assisted approvals'],
      flow:['Spoken request','BolPay app','Node.js server','Practice payment'],
      note:'Prototype with sample bills. The app also applies shared dialogue and safety rules.',
      skills:['JavaScript','SQL']
    },
    'Mini-SIEM':{
      features:['Log Explorer with timestamped events','Severity and attack-type charts','Incident review and simulated detection rules'],
      flow:['Sample events','Log ingestion','Detection rules','Alerts','SOC dashboard'],
      note:'The screenshots show the actual frontend with sample events.',
      skills:['SQL','Cybersecurity']
    },
    KaamSetu:{
      role:'Cloud and data contributor',
      features:['Voice-based sign-up','Nearby job recommendations with match explanations','Spoken alerts through Telegram'],
      flow:['Voice note','Transcription','Location lookup','Job matching','Spoken alert']
    },
    'MindMom AI':{
      features:['Role-specific dashboards','Simulated check-ins and alerts','Family support requests'],
      flow:['Mother check-in','Doctor review','ASHA follow-up','Doctor closes alert'],
      note:'Frontend demonstration using synthetic data. Screening, AI and alerts are simulated.',
      skills:['UI/UX Design']
    }
  };
  let photos=[],photo=0,zoom=1;
  const architecture=setupArchitecture(inspect);
  const viewport=$('#viewport'),figure=$('#figure'),paging=$('#paging');
  function resizeFigure(){
    if(!inspect.open||!figure.naturalWidth)return;
    const size=Math.min(viewport.clientWidth/figure.naturalWidth,viewport.clientHeight/figure.naturalHeight);
    figure.style.width=Math.floor(size*figure.naturalWidth*zoom)+'px';
  }
  function setZoom(value){
    zoom=Math.max(1,Math.min(3,value));
    $('#fit').textContent=Math.round(zoom*100)+'%';
    $('#zoom-out').disabled=zoom===1;
    $('#zoom-in').disabled=zoom===3;
    resizeFigure();
    viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2;
    viewport.scrollTop=0;
  }
  function showFigure(index){
    photo=(index+photos.length)%photos.length;
    const [src,label,alt=label]=photos[photo];
    figure.alt=P[cur].n+' · '+alt;
    figure.src=src;
    $('#caption').textContent='FIG. '+number(photo)+' / '+photos.length+'  ·  '+label;
    setZoom(1);
  }
  figure.onload=resizeFigure;
  new ResizeObserver(resizeFigure).observe(viewport);
  paging.firstElementChild.onclick=()=>showFigure(photo-1);
  paging.lastElementChild.onclick=()=>showFigure(photo+1);
  $('#zoom-out').onclick=()=>setZoom(zoom-.5);
  $('#zoom-in').onclick=()=>setZoom(zoom+.5);
  $('#fit').onclick=()=>setZoom(1);
  inspect.onkeydown=e=>{
    if(!$('#system-panel').hidden||e.target.closest('[role=tablist]'))return;
    if(photos.length<2||zoom>1&&e.target===viewport)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showFigure(photo+(e.key==='ArrowLeft'?-1:1))}
  };
  info.addEventListener('click',e=>{
    if(!e.target.closest('#inspect-open'))return;
    const p=P[cur],record=records[p.n];
    photos=p.gallery||p.shots;
    paging.hidden=photos.length===1;
    $('#inspect-title').textContent='Project '+number(cur)+' / '+p.n;
    const items=values=>values.map(v=>'<li>'+v+'</li>').join('');
    $('#report').innerHTML=`
      <h3>Overview</h3><p>${p.d}</p>
      ${record.note?'<p class="report-note">'+record.note+'</p>':''}
      <h3>My contribution</h3><p>${record.role||p.role}</p>
      <h3>Key features</h3><ul>${items(record.features)}</ul>
      <h3>Technology stack</h3><ul class="tags">${items(p.t)}</ul>
      <h3>Workflow</h3><ol class="workflow">${items(record.flow)}</ol>
      <div class="sources"></div>`;
    info.querySelectorAll('a').forEach(a=>$('#report .sources').append(a.cloneNode(true)));
    architecture.prepare(p.n,cur);
    inspect.showModal();
    inspect.scrollTop=0;
    const shown=photos.findIndex(([src])=>src===$('#pv img').getAttribute('src'));
    showFigure(Math.max(0,shown));
  });
  // Keep the original catalogue labels. Only verified matches become controls.
  let expanded=null;
  function collapse(){
    if(!expanded)return;
    expanded.setAttribute('aria-expanded','false');
    expanded.parentElement.classList.remove('linked');
    expanded=null;
  }
  document.querySelectorAll('.spec li').forEach((row,n)=>{
    const label=row.textContent.trim();
    const related=P.filter(p=>p.t.includes(label)||records[p.n].skills?.includes(label));
    if(!related.length)return;
    const control=document.createElement('button'),links=document.createElement('div');
    control.className='tech';
    control.append(...row.childNodes);
    links.id='matches-'+n;
    links.className='matches';
    control.setAttribute('aria-controls',links.id);
    control.setAttribute('aria-expanded','false');
    control.setAttribute('aria-label',label+' · '+related.map(p=>p.n).join(', '));
    for(const p of related){
      const link=document.createElement('a');
      link.href='#work';
      link.textContent=p.n+' ↗';
      link.onclick=e=>{e.preventDefault();collapse();selectProject(P.indexOf(p))};
      links.append(link);
    }
    function expand(){
      collapse();
      expanded=control;
      control.setAttribute('aria-expanded','true');
      row.classList.add('linked');
    }
    row.append(control,links);
    row.classList.add('connected');
    row.onpointerenter=e=>{if(e.pointerType==='mouse'&&!expanded?.parentElement.matches(':focus-within'))expand()};
    row.onpointerleave=()=>{if(expanded===control&&!row.matches(':focus-within'))collapse()};
    control.onfocus=expand;
    control.onclick=()=>{control.focus({preventScroll:true});expand()};
    row.onfocusout=e=>{if(expanded===control&&!row.contains(e.relatedTarget))collapse()};
    row.onkeydown=e=>{if(e.key==='Escape'){control.focus();collapse()}};
  });
  document.addEventListener('click',e=>{if(expanded&&!expanded.parentElement.contains(e.target))collapse()});

  // Mark actual section offsets, including the last reachable scroll position.
  const marks=$('#marks'),indicator=marks.firstElementChild;
  const markers=sections.map((section,i)=>{
    const a=document.createElement('a');
    a.href='#'+section.id;
    a.title=names[i];
    a.setAttribute('aria-label',names[i]);
    marks.append(a);
    return a;
  });
  let starts=[],lastSection=-1,lastPercent=-1;
  function measureScale(){
    starts=sections.map(s=>layoutTop(s));
    markers.forEach((a,i)=>a.style.setProperty('--start',100*clamp(starts[i]/Math.max(1,limit))+'%'));
  }
  function updateScale(y){
    const fraction=clamp(y/Math.max(1,limit)),percentage=Math.round(fraction*100);
    const current=fraction>=.999?sections.length-1:starts.reduce((idx,top,i)=>top<=y+height*.35?i:idx,0);
    indicator.style.setProperty('--fraction',fraction*100+'%');
    if(percentage!==lastPercent){
      $('#position').textContent=percentage+'%';
      lastPercent=percentage;
    }
    if(lastSection===current)return;
    lastSection=current;
    $('#section-name').textContent=names[current];
    markers.forEach((a,i)=>{
      if(i===current)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }

  let matrixTimer;
  function stopMatrix(){
    clearTimeout(matrixTimer);
    $('#matrix')?.remove();
  }
  function matrix(){
    if(motion.matches)return '01 10 01 / Matrix paused for reduced motion.';
    const rain=document.createElement('div');
    rain.id='matrix';
    rain.setAttribute('aria-hidden','true');
    for(let i=0;i<32;i++){
      const strip=document.createElement('span');
      strip.textContent=Array.from({length:18},()=>Math.random()>.5?'0':'1').join('');
      strip.style.animationDelay=(-Math.random()*2)+'s';
      rain.append(strip);
    }
    log.append(rain);
    matrixTimer=setTimeout(stopMatrix,3600);
    return 'Matrix sequence complete.';
  }
  motion.addEventListener('change',stopMatrix);
  function hiddenCommand(cmd){
    switch(cmd){
      case 'sudo':return 'Permission denied. Even the owner has to ask nicely.';
      case 'matrix':return matrix();
      case 'football':return 'I represented Karnataka in South Zone district-level football and played in university tournaments.';
      case 'secret':return 'Developer note / The blueprint traces keep moving even when the waveform is paused. Try it.';
      case 'credits':return 'Samvrith Singh · HTML, CSS, JavaScript, SVG and ScrollCraft · Space Mono · Simple Icons';
      case 'theme':theme.click();return 'Display set to '+document.documentElement.dataset.theme+' mode.';
      default:return 'Unknown command. Try help.';
    }
  }
  return {measureScale,updateScale,hiddenCommand,stopMatrix};
}
