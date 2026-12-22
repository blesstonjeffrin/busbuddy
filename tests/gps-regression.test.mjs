import test from 'node:test'
import assert from 'node:assert/strict'
import {watchGPS} from '../src/live/watch.js'
import {observeStudent} from '../src/live/studentLocation.js'

const reading = timestamp => ({timestamp,coords:{latitude:11,longitude:77,accuracy:8}})
function device(){
  const watches=[], cleared=[]
  return {watches,cleared,
    watchPosition(ok,fail){return watches.push({ok,fail})-1},
    clearWatch(id){cleared.push(id)}
  }
}
test('student location recovers when the first GPS callback is stale',t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const geo=device(), reports=[]
  const stop=observeStudent(geo,p=>reports.push(p),()=>70000)
  t.after(stop)
  geo.watches[0].ok(reading(1000))
  t.mock.timers.tick(23000)
  assert.equal(geo.watches.length,2)
  geo.watches[0].ok(reading(69000))
  geo.watches[1].ok(reading(70000))
  assert.equal(reports.length,1)
  assert.equal(reports[0].time,70000)
})
test('a superseded driver watch cannot upload or cancel the replacement watch',t=>{
  t.mock.timers.enable({apis:['setTimeout','setInterval','Date'],now:100000})
  const geo=device(), sent=[]
  const stop=watchGPS(geo,async p=>{sent.push(p);return {received:Date.now()}},()=>{})
  t.after(stop)
  t.mock.timers.tick(21000)
  assert.equal(geo.watches.length,2)
  geo.watches[0].ok(reading(120000))
  geo.watches[0].fail({code:1})
  geo.watches[1].ok(reading(121000))
  assert.deepEqual(sent.map(p=>p.time),[121000])
})
test('duplicate driver fixes cannot block newer movement',async t=>{
  let now=100000
  const geo=device(), sent=[]
  const stop=watchGPS(geo,async p=>{sent.push(p);return {received:now}},()=>{},()=>now)
  t.after(stop)
  geo.watches[0].ok(reading(now))
  await Promise.resolve()
  now+=6000
  geo.watches[0].ok(reading(100000))
  geo.watches[0].ok(reading(now))
  assert.deepEqual(sent.map(p=>p.time),[100000,106000])
})
test('a delayed upload response cannot override a GPS outage',async t=>{
  const geo=device(), messages=[]
  let resolve
  const stop=watchGPS(geo,()=>new Promise(ok=>{resolve=ok}),s=>messages.push(s),()=>100000)
  t.after(stop)
  geo.watches[0].ok(reading(100000))
  geo.watches[0].fail({code:2})
  resolve({received:100000})
  await Promise.resolve()
  assert.match(messages.at(-1),/unavailable/)
})
