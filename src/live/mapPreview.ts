import {gpsQuality} from './gpsFilter'
import L from 'leaflet'
import {createElement} from 'react'
import {createRoot} from 'react-dom/client'
import Pickup from './Pickup'
import 'leaflet/dist/leaflet.css'
import './live.css'
import { createMapTiles } from '../mapTiles'
import { observeStudent, freshPoint } from './studentLocation'
import type { PersonalPoint } from './StudentGps'

const el=(id:string)=>document.getElementById(id)!
const map=L.map('map',{maxZoom:19}).setView([22,79],5)
let followMe=false
map.on('dragstart',()=>{followMe=false})
createRoot(el('pickup')).render(createElement(Pickup,{
  mapRef:{current:map},onFocus:()=>{followMe=false},
  onEdit:()=>requestAnimationFrame(()=>map.invalidateSize())
}))
new ResizeObserver(()=>map.invalidateSize({pan:false})).observe(el('map'))
let layer:L.Layer|undefined
function style(mode:'street'|'dark'){
  layer?.remove()
  for(const name of ['street','dark'])el(name).setAttribute('aria-pressed',String(name===mode))
  el('error').hidden=true
  function warn(message:string){el('error').textContent=message;el('error').hidden=false}
  layer=createMapTiles(mode)
  layer.on('tileerror',()=>warn('Map failed to load. Check internet access, WebGL or change style.'))
  layer.addTo(map)
}
el('street').onclick=()=>style('street')
el('dark').onclick=()=>style('dark')
style('street')
if(location.protocol==='file:')el('status').nextElementSibling?.remove()
let stop:(()=>void)|undefined
let point:PersonalPoint|null=null
const pins=L.layerGroup().addTo(map)
function reset(){
  stop?.();stop=undefined;point=null;pins.clearLayers()
  el('stop').hidden=true
  el('status').textContent='GPS off. Choose My Location to start again.'
}
el('stop').onclick=reset
el('locate').onclick=()=>{
  followMe=true
  if(point&&freshPoint(point,Date.now())){map.setView(point,16);return}
  reset()
  if(!navigator.geolocation||!window.isSecureContext){
    el('status').textContent='GPS unavailable. Open the local server link in Chrome.'
    return
  }
  el('status').textContent='Waiting for location permission and a GPS reading…'
  el('stop').hidden=false
  stop=observeStudent(navigator.geolocation,(p:PersonalPoint|null,issue:string)=>{
    const first=!point
    pins.clearLayers()
    point=p
    if(!p){el('status').textContent=issue;return}
    L.circle(p,{interactive:false,radius:p.accuracy,weight:1,fillOpacity:.1}).addTo(pins)
    L.marker(p,{interactive:false,icon:L.divIcon({className:'bb-me',iconSize:[20,20]})}).bindTooltip('You',{permanent:true,direction:'top'}).addTo(pins)
    if(followMe){if(first)map.setView(p,17);else map.panTo(p,{animate:false})}
    el('status').textContent=(p.accuracy>50?'Approximate location. Try outdoors on a phone. ':'')+gpsQuality(p.accuracy)+' · Updated '+new Date(p.time).toLocaleTimeString()
  })
}
setInterval(()=>{
  if(point&&!freshPoint(point,Date.now())){
    point=null;pins.clearLayers();el('status').textContent='Waiting for a fresh GPS reading.'
  }
},1000)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&stop)reset()})
window.addEventListener('pagehide',reset)
