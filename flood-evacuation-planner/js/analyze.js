// =====================================================================
// ANALYZE ROUTE
// =====================================================================
function analyzeRoute() {
  // Validate
  const errEl = document.getElementById('form-error');
  errEl.innerHTML='';

  const startNode = getStartNode();
  if(!startNode) return;
  const shelterId = document.getElementById('dest-shelter').value;
  if(!shelterId) {
    errEl.innerHTML='<div class="alert alert-err">Please select an emergency shelter.</div>';
    return;
  }

  const shelter = SHELTERS.find(s=>s.id===shelterId);
  const selLevel = document.getElementById('flood-level').value;
  const depth = parseFloat(document.getElementById('water-depth').value);
  const floodLevel = effectiveLevel(selLevel, isNaN(depth)?0:depth);
  const noteTxt = document.getElementById('road-notes').value.trim();
  currentNotes = locNote
    + (floodLevel!==selLevel ? ` Reported depth of ${depth} cm raised the flood level to ${floodLevel}.` : '')
    + (depth>=30 ? ' Never drive or walk through moving floodwater.' : '')
    + (shelter.node===startNode ? ' You are already at this shelter.' : '')
    + (noteTxt ? ` Your note: ${noteTxt}` : '');
  const extraBlocked = Array.from(document.getElementById('blocked-roads').selectedOptions).map(o=>o.value);

  currentStartNode = startNode;
  currentShelter = shelter;
  currentFloodLevel = floodLevel;

  showLoading('Evaluating road conditions…');

  setTimeout(()=>{
    try {
      const edges = buildGraph(floodLevel, extraBlocked);
      const risk = assessFloodRisk(edges, floodLevel);
      const mainRoute = astar(edges, startNode, shelter.node);
      let altRoute = null;
      if(mainRoute) {
        const mainIds = mainRoute.edges.map(e=>e.id);
        altRoute = getAltRoute(edges, startNode, shelter.node, mainIds);
        if(altRoute) {
          const real = altRoute.edges.map(e=>edges.find(x=>x.id===e.id));
          const rc = real.reduce((t,e)=>t+e.dist+e.penalty,0);
          const order=['SAFE','MODERATE_RISK','HIGH_RISK','BLOCKED'];
          if(altRoute.path.join()===mainRoute.path.join() || rc>=mainRoute.totalCost*3 || !real.length) altRoute=null;
          else { altRoute.edges=real; altRoute.totalCost=rc; altRoute.worstStatus=real.reduce((w,e)=>order.indexOf(e.status)>order.indexOf(w)?e.status:w,'SAFE'); }
        }
      }

      currentResult = { edges, risk, mainRoute, altRoute, floodLevel, startNode, shelter };
      renderResults(currentResult);
      showPage('results');
    } catch(ex) {
      errEl.innerHTML=`<div class="alert alert-err">Routing error: ${ex.message}</div>`;
    }
    hideLoading();
  }, 900);
}

function getStartNode() {
  const errEl = document.getElementById('form-error');
  const mode = document.getElementById('loc-mode').value;
  locNote = '';
  if(mode==='preset') return document.getElementById('loc-node').value;
  let lat, lng;
  if(mode==='latlon') {
    lat = parseFloat(document.getElementById('lat-in').value);
    lng = parseFloat(document.getElementById('lon-in').value);
    if(isNaN(lat)||isNaN(lng)||Math.abs(lat)>90||Math.abs(lng)>180) {
      errEl.innerHTML='<div class="alert alert-err">Enter a valid latitude (-90 to 90) and longitude (-180 to 180).</div>';
      return null;
    }
  } else {
    if(!geoCoords) {
      errEl.innerHTML='<div class="alert alert-err">Select “Get My Location” first, or choose a demo start point.</div>';
      return null;
    }
    ({lat, lng} = geoCoords);
  }
  const nb = nearestNode(lat, lng);
  locNote = ` Your position snapped to ${NODES[nb.id].name} (${fmtDist(Math.round(nb.d))} away).`
    + (nb.d>5000 ? ' You are outside the demo network, so this result is illustrative only.' : '');
  return nb.id;
}
