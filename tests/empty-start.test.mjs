import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {randomUUID} from 'node:crypto'
import {readFileSync,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import http from 'node:http'
import {createService} from '../server/app.mjs'
import {retireSamples} from '../src/live/retireSamples.js'

test('cleanup preserves non-matching, unrelated and unreadable storage',async()=>{
  const storage=new Map([['busbuddy_buses_v4','[{"id":"custom"}]'],['other','private'],['busbuddy_schools_v4','not JSON']])
  await retireSamples({getItem:k=>storage.get(k),removeItem:k=>storage.delete(k),setItem:(k,v)=>storage.set(k,v)})
  assert.equal(storage.size,3)
  assert.equal(storage.get('busbuddy_buses_v4'),'[{"id":"custom"}]')
  assert.equal(storage.get('busbuddy_schools_v4'),'not JSON')
})
test('local setup is empty, scoped to loopback, hashed and single use',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'busbuddy-setup-'))
  const setupPath=join(dir,'roster.json')
  const origin='http://localhost:3000'
  const {app,close}=createService({origin,setupPath,config:{users:[],buses:[]}})
  const server=app.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>{server.close();close();unlinkSync(setupPath);rmdirSync(dir)})
  const call=(route,body,headers={})=>new Promise((resolve,reject)=>{
    const req=http.request({host:'127.0.0.1',port:server.address().port,path:'/api/'+route,method:body?'POST':'GET',
      headers:{host:'localhost:3000',origin,'content-type':'application/json','x-busbuddy':'1',...headers}},res=>{
        let raw=''
        res.on('data',c=>raw+=c)
        res.on('end',()=>resolve({code:res.statusCode,body:JSON.parse(raw),cookie:res.headers['set-cookie']?.[0].split(';')[0]}))
    })
    req.on('error',reject)
    req.end(JSON.stringify(body))
  })
  const accounts=['a','b','c'].map(id=>({id,password:randomUUID()}))
  const data={college:'qa',school:'test',route:'route',number:'test',points:[{lat:10,lng:75},{lat:11,lng:75}],accounts}
  assert.deepEqual((await call('status')).body,{ready:false,setup:true})
  assert.equal((await call('setup',data,{'x-forwarded-for':'external'})).code,403)
  assert.equal((await call('setup',data)).code,201)
  assert.equal((await call('setup',data)).code,403)
  const saved=readFileSync(setupPath,'utf8')
  assert.ok(accounts.every(a=>!saved.includes(a.password)))
  const {cookie}=await call('login',accounts[1])
  const result=await call('fleet',null,{cookie})
  assert.equal(result.body.role,'driver')
  assert.equal(result.body.fleet.length,1)
  assert.equal(result.body.fleet[0].position,null)
  assert.equal(result.body.fleet[0].state,'Not Started')
})
