// =====================================================================
// RENDER RESULTS
// =====================================================================
function riskBadge(s) {
  if(s==='SAFE'||s==='LOW') return `<span class="badge badge-safe">LOW RISK</span>`;
  if(s==='MODERATE_RISK'||s==='MODERATE') return `<span class="badge badge-moderate">MODERATE RISK</span>`;
  if(s==='HIGH_RISK'||s==='HIGH') return `<span class="badge badge-high">HIGH RISK</span>`;
  return `<span class="badge badge-blocked">BLOCKED</span>`;
}
function statusLabel(s) {
  const map = {SAFE:'Safe',MODERATE_RISK:'Moderate Risk',HIGH_RISK:'High Risk',BLOCKED:'Blocked'};
  return map[s]||s;
}
function fmtDist(m) { return m>=1000?`${(m/1000).toFixed(1)} km`:`${m} m`; }

function renderResults(r) {
  document.getElementById('results-section').style.display='block';
  selectedRoute='main';
  document.getElementById('rc-main').className='route-card active';
  document.getElementById('rc-alt').className='route-card';
  document.getElementById('rc-alt').style.opacity='';
  document.getElementById('rc-alt').style.pointerEvents='';
  document.getElementById('no-results').style.display='none';

  const { edges, risk, mainRoute, altRoute, floodLevel, startNode, shelter } = r;

  // Alert
  const alertClass = risk.overall==='LOW'?'alert-ok':risk.overall==='MODERATE'?'alert-warn':'alert-err';
  document.getElementById('result-alert').className=`alert ${alertClass}`;
  document.getElementById('result-alert').textContent = mainRoute
    ? `✅ Evacuation route found: ${NODES[startNode].name} → ${shelter.name}. Flood risk: ${risk.overall}. ${risk.blocked} blocked roads excluded from routing.`
    : `❌ No safe route found. All paths to the shelter are blocked. Please try another shelter.`;

  document.getElementById('result-alert').textContent += currentNotes;

  // Top cards
  const worstStatus = mainRoute ? mainRoute.worstStatus : 'BLOCKED';
  document.getElementById('result-cards').innerHTML = `
    <div class="stat-card">
      <div class="stat-val" style="font-size:18px;margin-bottom:6px">${riskBadge(worstStatus)}</div>
      <div class="stat-label">Route Safety</div>
    </div>
    <div class="stat-card">
      <div class="stat-val" style="color:var(--accent)">${mainRoute?fmtDist(mainRoute.totalDist):'—'}</div>
      <div class="stat-label">Total Distance</div>
    </div>
    <div class="stat-card">
      <div class="stat-val" style="color:var(--safe)">${mainRoute?`${mainRoute.totalTime} min`:'—'}</div>
      <div class="stat-label">Estimated Time</div>
    </div>
    <div class="stat-card">
      <div class="stat-val" style="color:var(--blocked)">${risk.blocked}</div>
      <div class="stat-label">Blocked Roads</div>
    </div>
  `;

  // Route compare cards
  if(mainRoute) {
    document.getElementById('rc-main-stats').innerHTML = `
      <div style="font-size:20px;font-weight:800;margin-bottom:4px">${fmtDist(mainRoute.totalDist)}</div>
      <div style="color:var(--text2);margin-bottom:8px">${mainRoute.totalTime} min estimated</div>
      <div>${riskBadge(mainRoute.worstStatus)}</div>
      <div style="margin-top:8px;font-size:12px;color:var(--text3)">Path: ${mainRoute.path.join(' → ')}</div>
    `;
  }
  if(altRoute) {
    document.getElementById('rc-alt-stats').innerHTML = `
      <div style="font-size:20px;font-weight:800;margin-bottom:4px">${fmtDist(altRoute.totalDist)}</div>
      <div style="color:var(--text2);margin-bottom:8px">${altRoute.totalTime} min estimated</div>
      <div>${riskBadge(altRoute.worstStatus)}</div>
      <div style="margin-top:8px;font-size:12px;color:var(--text3)">Path: ${altRoute.path.join(' → ')}</div>
    `;
  } else {
    document.getElementById('rc-alt-stats').innerHTML = `<div style="color:var(--text3);font-size:13px">No viable alternative route found within acceptable safety threshold.</div>`;
    document.getElementById('rc-alt').style.opacity='0.5';
    document.getElementById('rc-alt').style.pointerEvents='none';
  }

  // Stats section
  const totalRoads = edges.length;
  const safeScoreClamped = mainRoute ? routeSafetyScore(mainRoute) : 0;

  document.getElementById('stats-cards').innerHTML = `
    <div class="stat-card"><div class="stat-val" style="color:var(--text)">${totalRoads}</div><div class="stat-label">Roads Evaluated</div></div>
    <div class="stat-card"><div class="stat-val" style="color:var(--blocked)">${risk.blocked}</div><div class="stat-label">Blocked</div></div>
    <div class="stat-card"><div class="stat-val" style="color:var(--high)">${risk.high}</div><div class="stat-label">High Risk</div></div>
    <div class="stat-card"><div class="stat-val" style="color:var(--moderate)">${risk.mod}</div><div class="stat-label">Moderate Risk</div></div>
    <div class="stat-card"><div class="stat-val" style="color:var(--safe)">${risk.safe}</div><div class="stat-label">Safe</div></div>
    <div class="stat-card"><div class="stat-val" style="color:var(--accent)">${mainRoute?mainRoute.path.length-1:'—'}</div><div class="stat-label">Route Segments</div></div>
    <div class="stat-card"><div class="stat-val" style="color:var(--yellow)">${altRoute?'Yes':'No'}</div><div class="stat-label">Alt. Route</div></div>
    <div class="stat-card"><div class="stat-val" style="color:var(--accent2)">${mainRoute?`${safeScoreClamped}%`:'—'}</div><div class="stat-label">Safety Score</div></div>
  `;

  // Road breakdown bars
  const barsData = [
    { label:'Safe Roads',    count:risk.safe,    total:totalRoads, color:'var(--safe)' },
    { label:'Moderate Risk', count:risk.mod,     total:totalRoads, color:'var(--moderate)' },
    { label:'High Risk',     count:risk.high,    total:totalRoads, color:'var(--high)' },
    { label:'Blocked',       count:risk.blocked, total:totalRoads, color:'var(--blocked)' },
  ];
  document.getElementById('road-breakdown').innerHTML = barsData.map(b=>`
    <div style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text2);margin-bottom:4px">
        <span>${b.label}</span><span style="color:${b.color};font-weight:700">${b.count}</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${(b.count/b.total*100).toFixed(0)}%;background:${b.color}"></div></div>
    </div>`).join('');

  // Why this route
  const blocked = edges.filter(e=>e.blocked);
  const avoided = mainRoute ? edges.filter(e=>e.status!=='SAFE'&&!mainRoute.edges.find(me=>me.id===e.id)) : [];
  const extraDist = altRoute ? mainRoute.totalDist - altRoute.totalDist : 0;
  const shortest = edges.filter(e=>!e.blocked).sort((a,b)=>a.dist-b.dist);

  document.getElementById('why-explanation').innerHTML = mainRoute ? `
    <div class="alert alert-info" style="margin-bottom:12px">
      <strong>Route Decision:</strong> The A* routing engine evaluated all ${totalRoads} road segments with flood-adjusted safety penalties. 
      ${blocked.length>0?`${blocked.length} road(s) (${blocked.map(e=>e.name).join(', ')}) were completely excluded from the graph as BLOCKED.`:''} 
      ${risk.high>0?`${risk.high} HIGH RISK road(s) received a penalty of 2000 cost units each.`:''}
      The selected route (${mainRoute.path.join(' → ')}) minimizes combined distance and safety cost.
    </div>
    ${blocked.length?`<div style="margin-bottom:12px"><strong style="color:var(--text)">Roads excluded (blocked):</strong><div style="margin-top:6px">${blocked.map(e=>`<span class="badge badge-blocked" style="margin:2px">${e.name}</span>`).join(' ')}</div></div>`:''}
    ${risk.high?`<div style="margin-bottom:12px"><strong style="color:var(--text)">High-risk roads penalized:</strong><div style="margin-top:6px">${edges.filter(e=>e.status==='HIGH_RISK').map(e=>`<span class="badge badge-high" style="margin:2px">${e.name}</span>`).join(' ')}</div></div>`:''}
    <div style="margin-bottom:12px"><strong style="color:var(--text)">Selected route advantages:</strong>
      <ul style="list-style:disc;padding-left:18px;margin-top:6px;color:var(--text2);font-size:13px">
        <li>Avoids all ${blocked.length} blocked road segments</li>
        <li>Route safety level: ${statusLabel(mainRoute.worstStatus)}</li>
        ${altRoute?`<li>Recommended route is ${fmtDist(Math.abs(altRoute.totalDist-mainRoute.totalDist))} ${mainRoute.totalDist<=altRoute.totalDist?'shorter':'longer'} than the alternative</li>`:''}
        <li>Estimated arrival: ${mainRoute.totalTime} minutes under current conditions</li>
      </ul>
    </div>
  ` : `<div class="alert alert-err">No safe route could be found. All paths to the shelter are blocked by flooding. Consider selecting a different shelter.</div>`;

  renderSteps(r,'main');

  // All roads list
  document.getElementById('all-roads-list').innerHTML = edges.map(e=>{
    const onMain = mainRoute&&mainRoute.edges.find(me=>me.id===e.id);
    const onAlt  = altRoute&&altRoute.edges.find(ae=>ae.id===e.id);
    return `<div class="road-item">
      <div>
        <div class="road-name">${e.name} <span style="font-size:11px;color:var(--text3)">(${e.from}→${e.to})</span></div>
        <div class="road-info">${fmtDist(e.dist)} · ${e.time} min · Penalty: ${e.penalty===9999?'∞':e.penalty}</div>
      </div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end">
        ${riskBadge(e.status)}
        ${onMain?`<span class="badge badge-blue">★ Main Route</span>`:''}
        ${onAlt?`<span class="badge" style="background:rgba(155,89,182,.15);color:#c39bd3;border:1px solid rgba(155,89,182,.3)">Alt Route</span>`:''}
      </div>
    </div>`;
  }).join('');

  // Map
  setTimeout(()=>initResultsMap(r), 100);
}
