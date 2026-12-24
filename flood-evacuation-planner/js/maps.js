// =====================================================================
// LEAFLET MAP
// =====================================================================
function initResultsMap(r) {
  const { edges, mainRoute, altRoute, startNode, shelter } = r;

  if(leafletMap) { leafletMap.remove(); leafletMap=null; }
  mainLine=altLine=null;
  leafletMap = L.map('map').setView([11.015,77.018],14);
  
  // Draw all road edges
  edges.forEach(e=>{
    const n1=NODES[e.from], n2=NODES[e.to];
    if(!n1||!n2) return;
    const color = e.blocked?'#e53e3e':e.status==='HIGH_RISK'?'#ff6b35':e.status==='MODERATE_RISK'?'#f5a623':'#00d97e';
    const line = L.polyline([[n1.lat,n1.lng],[n2.lat,n2.lng]],{
      color, weight:3, opacity:0.6, dashArray: e.blocked?'8,4':null
    }).addTo(leafletMap);
    line.bindTooltip(`<div style="background:#0f1f3d;border:1px solid #2a4070;color:#e8f0fe;padding:8px;border-radius:6px;font-size:12px">
      <strong>${e.name}</strong><br>
      ${fmtDist(e.dist)} · ${e.time} min<br>
      Status: <strong style="color:${color}">${statusLabel(e.status)}</strong><br>
      Penalty: ${e.penalty===9999?'∞':e.penalty}
    </div>`,{permanent:false,sticky:true,className:'road-tooltip'});
  });

  // Draw alt route
  if(altRoute) {
    const altCoords = altRoute.path.map(id=>[NODES[id].lat,NODES[id].lng]);
    altLine=L.polyline(altCoords,{color:'#9b59b6',weight:5,opacity:0.7,dashArray:'6,4'}).addTo(leafletMap);
  }

  // Draw main route
  if(mainRoute) {
    const mainCoords = mainRoute.path.map(id=>[NODES[id].lat,NODES[id].lng]);
    mainLine=L.polyline(mainCoords,{color:'#1e90ff',weight:7,opacity:0.85}).addTo(leafletMap);
  }

  // Draw all nodes
  Object.values(NODES).forEach(n=>{
    const isStart = n.id===startNode;
    const isShelterNode = n.id===shelter.node;
    const color = isStart?'#00ff88':isShelterNode?'#ff6b35':'#94b0d8';
    const size  = isStart||isShelterNode?14:8;
    L.circleMarker([n.lat,n.lng],{
      radius:size/2, fillColor:color, color:'#fff', weight:2, fillOpacity:1
    }).addTo(leafletMap).bindTooltip(`<strong>${n.name}</strong><br>${n.label}`,{className:'road-tooltip'});
  });

  // Shelters markers
  SHELTERS.forEach(s=>{
    const isSel = s.id===shelter.id;
    L.marker([s.lat,s.lng],{
      icon:L.divIcon({
        html:`<div style="background:${isSel?'#ff6b35':'#1e90ff'};width:${isSel?'28':'20'}px;height:${isSel?'28':'20'}px;border-radius:50%;border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-size:${isSel?'14':'10'}px">🏥</div>`,
        iconSize:[isSel?28:20,isSel?28:20], iconAnchor:[14,14], className:''
      })
    }).addTo(leafletMap).bindPopup(`<strong>${s.name}</strong><br>Status: ${s.status}<br>Capacity: ${s.capacity}<br>Available: ${s.available}`);
  });

  if(mainRoute) {
    const allLats = mainRoute.path.map(id=>NODES[id].lat);
    const allLngs = mainRoute.path.map(id=>NODES[id].lng);
    leafletMap.fitBounds([[Math.min(...allLats)-0.002,Math.min(...allLngs)-0.002],[Math.max(...allLats)+0.002,Math.max(...allLngs)+0.002]]);
  }
}

function renderSteps(r, type) {
  const route = type==='alt' && r.altRoute ? r.altRoute : r.mainRoute;
  const { startNode, shelter } = r;
  const el = document.getElementById('step-instructions');
  if(!route) { el.innerHTML='<div class="alert alert-err">No route available.</div>'; return; }
  const steps = [`<div class="step-item"><div class="step-num">1</div><div class="step-text"><strong>Start</strong> at ${NODES[startNode].name} (${NODES[startNode].label})</div></div>`];
  route.edges.forEach((e,i)=>{
    const warn = e.status!=='SAFE';
    steps.push(`<div class="step-item"><div class="step-num ${warn?'warn':''}">${i+2}</div><div class="step-text">
      <strong>Follow ${e.name}</strong> toward ${NODES[route.path[i+1]].name} ${riskBadge(e.status)}
      <div class="road-info">${fmtDist(e.dist)} · ~${e.time} min${warn?` · ⚠️ ${statusLabel(e.status)}: drive slowly and turn back if water is deeper than expected`:''}</div></div></div>`);
  });
  steps.push(`<div class="step-item"><div class="step-num" style="background:var(--safe)">✓</div><div class="step-text"><strong>Arrive at ${shelter.name}</strong>
    <div class="road-info">Status: ${shelter.status} · Capacity ${shelter.capacity} · Available ${shelter.available}</div></div></div>`);
  el.innerHTML = (type==='alt'?'<div class="alert alert-info">Showing the alternative route.</div>':'') + steps.join('');
}

function selectRoute(type) {
  selectedRoute=type;
  document.getElementById('rc-main').className='route-card'+(type==='main'?' active':'');
  document.getElementById('rc-alt').className='route-card'+(type==='alt'?' alt-active':'');
  if(mainLine) mainLine.setStyle({weight:type==='main'?7:3,opacity:type==='main'?.9:.4});
  if(altLine) altLine.setStyle({weight:type==='alt'?7:4,opacity:type==='alt'?.95:.55});
  const top = type==='alt'?altLine:mainLine; if(top) top.bringToFront();
  if(currentResult) renderSteps(currentResult,type);
}
