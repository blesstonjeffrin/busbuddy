import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {EventEmitter,once} from 'node:events'
import {readFileSync} from 'node:fs'

test('OpenFreeMap loads only the selected style, with attribution and no CARTO key',async()=>{
  const preview=readFileSync('dist-live/map-preview.js','utf8')
  assert.match(preview,/tiles\.openfreemap\.org/)
  assert.doesNotMatch(preview,/cartocdn|VITE_CARTO/i)
  const {outputFiles}=await build({entryPoints:['src/mapTiles.ts'],bundle:true,external:['leaflet'],write:false,format:'cjs'})
  const module={exports:{}}
  const loaded=[], scripts=[]
  const L={
    Map:class {},
    tileLayer:url=>({url}),
    layerGroup(_,options){
      return Object.assign(new EventEmitter(),{options,_map:{getMaxZoom:()=>19},
        addLayer:v=>loaded.push(v.style),clearLayers:()=>{loaded.length=0}})
    }
  }
  const browser={L}
  const doc={getElementById:()=>null,createElement:tag=>({tag}),head:{appendChild(node){
    if(node.tag!=='script')return
    scripts.push(node.src)
    if(node.src.endsWith('leaflet-maplibre-gl.js'))L.maplibreGL=options=>options
    else browser.maplibregl={}
    queueMicrotask(node.onload)
  }}}
  new Function('module','exports','require','window','document',outputFiles[0].text)(module,module.exports,()=>L,browser,doc)
  const tiles=module.exports.createMapTiles
  const street=tiles(),dark=tiles('dark')
  assert.match(street.options.attribution,/OpenMapTiles.*OpenStreetMap/)
  street.emit('add')
  street.emit('remove')
  dark.emit('add')
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(loaded,['https://tiles.openfreemap.org/styles/dark'])
  dark.emit('remove')
  street.emit('add')
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(loaded,['https://tiles.openfreemap.org/styles/liberty'])
  assert.equal(scripts.length,2)
  assert.match(tiles('satellite').url,/arcgisonline/)
})
