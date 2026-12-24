const HSCALE = Math.min(1, ...BASE_EDGES.map(e=>e.dist/haversine(NODES[e.from],NODES[e.to])));
const H = (a,b)=>haversine(NODES[a],NODES[b])*HSCALE; // keeps A* admissible
const LEVELS=['none','low','moderate','severe'];
function effectiveLevel(sel,depth){
  let d='none';
  if(depth>=60) d='severe'; else if(depth>=30) d='moderate'; else if(depth>=10) d='low';
  return LEVELS[Math.max(LEVELS.indexOf(sel),LEVELS.indexOf(d))];
}
function routeSafetyScore(r){
  if(!r.totalDist) return 100;
  const w={SAFE:1,MODERATE_RISK:.6,HIGH_RISK:.25,BLOCKED:0};
  return Math.round(100*r.edges.reduce((t,e)=>t+e.dist*w[e.status],0)/r.totalDist);
}
function nearestNode(lat,lng){
  let best=null;
  for(const n of Object.values(NODES)){const d=haversine({lat,lng},n); if(!best||d<best.d) best={id:n.id,d};}
  return best;
}
let mainLine=null, altLine=null, selectedRoute='main', geoCoords=null, locNote='', currentNotes='';

// =====================================================================
// GRAPH ENGINE — A* / Dijkstra
// =====================================================================
function haversine(n1, n2) {
  const R=6371000, toR=Math.PI/180;
  const dLat=(n2.lat-n1.lat)*toR, dLng=(n2.lng-n1.lng)*toR;
  const a=Math.sin(dLat/2)**2+Math.cos(n1.lat*toR)*Math.cos(n2.lat*toR)*Math.sin(dLng/2)**2;
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}

function buildGraph(floodLevel, extraBlocked=[]) {
  const effects = FLOOD_ZONE_EFFECTS[floodLevel] || FLOOD_ZONE_EFFECTS.none;
  return BASE_EDGES.map(e => {
    let penalty = effects[e.zone] || 0;
    if(extraBlocked.includes(e.id)) penalty = 9999;
    const status = STATUS_FROM_PENALTY(penalty);
    return { ...e, penalty, status, blocked: status==='BLOCKED' };
  });
}

function astar(edges, startId, endId) {
  // Build adjacency list
  const adj = {};
  for(const id of Object.keys(NODES)) adj[id]=[];
  for(const e of edges) {
    if(e.blocked) continue;
    const cost = e.dist + e.penalty;
    adj[e.from].push({ to:e.to, cost, edge:e });
    adj[e.to].push({ to:e.from, cost, edge:e }); // bidirectional
  }

  const gScore = {}, fScore = {}, prev = {}, prevEdge = {};
  for(const id of Object.keys(NODES)) { gScore[id]=Infinity; fScore[id]=Infinity; }
  gScore[startId]=0;
  fScore[startId]=H(startId,endId);

  // Min-heap by priority
  const open = [{ id:startId, f:fScore[startId] }];
  const closed = new Set();

  while(open.length) {
    open.sort((a,b)=>a.f-b.f);
    const { id:cur } = open.shift();
    if(cur===endId) break;
    if(closed.has(cur)) continue;
    closed.add(cur);
    for(const nb of (adj[cur]||[])) {
      if(closed.has(nb.to)) continue;
      const tentG = gScore[cur]+nb.cost;
      if(tentG < gScore[nb.to]) {
        gScore[nb.to]=tentG;
        fScore[nb.to]=tentG+H(nb.to,endId);
        prev[nb.to]=cur;
        prevEdge[nb.to]=nb.edge;
        open.push({ id:nb.to, f:fScore[nb.to] });
      }
    }
  }

  if(!prev[endId] && startId!==endId) return null;

  // Reconstruct path
  const path=[], edgesUsed=[];
  let cur=endId;
  while(cur!==startId) {
    path.unshift(cur);
    if(prevEdge[cur]) edgesUsed.unshift(prevEdge[cur]);
    cur=prev[cur];
  }
  path.unshift(startId);

  const totalDist = edgesUsed.reduce((s,e)=>s+e.dist,0);
  const totalTime = edgesUsed.reduce((s,e)=>s+e.time,0);
  const totalCost = gScore[endId];
  const maxStatus = edgesUsed.reduce((s,e)=>{
    const order=['SAFE','MODERATE_RISK','HIGH_RISK','BLOCKED'];
    return order.indexOf(e.status)>order.indexOf(s)?e.status:s;
  },'SAFE');

  return { path, edges:edgesUsed, totalDist, totalTime, totalCost, worstStatus:maxStatus };
}

function getAltRoute(edges, startId, endId, mainEdgeIds) {
  // penalize main route edges heavily to find alternative
  const altEdges = edges.map(e => mainEdgeIds.includes(e.id)
    ? { ...e, penalty:e.penalty+5000, blocked:false }
    : e
  );
  return astar(altEdges, startId, endId);
}

// =====================================================================
// RISK ASSESSMENT
// =====================================================================
function assessFloodRisk(edges, level) {
  const blocked = edges.filter(e=>e.blocked).length;
  const high    = edges.filter(e=>e.status==='HIGH_RISK').length;
  const mod     = edges.filter(e=>e.status==='MODERATE_RISK').length;
  let overall = 'LOW';
  if(blocked>3||high>3) overall='HIGH';
  else if(blocked>0||high>1||mod>3) overall='MODERATE';
  return { overall, blocked, high, mod, safe:edges.filter(e=>e.status==='SAFE').length };
}
