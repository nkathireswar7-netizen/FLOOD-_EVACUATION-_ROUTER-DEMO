// =====================================================================
// DATA LAYER — Road Network Graph
// =====================================================================
const NODES = {
  A: { id:'A', name:'Riverside Junction',  lat:11.010, lng:77.010, label:'Riverside District' },
  B: { id:'B', name:'Central Crossroads',  lat:11.015, lng:77.017, label:'Central Market' },
  C: { id:'C', name:'East Bridge Node',    lat:11.012, lng:77.025, label:'East Bridge' },
  D: { id:'D', name:'North Park Junction', lat:11.020, lng:77.014, label:'North Park' },
  E: { id:'E', name:'Highland Crossing',   lat:11.018, lng:77.022, label:'Highland Area' },
  F: { id:'F', name:'East Quarter Hub',    lat:11.009, lng:77.029, label:'East Quarter' },
  G: { id:'G', name:'South Loop Node',     lat:11.007, lng:77.018, label:'South Loop' },
  H: { id:'H', name:'West Gate',           lat:11.013, lng:77.008, label:'West Gate' },
  I: { id:'I', name:'North Heights',       lat:11.022, lng:77.010, label:'North Heights' },
  J: { id:'J', name:'Market Square',       lat:11.016, lng:77.020, label:'Market Square' },
  K: { id:'K', name:'Valley Road',         lat:11.008, lng:77.023, label:'Valley Road' },
  L: { id:'L', name:'Hilltop Junction',    lat:11.021, lng:77.027, label:'Hilltop Area' },
};

const SHELTERS = [
  { id:'S1', name:'Shelter Alpha — Community Center', node:'C', lat:11.012, lng:77.025, capacity:500, available:340, status:'Open', type:'Primary' },
  { id:'S2', name:'Shelter Beta — High School',       node:'L', lat:11.021, lng:77.027, capacity:300, available:210, status:'Open', type:'Secondary' },
  { id:'S3', name:'Shelter Gamma — Sports Complex',   node:'I', lat:11.022, lng:77.010, capacity:800, available:600, status:'Open', type:'Primary' },
  { id:'S4', name:'Shelter Delta — Government Hall',  node:'H', lat:11.013, lng:77.008, capacity:200, available:80,  status:'Limited', type:'Secondary' },
];

// Base road graph — edges are bidirectional unless noted
const BASE_EDGES = [
  // id, from, to, name, distance(m), baseTime(min), baseStatus, basePenalty
  { id:'AB', from:'A', to:'B', name:'River Road',       dist:800,  time:3,  baseStatus:'SAFE',          zone:'low' },
  { id:'BC', from:'B', to:'C', name:'Flood Plain Ave',  dist:900,  time:4,  baseStatus:'SAFE',          zone:'flood' },
  { id:'BD', from:'B', to:'D', name:'Park Bypass',      dist:700,  time:3,  baseStatus:'SAFE',          zone:'high' },
  { id:'DE', from:'D', to:'E', name:'Highland Road',    dist:800,  time:3,  baseStatus:'SAFE',          zone:'high' },
  { id:'EC', from:'E', to:'C', name:'East Connector',   dist:700,  time:3,  baseStatus:'SAFE',          zone:'moderate' },
  { id:'CF', from:'C', to:'F', name:'Riverside Drive',  dist:600,  time:2,  baseStatus:'SAFE',          zone:'low' },
  { id:'AG', from:'A', to:'G', name:'South Street',     dist:600,  time:3,  baseStatus:'SAFE',          zone:'flood' },
  { id:'GK', from:'G', to:'K', name:'Valley Lane',      dist:700,  time:4,  baseStatus:'SAFE',          zone:'flood' },
  { id:'KC', from:'K', to:'C', name:'Bridge Road',      dist:800,  time:5,  baseStatus:'SAFE',          zone:'flood' },
  { id:'BJ', from:'B', to:'J', name:'Market Road',      dist:500,  time:2,  baseStatus:'SAFE',          zone:'moderate' },
  { id:'JE', from:'J', to:'E', name:'Cross Avenue',     dist:600,  time:3,  baseStatus:'SAFE',          zone:'moderate' },
  { id:'AH', from:'A', to:'H', name:'West Gate Road',   dist:400,  time:2,  baseStatus:'SAFE',          zone:'high' },
  { id:'DI', from:'D', to:'I', name:'North Highway',    dist:500,  time:2,  baseStatus:'SAFE',          zone:'high' },
  { id:'EL', from:'E', to:'L', name:'Hilltop Way',      dist:600,  time:3,  baseStatus:'SAFE',          zone:'high' },
  { id:'LC', from:'L', to:'C', name:'Summit Rd',        dist:700,  time:4,  baseStatus:'SAFE',          zone:'moderate' },
  { id:'IB', from:'I', to:'B', name:'North-Central Rd', dist:900,  time:4,  baseStatus:'SAFE',          zone:'high' },
  { id:'FE', from:'F', to:'E', name:'East Park Road',   dist:700,  time:3,  baseStatus:'SAFE',          zone:'low' },
];

// Flood zone effect rules
const FLOOD_ZONE_EFFECTS = {
  none:     { flood:0,    low:0,        high:0,       moderate:0 },
  low:      { flood:500,  low:0,        high:0,       moderate:0 },
  moderate: { flood:2000, low:0,        high:0,       moderate:500 },
  severe:   { flood:9999, low:500,      high:0,       moderate:2000 },
};
const STATUS_FROM_PENALTY = p => {
  if(p>=9999) return 'BLOCKED';
  if(p>=2000) return 'HIGH_RISK';
  if(p>=500)  return 'MODERATE_RISK';
  return 'SAFE';
};

// Current state
let currentResult = null;
let currentFloodLevel = 'moderate';
let currentStartNode = 'A';
let currentShelter = SHELTERS[0];
let leafletMap = null;
let simMap = null;
let mapLayers = { mainRoute:null, altRoute:null, roads:[], markers:[] };
let simState = 'idle';
