// Each component has a title, implementation, symbol and inspection note.
// Grid cells are zero-based, in reading order. The narrow plan uses two columns.
const projectSystems={
  // app/src/voice/voice.ts, shared/dialogue.js, server/routes.js, server/payments/orders.js
  BolPay:{
    title:'Voice payment request',status:'Payment prototype',
    scope:'Practice mode uses sample bills. Speech needs a configured provider. This trace excludes real UPI transfers.',
    intro:'Follow a spoken bill request through confirmation and a practice order. Select a component to inspect its connections.',
    wide:[0,1,2,5,4,3,7],narrow:[0,1,3,2,4,6,5],
    nodes:[
      ['Voice input','Expo · React Native','audio','The phone records a short request and sends audio, its format and language hints to the transcription route.'],
      ['Transcription','Node.js · /api/stt','server','The server calls a configured speech provider such as Sarvam or Gemini. It returns the transcript to the app.'],
      ['Bill dialogue','JavaScript','logic','The app applies shared dialogue rules to the transcript, resolves the requested bill and asks for missing information.'],
      ['Confirmation','Dialogue state','check','The app asks the user to confirm the bill and amount. The dialogue can request an order only after an explicit yes.'],
      ['Order handler','Node.js','server','POST /api/orders checks the authenticated order request, records the order and uses the configured payment provider.'],
      ['Practice result','Demo provider','check','The demo payment path lets the app report a simulated outcome to the orders service. No money moves here.'],
      ['Order records','PostgreSQL','db','The server writes the order amount, state and idempotency key to PostgreSQL so repeat requests can be identified.']
    ],
    edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[4,6,true]],
    trace:[
      [0,'A user asks to pay a saved electricity bill. The app records the request.'],
      [1,'The speech route receives the audio and returns the recognized words.'],
      [2,'The app identifies the bill and prepares the amount for review.'],
      [3,'The user hears the details and explicitly confirms the payment.'],
      [4,'The authenticated order handler checks the confirmed request.'],
      [6,'PostgreSQL inserts the order and returns its ID.'],
      [4,'The order handler uses the demo provider for this practice bill.'],
      [5,'The demo provider supplies the practice payment path. The example ends without a real transfer.']
    ]
  },
  // backend/routes/{events,alerts}.py, backend/detection/engine.py, frontend/src/services/alertsService.ts
  'Mini-SIEM':{
    title:'Failed login to security alert',status:'Educational SIEM',
    scope:'This is the repository’s event and Alerts API path. The overview screenshot uses sample data and does not demonstrate a live feed.',
    intro:'Follow one event that completes a failed-login pattern. The log and alert endpoints read different records.',
    wide:[0,3,4,1,2,5,8,7],narrow:[0,1,3,5,4,6,7,2],
    nodes:[
      ['Sample event','JSON','file','The example supplies a failed login with a source IP and event type to the ingestion endpoint.'],
      ['Event intake','Flask · POST','server','POST /api/events validates the JSON, inserts the event and passes the saved row to the detection engine.'],
      ['Event history','SQLite','db','Stored events supply the history used by detection rules. A separate read endpoint lists the events for review.'],
      ['Detection rules','Python','logic','The engine counts failed logins from the same source in the last 60 seconds. Five or more meet the rule threshold.'],
      ['Alert records','SQLite','db','A rule match inserts an alert or updates the existing open alert for that rule and source. Both tables share one database.'],
      ['Alerts API','Flask · GET','server','GET /api/alerts returns stored alerts to the frontend when the Alerts page requests them.'],
      ['Alerts page','React · TypeScript','screen','The useAlerts hook requests alerts through the frontend service. The service maps the returned rows for display.'],
      ['Log queries','Flask · GET','file','GET /api/events lists event rows independently of whether a detection rule produced an alert.']
    ],
    edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[2,7]],
    trace:[
      [0,'The example begins with a fifth failed login from the same source within one minute.'],
      [1,'Flask validates the event type and source IP before saving the event.'],
      [2,'The new row joins the four earlier failures in SQLite.'],
      [3,'The Python rule counts five failures in its 60-second window.'],
      [4,'The engine creates an alert or updates the matching open alert.'],
      [5,'When requested, the alerts endpoint reads the stored alert and returns JSON.'],
      [6,'The React Alerts page maps the response into a reviewable list.']
    ]
  },
  // services/bot/src/lambda.ts, packages/core/src/{bot/handler,services/workflows,matching}.ts
  KaamSetu:{
    title:'Voice introduction to nearby job',status:'Configured cloud path',
    scope:'This example follows the configured provider path. The repository also supports mock adapters. A job alert requires a qualifying match.',
    intro:'Follow a Telegram voice introduction through profile confirmation and job ranking to a spoken reply.',
    wide:[0,1,2,5,4,3,6,7,8],narrow:[0,1,3,2,4,5,7,6,8],
    nodes:[
      ['Voice note','Telegram','audio','A worker sends a voice introduction. Telegram forwards the message update, including its audio file ID, to the webhook.'],
      ['Bot webhook','API Gateway · Lambda','server','The Lambda handler passes the Telegram update to the bot. The bot retrieves the voice file for transcription.'],
      ['Speech to text','ElevenLabs','audio','The configured speech adapter turns the recording into a transcript and passes it back for profile registration.'],
      ['Profile fields','Amazon Bedrock','logic','The language adapter extracts profile details from the transcript. The workflow can ask for missing information before continuing.'],
      ['Locality','Amazon Location','pin','The location adapter geocodes the worker’s locality. The coordinates are used for nearby job lookup.'],
      ['Profile review','Telegram bot','check','The bot presents the extracted skills, locality and wage for confirmation before offering nearby work.'],
      ['Job ranking','TypeScript','logic','The service queries nearby open jobs, filters by trade and ranks eligible matches. It prepares an alert for the top result.'],
      ['Speech output','ElevenLabs','audio','The alert service prepares a localized message with the job details and asks the speech adapter to generate audio.'],
      ['Worker alert','Telegram','screen','The bot sends the job alert to the worker’s chat. A text message is available when speech output fails.']
    ],
    edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]],
    trace:[
      [0,'A worker introduces their trade and locality in a Telegram voice note.'],
      [1,'The webhook delivers the update to the bot, which retrieves the recording.'],
      [2,'The speech adapter transcribes the introduction.'],
      [3,'The workflow extracts a trade, locality and expected wage from the words.'],
      [4,'The locality is resolved to coordinates for the nearby search.'],
      [5,'The worker confirms the proposed profile in Telegram.'],
      [6,'The matching service checks nearby openings and selects the highest-ranked qualifying job.'],
      [7,'The service prepares a spoken job summary in the worker’s language.'],
      [8,'Telegram delivers the job details and spoken alert to the worker.']
    ]
  },
  // Local src/app/mother/companion/page.tsx and src/store/useDemoStore.ts
  'MindMom AI':{
    title:'Companion check-in and follow-up',status:'Frontend simulation',
    scope:'All roles share synthetic data in one browser. The alert is scripted. No clinical service, real AI assessment or remote backend participates.',
    intro:'Explore how the demo shares state across role views. Two-way arrows indicate that a screen both reads and changes local state.',
    wide:[3,4,1,5,7],narrow:[0,2,1,3,4],
    nodes:[
      ['Companion','Next.js · React','screen','Ending a demo conversation saves a sample check-in. The page creates a mock review alert if the alert list is empty.'],
      ['Demo store','Zustand','logic','The shared store holds check-ins, alerts and follow-up tasks. The doctor and ASHA views read and update these records.'],
      ['Local state','localStorage','db','Zustand persistence saves the demo state in this browser under mindmom-demo-v1 and restores it on reload.'],
      ['Doctor view','React','screen','The doctor reviews a mock alert and assigns follow-up through the store. The same view can later read the closed alert.'],
      ['ASHA tasks','React','check','The ASHA view reads the assigned task and submits a visit note. The store marks the task complete and closes its linked alert.']
    ],
    edges:[[0,1],[1,2,true],[1,3,true],[1,4,true]],
    trace:[
      [0,'The user ends a scripted companion conversation in a fresh demo session.'],
      [1,'The store receives the sample check-in and a mock alert.'],
      [2,'The browser saves the updated demo state locally.'],
      [1,'On reload, the store restores the alert for the doctor view.'],
      [3,'The doctor reviews the alert and assigns a follow-up.'],
      [1,'The store creates a pending ASHA task linked to the alert.'],
      [4,'The ASHA user adds a visit note and marks the task complete.'],
      [1,'The store completes the task and closes the linked alert.'],
      [3,'The doctor can now see the closed alert and follow-up note.']
    ]
  }
};
function setupArchitecture(dialog){
  const panel=dialog.querySelector('#system-panel'), summary=dialog.querySelector('#summary-panel');
  const tabs=[...dialog.querySelectorAll('[role=tab]')];
  const board=panel.querySelector('#drawing'), frame=board.parentElement, svg=board.querySelector('svg');
  const run=panel.querySelector('#trace-run'), detail=panel.querySelector('#readout');
  const [minus,fit,plus]=panel.querySelectorAll('.schema-zoom button');
  const symbols={
    audio:'M3 10v4m4-8v12m5-16v20m5-15v10m4-7v4',
    server:'M3 3h18v7H3zM3 14h18v7H3zM6 6.5h2m-2 11h2',
    db:'M4 5a8 3 0 1 0 16 0a8 3 0 1 0-16 0v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0',
    logic:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
    file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',
    check:'M3 12l6 6L21 5',
    screen:'M2 4h20v13H2zM12 17v4m-5 0h10',
    pin:'M12 22S4 14 4 10a8 8 0 0 1 16 0c0 4-8 12-8 12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
  };
  const num=i=>String(i+1).padStart(2,'0');
  let model,buttons=[],edges=[],zoom=1,pinned=-1,step=-1,playing=false,timer;
  const duration=3200;
  let remaining=duration,started=0;
  function tab(index){
    tabs.forEach((t,i)=>{
      t.setAttribute('aria-selected',i===index);
      t.tabIndex=i===index?0:-1;
    });
    summary.hidden=index===1;
    panel.hidden=index===0;
    dialog.scrollTop=0;
    if(index===1) layout();
    else pause();
  }
  tabs.forEach((button,i)=>{
    button.onclick=()=>tab(i);
    button.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const next=e.key==='Home'?0:e.key==='End'?1:1-i;
      tab(next);
      tabs[next].focus({preventScroll:true});
    };
  });

  // Route wires between the measured button edges, keeping text and controls native.
  function layout(){
    if(!model||!dialog.open||panel.hidden)return;
    const narrow=frame.clientWidth<585,cols=narrow?2:3;
    const cells=narrow?model.narrow:model.wide;
    board.classList.toggle('compact',narrow);
    board.style.width=zoom*100+'%';
    board.style.setProperty('--magnify',zoom);
    buttons.forEach((b,i)=>{
      b.style.gridColumn=cells[i]%cols+1;
      b.style.gridRow=Math.floor(cells[i]/cols)+1;
    });
    const boxes=buttons.map(b=>({x:b.offsetLeft+b.offsetWidth/2,y:b.offsetTop+b.offsetHeight/2,w:b.offsetWidth,h:b.offsetHeight}));
    edges.forEach(({a,b,line,dot})=>{
      const p=boxes[a],q=boxes[b];
      const dx=Math.sign(q.x-p.x),dy=Math.sign(q.y-p.y);
      let path;
      if(dy===0)path='M'+(p.x+dx*p.w/2)+' '+p.y+' H'+(q.x-dx*q.w/2);
      else{
        const y1=p.y+dy*p.h/2,y2=q.y-dy*q.h/2;
        path='M'+p.x+' '+y1+(dx?' V'+(y1+y2)/2+' H'+q.x:'')+' V'+y2;
      }
      line.setAttribute('d',path);
      dot.style.offsetPath='path("'+path+'")';
    });
  }
  new ResizeObserver(layout).observe(frame);
  function magnify(value){
    zoom=Math.min(1.75,Math.max(1,value));
    minus.disabled=zoom===1;
    plus.disabled=zoom===1.75;
    fit.textContent=Math.round(zoom*100)+'%';
    layout();
    if(zoom===1)frame.scrollTo(0,0);
  }
  minus.onclick=()=>magnify(zoom-.25);
  plus.onclick=()=>magnify(zoom+.25);
  fit.onclick=()=>magnify(1);

  function render(id=-1,trace=false){
    const related=new Set();
    const from=trace&&step>0?model.trace[step-1][0]:-1;
    for(const {a,b,group} of edges){
      const near=a===id||b===id;
      const current=near&&(a===from||b===from);
      if(near)related.add(a===id?b:a);
      group.classList.toggle('lit',trace?current:near);
      group.classList.toggle('reverse',trace?current&&from===b:id===b&&group.classList.contains('both'));
      group.classList.toggle('faint',id>=0&&!(trace?current:near));
    }
    buttons.forEach((b,i)=>{
      b.classList.toggle('hot',i===id);
      b.classList.toggle('neighbor',trace?i===from:related.has(i));
      b.setAttribute('aria-pressed',i===pinned);
    });
    const [name,tech,,note]=model.nodes[id]||[];
    const status=trace?'Step '+num(step)+' / '+model.trace.length+(playing?'':step===model.trace.length-1?' · Complete':' · Paused'):id<0?'Drawing guide':'Component '+num(id);
    detail.innerHTML='<small>'+status+'</small><h4>'+(name||'Explore the system')+'</h4>'+
      (tech?'<strong>'+tech+'</strong>':'')+'<p>'+(trace?model.trace[step][1]:note||model.intro)+'</p>';
    if(trace){
      const button=buttons[id];
      const end=button.offsetLeft+button.offsetWidth,bottom=button.offsetTop+button.offsetHeight;
      if(button.offsetLeft<frame.scrollLeft||end>frame.scrollLeft+frame.clientWidth)
        frame.scrollLeft=button.offsetLeft-(frame.clientWidth-button.offsetWidth)/2;
      if(button.offsetTop<frame.scrollTop||bottom>frame.scrollTop+frame.clientHeight)
        frame.scrollTop=button.offsetTop-(frame.clientHeight-button.offsetHeight)/2;
    }
  }
  function controls(){
    panel.classList.toggle('paused-trace',step>=0&&!playing&&step<model.trace.length-1);
    run.textContent=playing?'Ⅱ Pause':step<0?'▶ Trace Data Flow':step===model.trace.length-1?'▶ Play again':'▶ Resume';
  }
  function pause(){
    if(!playing)return;
    clearTimeout(timer);
    remaining=Math.max(0,remaining-(performance.now()-started));
    playing=false;
    controls();
    render(model.trace[step][0],true);
  }
  function play(index,delay=duration){
    clearTimeout(timer);
    step=index;
    pinned=-1;
    playing=step<model.trace.length-1;
    controls();
    render(model.trace[step][0],true);
    remaining=delay;
    started=performance.now();
    if(playing)timer=setTimeout(()=>play(step+1),delay);
  }
  function select(id){
    clearTimeout(timer);
    step=-1;
    playing=false;
    pinned=id;
    controls();
    render(id);
  }
  run.onclick=()=>{
    if(playing)pause();
    else if(step<0||step===model.trace.length-1)play(0);
    else play(step,remaining);
  };
  panel.querySelector('#trace-replay').onclick=()=>play(0);
  panel.querySelector('#trace-reset').onclick=()=>{select(-1);magnify(1)};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  dialog.addEventListener('close',pause);
  function prepare(project,index){
    model=projectSystems[project];
    tab(0);
    panel.querySelector('#drawing-id').textContent='Fig. '+num(index)+' / '+model.status;
    panel.querySelector('#scenario').textContent=model.title;
    panel.querySelector('#scope').textContent=model.scope;
    board.replaceChildren(svg);
    buttons=model.nodes.map(([label,tech,symbol],i)=>{
      const b=document.createElement('button');
      b.className='component';
      b.innerHTML='<span><small>'+num(i)+'</small><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+symbols[symbol]+'"/></svg></span><b>'+label+'</b><em>'+tech+'</em>';
      // A paused walkthrough can be inspected without losing its place.
      const preview=()=>{if(!playing)render(i)};
      const restore=()=>{
        if(playing)return;
        if(step>=0)render(model.trace[step][0],true);
        else render(pinned);
      };
      b.onpointerenter=e=>{if(e.pointerType==='mouse')preview()};
      b.onpointerleave=restore;
      b.onfocus=preview;
      b.onblur=restore;
      b.onclick=()=>select(i===pinned?-1:i);
      board.append(b);
      return b;
    });
    svg.innerHTML='<defs><marker id="flow-tip" viewBox="0 0 8 8" markerWidth="7" markerHeight="7" refX="8" refY="4" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" fill="context-stroke"/></marker></defs>'+
      model.edges.map(([,,both])=>'<g class="wire-group '+(both?'both':'')+'"><path marker-end="url(#flow-tip)" '+(both?'marker-start="url(#flow-tip)"':'')+'/><circle r="2.6"/></g>').join('');
    edges=model.edges.map(([a,b],i)=>{
      const group=svg.querySelectorAll('g')[i];
      return {a,b,group,line:group.firstElementChild,dot:group.lastElementChild};
    });
    magnify(1);
    select(-1);
  }
  return {prepare};
}
