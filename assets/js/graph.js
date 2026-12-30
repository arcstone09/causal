// Brewm's D3 article/taxonomy network. Links denote shared tags, never causation.
(() => {
  const box = document.getElementById('network-graph');
  if (!box) return;
  const section = box.closest('.network');
  const d3 = window.d3;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!d3) { section.hidden = true; return; }
  const ko = document.documentElement.lang.startsWith('ko');
  const fail = error => { console.warn('Graph unavailable', error); section.hidden = true; };
  d3.json(box.dataset.src).then(draw).catch(fail);

  function draw({ nodes, links }) {
    if (!nodes.length) { section.hidden = true; return; }
    // Identical IDs give the two language views the same deterministic layout.
    const order = (a,b) => a < b ? -1 : a > b ? 1 : 0;
    nodes.sort((a,b) => order(a.id,b.id));
    links.sort((a,b) => order(a.source,b.source) || order(a.target,b.target));
    const nearby = new Map(nodes.map(n=>[n.id, new Set([n.id])]));
    for (const e of links) {
      nearby.get(e.source).add(e.target);
      nearby.get(e.target).add(e.source);
    }
    const isTopic = d => d.kind === 'topic';
    const degree = d => nearby.get(d.id).size - 1;
    const svg = d3.select(box).append('svg').attr('width','100%').attr('height','100%')
      .attr('aria-label',ko?'글이나 주제를 선택해 읽기':'Choose a topic or article to read');
    const plane = svg.append('g');
    const edges = plane.append('g').selectAll('line').data(links).join('line').attr('class','edge');
    const dots = plane.append('g').selectAll('a').data(nodes).join('a')
      .attr('class', d => 'vertex ' + d.kind).attr('href', d=>d.url)
      .attr('aria-label',d=>d.title).attr('tabindex',0);
    dots.append('title').text(d=>d.title);
    dots.append('circle').attr('r',13).attr('class','hit');
    dots.append('circle').attr('r',d=>isTopic(d)?6:5.6).attr('class','pin');
    const labels = dots.append('text').attr('dy','0.35em')
      .text(d=> d.name.length>28 ? d.name.slice(0,27)+'…' : d.name);
    let w,h,small,k=1,sim,grabbing=false,focus=null,queued,started=false;
    const zoom = d3.zoom().scaleExtent([.58,5]).clickDistance(4)
      .filter(e => e.type === 'wheel' ? (e.ctrlKey || e.metaKey || e.shiftKey) : !e.button)
      .on('zoom',e=>{
        plane.attr('transform',e.transform);
        if (k!==e.transform.k) { k=e.transform.k; placeText(); }
      });
    svg.call(zoom).on('dblclick.zoom',null);
    section.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{
      const action=b.dataset.zoom;
      svg.interrupt();
      if (action==='reset') {
        // Replay the entrance even after the simulation has cooled.
        emphasize(null);
        layout(true);
      } else {
        const s=reduce.matches?svg:svg.transition().duration(250);
        s.call(zoom.scaleBy,action==='in'?1.3:1/1.3);
      }
    });
    function emphasize(d) {
      focus=d;
      dots.classed('dim',p=>!!d&&!nearby.get(d.id).has(p.id)).classed('active',p=>p===d);
      edges.classed('dim',e=>!!d && e.source!==d && e.target!==d)
        .classed('active',e=>e.source===d || e.target===d);
      if (d) dots.filter(n=>n===d).raise();
      placeText();
    }
    dots.on('mouseenter focus',(_,d)=>{ if(!grabbing) emphasize(d); })
        .on('mouseleave blur',()=>{ if(!grabbing) emphasize(null); })
        .on('keydown',(e,d)=>{ if(e.key==='Enter'){ e.preventDefault(); location.assign(d.url); } });
    // Avoid forcing a click on a dragged link, especially on touch screens.
    let didDrag=false;
    dots.on('click',e=>{ if(didDrag && e.detail!==0) e.preventDefault(); })
      .on('dragstart',e=>e.preventDefault())
      .call(d3.drag().clickDistance(4).container(()=>plane.node())
      .on('start',(e,d)=>{
        didDrag=false;grabbing=true;emphasize(d);
        d.fx=d.x;d.fy=d.y;d.startX=e.x;d.startY=e.y;
        if(!e.active&&!reduce.matches)sim.alphaTarget(.18).restart();
      })
      .on('drag',(e,d)=>{
        if(Math.hypot(e.x-d.startX,e.y-d.startY)>4) didDrag=true;
        d.fx=e.x; d.fy=e.y;
        if(reduce.matches){d.x=e.x;d.y=e.y;ticked();}
      })
      .on('end',(e,d)=>{
        if(!e.active)sim.alphaTarget(0);
        d.fx=d.fy=null;grabbing=false;emphasize(null);
      }));

    function layout(replay=false){
      const width = Math.floor(box.clientWidth), height = Math.floor(box.clientHeight);
      if ((!width||!height)||(!replay && width===w && height===h)) return;
      if(replay)started=false;
      w=width;h=height;small=w<560;
      sim?.stop();
      svg.attr('viewBox','0 0 '+w+' '+h).call(zoom.transform,d3.zoomIdentity);
      const n=nodes.length, space=Math.min(120,Math.max(30,Math.sqrt(w*(h-40)/n)*.9));
      // Settle a reference copy first. Fit even isolated vertices within the frame.
      const ref=nodes.map(d=>({id:d.id}));
      const pair=links.map(e=>({source:e.source.id||e.source,target:e.target.id||e.target}));
      const linkForce=()=>d3.forceLink().id(d=>d.id).distance(space*.91).strength(.53);
      const solver=d3.forceSimulation(ref).stop()
        .force('edges',linkForce().links(pair))
        .force('charge',d3.forceManyBody().strength(-space*5))
        .force('collide',d3.forceCollide(space*.33))
        .force('x',d3.forceX(0).strength(small?.08:.022))
        .force('y',d3.forceY(0).strength(small?.065:.155));
      solver.tick(n>220?85:180);
      const ex=d3.extent(ref,d=>d.x),ey=d3.extent(ref,d=>d.y);
      const margin=small?22:Math.min(110,w*.12);
      const X=d3.scaleLinear().domain(ex).range([margin,w-margin]);
      const Y=d3.scaleLinear().domain(ey).range([30,h-56]);
      nodes.forEach((d,i)=>{
        d.tx=X(ref[i].x);d.ty=Y(ref[i].y);
        const a=i*2.399963,rad=.15+.23*(i%6)/5;
        d.x=started||reduce.matches?d.tx:w*(.5+rad*Math.cos(a));
        d.y=started||reduce.matches?d.ty:(h-34)*(.5+rad*Math.sin(a));
        d.vx=d.vy=0;
      });
      const anchors=linkForce().links(links).strength(.34)
        .distance(e=>Math.hypot(e.source.tx-e.target.tx,e.source.ty-e.target.ty));
      sim=d3.forceSimulation(nodes).stop().velocityDecay(.43)
        .force('tie',anchors)
        .force('x',d3.forceX(d=>d.tx).strength(.17))
        .force('y',d3.forceY(d=>d.ty).strength(.17))
        .force('collide',d3.forceCollide(13))
        .alphaDecay(.036).on('tick',ticked).on('end',placeText);
      labels.each(function(d){this.style.display='';d.label=this;d.lw=this.getComputedTextLength()||50});
      ticked();
      if(!started&&!reduce.matches)sim.alpha(.81).restart();
      started=true;
    }
    const priority=[...nodes].sort((a,b)=>degree(b)-degree(a)||Number(isTopic(b))-Number(isTopic(a)));
    function placeText(){
      if(!started && !nodes[0].label) return;
      const used=nodes.map(d=>[d.x-8,d.y-8,d.x+8,d.y+8]);
      const hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
      for(const d of focus?[focus,...priority.filter(v=>v!==focus)]:priority){
        const label=d.label;
        if(!label) continue;
        const width=d.lw, margin=10, x=d.x, y=d.y;
        const choices=[[margin,0],[-width-margin,0],[-width/2,-18],[-width/2,18],[7,-14],[-width-7,14],[-width-7,-14],[7,14]];
        if(x>w*.75) [choices[0],choices[1]]=[choices[1],choices[0]];
        let best=null;
        for(const [dx,dy] of choices){
          const r=[x+dx-2,y+dy-9,x+dx+width+2,y+dy+9];
          if(r[0]<1||r[2]>w-1||r[1]<1||r[3]>h-31)continue;
          if(!used.some(box=>hit(box,r))){best={dx,dy,r};break;}
        }
        label.style.display=best||focus===d||(k>1.55&&degree(d)>1)?'':'none';
        label.setAttribute('x',best?best.dx:Math.min(10,w-width-x-3));
        label.setAttribute('y',best?best.dy:-16);
        if(best)used.push(best.r);
      }
    }
    function ticked(){
      for(const d of nodes){
        d.x=Math.max(14,Math.min(w-14,d.x));d.y=Math.max(15,Math.min(h-44,d.y));
      }
      edges.attr('x1',e=>e.source.x).attr('y1',e=>e.source.y).attr('x2',e=>e.target.x).attr('y2',e=>e.target.y);
      dots.attr('transform',d=>'translate('+d.x+','+d.y+')');
      if(!queued) queued=requestAnimationFrame(()=>{queued=0;placeText()});
    }
    layout();
    // Font loading can change the width of a label after SVG creation.
    const remeasure=()=>{
      labels.each(function(d){this.style.display='';d.lw=this.getComputedTextLength()||d.lw||50;});
      placeText();
    };
    document.fonts.ready.then(remeasure);
    document.fonts.addEventListener('loadingdone', remeasure);
    new ResizeObserver(()=>layout()).observe(box);
    reduce.addEventListener('change',()=>{if(reduce.matches) {sim.stop().tick(120);ticked();}});
  }
})();
