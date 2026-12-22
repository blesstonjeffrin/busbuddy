import L from 'leaflet';

const renderer = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl';
const adapter = 'https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.0.22/leaflet-maplibre-gl.js';
const attribution = '<a href="https://openfreemap.org/">OpenFreeMap</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

let loading: Promise<void> | undefined;
function script(url:string) {
  return new Promise<void>((resolve,reject)=>{
    const element=document.createElement('script');
    element.src=url;
    element.crossOrigin='anonymous';
    element.onload=()=>resolve();
    element.onerror=()=>{element.remove();reject(new Error('Map renderer unavailable'))};
    document.head.appendChild(element);
  });
}
function loadRenderer(){
  if(!loading) loading=(async()=>{
    // The browser build of the adapter registers on the Leaflet instance used by the app.
    const browser=window as any;
    if(browser.L?.Map!==L.Map)browser.L={...L};
    if(!document.getElementById('bb-maplibre-css')){
      const link=document.createElement('link');
      link.id='bb-maplibre-css';
      link.rel='stylesheet';
      link.href=renderer+'.css';
      document.head.appendChild(link);
    }
    if(!browser.maplibregl)await script(renderer+'.js');
    if(!browser.L.maplibreGL)await script(adapter);
    if(!browser.L.maplibreGL)throw new Error('Leaflet adapter unavailable');
  })().catch(error=>{loading=undefined;throw error});
  return loading;
}

export function createMapTiles(type: 'street' | 'dark' | 'satellite' = 'street'): L.Layer {
  if(type==='satellite')return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom:19,attribution:'Powered by Esri | Esri, Maxar, Earthstar Geographics, and the GIS User Community'
  });
  const style='https://tiles.openfreemap.org/styles/'+(type==='dark'?'dark':'liberty');
  const layer=L.layerGroup([], {attribution});
  let generation=0;
  layer.on('add',()=>{
    const token=++generation;
    const map=(layer as any)._map as L.Map;
    if(map.getMaxZoom()===Infinity)map.setMaxZoom(19);
    loadRenderer().then(()=>{
      if(token!==generation)return;
      const vector=(window as any).L.maplibreGL({
        style,interactive:false,attributionControl:false,pane:'tilePane'
      });
      layer.addLayer(vector);
      const gl=vector.getMaplibreMap?.() || vector._glMap;
      gl?.on('error',()=>{if(token===generation)layer.fire('tileerror')});
      gl?.on('load',()=>{if(token===generation)layer.fire('load')});
    }).catch(()=>{if(token===generation)layer.fire('tileerror')});
  });
  layer.on('remove',()=>{generation++;layer.clearLayers()});
  return layer;
}
