import {test} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {createRequire} from 'node:module'

// Exercise the real JSX without a browser. Leaflet effects require physical browser tests.
test('role-specific views, stale positions, no invented measurements and GPS consent text',async()=>{
  const result=await build({
    entryPoints:['src/live/LiveApp.tsx'],bundle:true,write:false,platform:'node',
    format:'cjs',jsx:'automatic',packages:'external',loader:{'.css':'empty'},
  })
  const module={exports:{}}
  const require=createRequire(import.meta.url)
  new Function('module','exports','require',result.outputFiles[0].text)(
    module,module.exports,name=>name==='leaflet'?{}:require(name))
  const view=module.exports.default
  const v={id:'b',number:'X',route:'Test',school:'QA',gate:{lat:11,lng:77},state:'Active',
    position:{time:Date.now(),lat:11,lng:77,accuracy:5,kmh:null}}
  const render=(role,bus=v)=>renderToStaticMarkup(createElement(view,{initial:{role,now:0,fleet:[bus]}}))
  assert.match(renderToStaticMarkup(createElement(view)),/Sign in/)
  const student=render('student')
  assert.match(student,/Strong GPS/)
  assert.match(student,/Nearby Buses Radar/)
  assert.match(student,/My Location/)
  assert.match(student,/Continue without location/)
  assert.doesNotMatch(render('admin'),/My Location|Continue without location/)
  assert.doesNotMatch(render('driver'),/My Location|Continue without location/)
  assert.match(render('driver'),/Bus GPS/)
  assert.match(student,/School Gate/)
  assert.match(student,/Follow Bus/)
  assert.match(student,/Unavailable/)
  assert.doesNotMatch(student,/ km\/h|Location history|share GPS/)
  const stale=render('student',{...v,position:{...v.position,time:Date.now()-35000,kmh:15}})
  assert.match(stale,/Last reliable bus location/)
  assert.match(stale,/Temporarily Offline/)
  assert.doesNotMatch(stale,/15 km\/h|>LIVE</)
  assert.match(render('admin'),/Location history/)
  const driver=render('driver',{...v,state:'Not Started',position:null})
  assert.match(driver,/Start ride and share GPS/)
  assert.match(driver,/screen awake/)
  assert.doesNotMatch(driver,/Location history/)
})

test('role chooser lists three options and restricts signed-in accounts',async()=>{
  const result=await build({entryPoints:['src/live/RolePicker.tsx'],bundle:true,write:false,platform:'node',format:'cjs',jsx:'automatic',packages:'external'})
  const module={exports:{}}
  new Function('module','exports','require',result.outputFiles[0].text)(module,module.exports,createRequire(import.meta.url))
  const render=active=>renderToStaticMarkup(createElement(module.exports.default,{active}))
  for(const label of ['Student','Driver','Admin'])assert.ok(render().includes(label))
  for(const role of ['student','driver','admin'])assert.equal(render(role).match(/disabled=/g)?.length,2)
})
