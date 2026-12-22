import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadPickup,savePickup,pickupKey} from '../src/live/pickupStorage.js'

test('only confirmed coordinates persist, isolated by student and preview',t=>{
  const records=new Map()
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    setItem:(key,val)=>records.set(key,val),getItem:key=>records.get(key),removeItem:key=>records.delete(key)
  }})
  t.after(()=>{if(original)Object.defineProperty(globalThis,'localStorage',original);else delete globalThis.localStorage})
  const key=pickupKey('a'), position={lat:13.010234,lng:80.123456,accuracy:20,time:1234}
  assert.equal(savePickup(key,position),true)
  position.lat=14
  assert.deepEqual(loadPickup(key),{lat:13.010234,lng:80.123456})
  assert.equal(loadPickup(pickupKey('b')),null)
  assert.equal(loadPickup(pickupKey()),null)
  assert.equal(savePickup(key,{lat:94,lng:50}),false)
  assert.equal(loadPickup(key).lat,13.010234)
  assert.equal(savePickup(key,position),true)
  assert.equal(loadPickup(key).lat,14)
  assert.equal(savePickup(key,null),true)
  assert.equal(loadPickup(key),null)
  records.set(key,'broken')
  assert.equal(loadPickup(key),null)
  globalThis.localStorage.setItem=()=>{throw Error('blocked')}
  assert.equal(savePickup(key,position),false)
})
test('standalone map includes manual pickup controls and GPS precision warning',()=>{
  const html=readFileSync('dist-live/map.html','utf8')
  assert.match(html,/id="pickup"/)
  const code=readFileSync('dist-live/map-preview.js','utf8')
  for(const label of ['Mark pickup','Edit pickup','Save pickup','Show pickup','Use map center','Approximate location'])assert.ok(code.includes(label))
})
