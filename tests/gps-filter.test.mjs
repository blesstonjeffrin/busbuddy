import test from 'node:test'
import assert from 'node:assert/strict'
import {createGpsFilter, gpsQuality, lastReliable} from '../src/live/gpsFilter.js'
import {watchGPS} from '../src/live/watch.js'
import {fix} from '../server/telemetry.mjs'

const point = (s, m, accuracy=6, speed=null) => ({
  time:100000+s*1000, lat: m/111195, lng:77, accuracy, speed
})

test('Kalman gain damps jitter, locks at rest then releases on departure',()=>{
  const filter=createGpsFilter()
  filter(point(0,0))
  const second=filter(point(2,2)).point
  assert.ok(second.lat>0 && second.lat<point(2,2).lat)
  const parked=filter(point(4,-2))
  assert.equal(parked.stationary,true)
  const drift=filter(point(9,3,8,0.2)).point
  assert.equal(drift.lat,second.lat)
  assert.equal(drift.speed,0)
  assert.equal(drift.time,109000)
  const departure=filter(point(14,43,5,10))
  assert.equal(departure.stationary,false)
  assert.ok(departure.point.lat>point(14,40).lat)
})

test('slow motion without speed eventually leaves the stationary radius',()=>{
  const filter=createGpsFilter()
  let result
  for(let i=0;i<=12;i++)result=filter(point(i,i))
  assert.ok(result.point.lat>point(0,6).lat)
})

test('weak samples do not overwrite a good fix and reacquisition drops old state',()=>{
  const filter=createGpsFilter()
  filter(point(0,0))
  assert.match(filter(point(5,35,60)).error,/dropped/)
  assert.match(filter(point(10,50,120)).error,/Weak/)
  assert.equal(filter(point(11,1,5)).point.accuracy,5)
  assert.deepEqual(filter(point(45,450,8)).point,point(45,450,8))
  assert.match(gpsQuality(9),/Strong/)
  assert.match(gpsQuality(21),/Good/)
  assert.match(gpsQuality(35),/Fair/)
})

test('speed-inconsistent jumps fail on both client and server without poisoning state',()=>{
  const filter=createGpsFilter()
  const a=point(0,0,5,0), b=point(5,120,5,0)
  filter(a)
  assert.match(filter(b).error,/jump/)
  assert.throws(()=>fix(b,fix(a,null,0,a.time),0,b.time),/jump/)
  assert.ok(filter(point(6,2,5,0)).point)
  assert.match(filter(point(10,2,5,51)).error,/speed/)
})

test('last reliable point expires and cannot cross trips or replace live data',()=>{
  const p=point(0,2)
  const previous={id:'a',state:'Active',position:p,last:p.time,startedAt:99999}
  const bus={...previous,state:'Temporarily Offline',position:null}
  assert.equal(lastReliable(bus,previous,135000),p)
  assert.equal(bus.position,null)
  assert.equal(lastReliable({...bus,startedAt:125000},previous,135000),undefined)
  assert.equal(lastReliable({...bus,state:'Completed'},previous,135000),undefined)
  assert.equal(lastReliable(bus,previous,701000),undefined)
  assert.equal(lastReliable({...bus,position:point(35,50,70),last:135000},previous,135000),p)
})

test('foreground recovery replaces a watch once and respects revoked permission',()=>{
  const page=new EventTarget(), watches=[], cleared=[]
  const geo={watchPosition(ok,fail){return watches.push({ok,fail})-1},clearWatch(id){cleared.push(id)}}
  const stop=watchGPS(geo,()=>{},()=>{},Date.now,page)
  try {
    page.dispatchEvent(new Event('visibilitychange'))
    assert.deepEqual(cleared,[0])
    watches[1].fail({code:1})
    page.dispatchEvent(new Event('visibilitychange'))
    assert.equal(watches.length,2)
    assert.deepEqual(cleared,[0,1])
  } finally {stop()}
})

test('parked bus ignores a coarse network reading even after a quiet watch',()=>{
  const filter=createGpsFilter()
  filter(point(0,0))
  filter(point(2,1))
  const parked=filter(point(4,-1))
  const noisy=filter(point(6,15,20))
  assert.equal(noisy.point.lat, parked.point.lat)
  assert.equal(noisy.stationary,true)
  assert.match(filter(point(27,55,85)).error,/dropped/)
  assert.equal(filter(point(28,80,7,8)).stationary,false)
})
