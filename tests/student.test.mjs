import {test} from 'node:test'
import assert from 'node:assert/strict'
import {observeStudent, freshPoint, nearbyBuses, crossing, formatDistance} from '../src/live/studentLocation.js'

test('personal GPS keeps only valid new fixes and ignores callbacks after cleanup',()=>{
  let success,options
  const cleared=[],reports=[]
  const geo={watchPosition(ok,fail,opts){success=ok;options=opts;return 0},clearWatch(id){cleared.push(id)}}
  const stop=observeStudent(geo,p=>reports.push(p),()=>60000)
  assert.equal(options.enableHighAccuracy,true)
  assert.equal(options.maximumAge,0)
  const emit=(timestamp,latitude=10)=>success({timestamp,coords:{latitude,longitude:77,accuracy:12}})
  emit(1000);emit(57000,100);emit(59000);emit(58000)
  stop();emit(60000)
  assert.deepEqual(cleared,[0])
  assert.deepEqual(reports,[{lat:10,lng:77,accuracy:12,time:59000}])
  assert.equal(freshPoint(reports[0],90000),null)
})
test('permission denied clears the watch and points to site settings',()=>{
  let reject,cleared,issue
  const stop=observeStudent({watchPosition(ok,fail){reject=fail;return 7},clearWatch(id){cleared=id}},
    (position,message)=>{assert.equal(position,null);issue=message})
  reject({code:1})
  assert.equal(cleared,7)
  assert.match(issue,/site settings/)
  stop()
})
test('radar sorts authorized live vehicles by device distance and excludes stale, missing and inactive positions',()=>{
  const bus=(lat,state='Active',time=60000)=>({state,position:{lat,lng:77,time}})
  const a=bus(11.002),b=bus(11.004)
  const list=[b,bus(11.02),bus(11,'Ended'),bus(11,'Active',1000),{state:'Active'},a]
  assert.deepEqual(nearbyBuses(list,{lat:11,lng:77},1,60000),[a,b])
  assert.deepEqual(nearbyBuses(list,{lat:11.005,lng:77},1,60000),[b,a])
  assert.equal(formatDistance(900),'900 m')
  assert.equal(formatDistance(1350),'1.35 km')
})
test('arrival alert waits for adequate accuracy and rearms only after a clear exit',()=>{
  assert.equal(crossing(false,80,100,75),false)
  assert.equal(crossing(false,95,100,15),true)
  assert.equal(crossing(true,105,100,15),true)
  assert.equal(crossing(true,null,100,Infinity),true)
  assert.equal(crossing(true,165,100,15),false)
})
