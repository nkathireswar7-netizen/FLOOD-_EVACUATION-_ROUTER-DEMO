// =====================================================================
// SIMULATION
// =====================================================================
function resetSimulation() {
  simState='idle';
  document.getElementById('sim-alert').innerHTML='';
  document.getElementById('sim-before-stats').innerHTML='<div style="color:var(--text3);font-size:13px">Run simulation to see stats.</div>';
  document.getElementById('sim-after-stats').innerHTML='<div style="color:var(--text3);font-size:13px">Waiting for flood event…</div>';
  ['sim-s1','sim-s2','sim-s3'].forEach(id=>document.getElementById(id).classList.remove('sim-active'));
  document.getElementById('sim-s3-text').textContent='Safest alternative is calculated after the flood event.';
  if(simMap) { simMap.remove(); simMap=null; }
}

function runSimulation() {
  if(simState==='running') return;
  resetSimulation();
  simState='running';
  showLoading('Running simulation…');
  setTimeout(()=>{
    hideLoading();
    // Phase 1: Normal state
    document.getElementById('sim-s1').classList.add('sim-active');
    const edgesNormal = buildGraph('none',[]);
    const routeBefore = astar(edgesNormal,'A','C');
    document.getElementById('sim-before-stats').innerHTML = routeBefore?`
      <div class="road-item"><div class="road-name">Route Path</div><div class="badge badge-safe">${routeBefore.path.join(' → ')}</div></div>
      <div class="road-item"><div class="road-name">Distance</div><div>${fmtDist(routeBefore.totalDist)}</div></div>
      <div class="road-item"><div class="road-name">Time</div><div>${routeBefore.totalTime} min</div></div>
      <div class="road-item"><div class="road-name">Status</div><div>${riskBadge(routeBefore.worstStatus)}</div></div>
    `:'<div class="alert alert-err">No route.</div>';

    setTimeout(()=>{
      document.getElementById('sim-s2').classList.add('sim-active');
      document.getElementById('sim-alert').innerHTML='<div class="alert alert-err">🌊 FLOOD EVENT DETECTED — Road BC (Flood Plain Ave) is now BLOCKED. Rerouting…</div>';

      setTimeout(()=>{
        // Phase 2: BC blocked
        const edgesFlooded = buildGraph('low',['BC']);
        const routeAfter = astar(edgesFlooded,'A','C');
        document.getElementById('sim-s3').classList.add('sim-active');
        document.getElementById('sim-s3-text').textContent = routeAfter ? routeAfter.path.join(' → ')+' → Shelter. Longer but avoids the blocked road.' : 'No safe route remains.';
        document.getElementById('sim-alert').innerHTML='<div class="alert alert-ok">✅ ROUTE UPDATED — Road BC is blocked. New route found: '+( routeAfter?routeAfter.path.join(' → '):'No safe route')+'</div>';

        document.getElementById('sim-after-stats').innerHTML = routeAfter?`
          <div class="road-item"><div class="road-name">New Route Path</div><div class="badge badge-moderate">${routeAfter.path.join(' → ')}</div></div>
          <div class="road-item"><div class="road-name">Distance</div><div>${fmtDist(routeAfter.totalDist)}</div></div>
          <div class="road-item"><div class="road-name">Time</div><div>${routeAfter.totalTime} min</div></div>
          <div class="road-item"><div class="road-name">Status</div><div>${riskBadge(routeAfter.worstStatus)}</div></div>
          <div class="road-item"><div class="road-name">Extra vs Before</div><div style="color:var(--moderate)">+${fmtDist(routeAfter.totalDist-(routeBefore?routeBefore.totalDist:0))}</div></div>
        `:'<div class="alert alert-err">No safe route available.</div>';

        initSimMap(edgesNormal, edgesFlooded, routeBefore, routeAfter);
        simState='done';
      }, 1200);
    }, 800);
  }, 700);
}

function initSimMap(edgesNormal, edgesFlooded, routeBefore, routeAfter) {
  if(simMap) { simMap.remove(); simMap=null; }
  simMap = L.map('map-sim').setView([11.015,77.018],14);
  
  // All edges with flooded status
  edgesFlooded.forEach(e=>{
    const n1=NODES[e.from],n2=NODES[e.to]; if(!n1||!n2) return;
    const color=e.blocked?'#e53e3e':e.status==='HIGH_RISK'?'#ff6b35':e.status==='MODERATE_RISK'?'#f5a623':'#00d97e';
    L.polyline([[n1.lat,n1.lng],[n2.lat,n2.lng]],{color,weight:2.5,opacity:0.5,dashArray:e.blocked?'8,4':null}).addTo(simMap)
      .bindTooltip(`${e.name}: ${statusLabel(e.status)}`,{className:'road-tooltip'});
  });

  // Old route (faded)
  if(routeBefore) {
    const c=routeBefore.path.map(id=>[NODES[id].lat,NODES[id].lng]);
    L.polyline(c,{color:'#666',weight:4,opacity:0.35,dashArray:'5,5'}).addTo(simMap);
  }
  // New route
  if(routeAfter) {
    const c=routeAfter.path.map(id=>[NODES[id].lat,NODES[id].lng]);
    L.polyline(c,{color:'#1e90ff',weight:7,opacity:0.9}).addTo(simMap);
  }

  // Nodes
  Object.values(NODES).forEach(n=>{
    const isA=n.id==='A',isC=n.id==='C';
    L.circleMarker([n.lat,n.lng],{radius:isA||isC?7:4,fillColor:isA?'#00ff88':isC?'#ff6b35':'#94b0d8',color:'#fff',weight:2,fillOpacity:1}).addTo(simMap)
      .bindTooltip(n.name,{className:'road-tooltip'});
  });
}
