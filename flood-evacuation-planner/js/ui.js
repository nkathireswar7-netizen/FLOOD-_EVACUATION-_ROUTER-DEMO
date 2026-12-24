// =====================================================================
// UI HELPERS
// =====================================================================
function showPage(name) {
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t=>t.classList.remove('active'));
  const pg = document.getElementById(`page-${name}`);
  if(pg) pg.classList.add('active');
  const tabs = document.querySelectorAll('.nav-tab');
  const map = {dashboard:0,assessment:1,results:2,simulation:3,about:4};
  if(map[name]!==undefined) tabs[map[name]].classList.add('active');

  if(name==='results'&&!currentResult) {
    document.getElementById('results-section').style.display='none';
    document.getElementById('no-results').style.display='block';
  }
  if(name==='results'&&currentResult) {
    setTimeout(()=>{if(leafletMap)leafletMap.invalidateSize();},200);
  }
  if(name==='simulation') {
    setTimeout(()=>{if(simMap)simMap.invalidateSize();},200);
  }
  window.scrollTo(0,0);
}

function showLoading(msg='Loading…') {
  document.getElementById('loadingText').textContent=msg;
  document.getElementById('loadingOverlay').style.display='flex';
}
function hideLoading() {
  document.getElementById('loadingOverlay').style.display='none';
}

function updateLocMode() {
  const mode = document.getElementById('loc-mode').value;
  document.getElementById('loc-preset').style.display=mode==='preset'?'block':'none';
  document.getElementById('loc-latlon').style.display=mode==='latlon'?'block':'none';
  document.getElementById('loc-geo').style.display=mode==='geo'?'block':'none';
}

function getGeo() {
  const out = document.getElementById('geo-result');
  if(!navigator.geolocation) { out.textContent='Geolocation is not supported in this browser. Choose a demo start point or enter coordinates.'; return; }
  out.textContent='Locating…';
  navigator.geolocation.getCurrentPosition(pos=>{
    geoCoords={lat:pos.coords.latitude,lng:pos.coords.longitude};
    const nb=nearestNode(geoCoords.lat,geoCoords.lng);
    out.textContent=`Found ${geoCoords.lat.toFixed(4)}, ${geoCoords.lng.toFixed(4)}. Nearest demo node: ${NODES[nb.id].name} (${fmtDist(Math.round(nb.d))} away).`;
  }, ()=>{
    geoCoords=null;
    out.textContent='Location unavailable or permission denied. Choose a demo start point or enter coordinates.';
  }, {timeout:10000});
}

// =====================================================================
// INIT UI — Populate Shelters & Roads
// =====================================================================
function initUI() {
  document.getElementById('db-shelters').textContent=SHELTERS.length;
  document.getElementById('db-roads').textContent=BASE_EDGES.length;
  document.getElementById('db-nodes').textContent=Object.keys(NODES).length;
  // Shelter dropdown
  const sel = document.getElementById('dest-shelter');
  SHELTERS.forEach(s=>{
    const o=document.createElement('option');
    o.value=s.id; o.textContent=s.name;
    sel.appendChild(o);
  });
  sel.addEventListener('change',()=>{
    const s=SHELTERS.find(sh=>sh.id===sel.value);
    const box=document.getElementById('shelter-info-box');
    if(s){
      box.style.display='block';
      document.getElementById('si-name').textContent=s.name;
      document.getElementById('si-loc').textContent=`Node: ${s.node} · Type: ${s.type}`;
      document.getElementById('si-status').textContent=s.status;
      document.getElementById('si-cap').textContent=`Capacity: ${s.capacity} · Available: ${s.available}`;
    } else box.style.display='none';
  });

  // Blocked roads dropdown
  const br=document.getElementById('blocked-roads');
  BASE_EDGES.forEach(e=>{
    const o=document.createElement('option');
    o.value=e.id; o.textContent=`${e.name} (${e.from}→${e.to})`;
    br.appendChild(o);
  });

  // Dashboard shelter list
  document.getElementById('shelter-quick-list').innerHTML=SHELTERS.map(s=>`
    <div class="road-item" style="flex-direction:column;align-items:flex-start;gap:4px;margin-bottom:6px">
      <div class="road-name">${s.name}</div>
      <div style="display:flex;gap:8px">
        <span class="badge badge-safe">${s.status}</span>
        <span style="font-size:11px;color:var(--text3)">Cap: ${s.capacity} · Avail: ${s.available}</span>
      </div>
    </div>
  `).join('');

  // Dashboard road status
  const edgesDemo=buildGraph('moderate',[]);
  const riskDemo=assessFloodRisk(edgesDemo,'moderate');
  document.getElementById('road-status-summary').innerHTML=`
    <div class="road-item" style="flex-direction:column;align-items:flex-start;gap:4px">
      <div class="road-name">Network Status (Demo: Moderate Flood)</div>
    </div>
    ${[['Safe Roads',riskDemo.safe,'var(--safe)'],['Moderate Risk',riskDemo.mod,'var(--moderate)'],['High Risk',riskDemo.high,'var(--high)'],['Blocked',riskDemo.blocked,'var(--blocked)']].map(([l,c,col])=>`
      <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--border)">
        <span style="font-size:13px;color:var(--text2)">${l}</span>
        <span style="font-weight:700;color:${col}">${c}</span>
      </div>
    `).join('')}
  `;
}

// =====================================================================
// BOOT
// =====================================================================
window.addEventListener('DOMContentLoaded', ()=>{
  initUI();
  resetSimulation();
});
