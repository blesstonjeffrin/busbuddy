import express from 'express'
import {randomBytes} from 'node:crypto'
import {once} from 'node:events'
import {hash} from './accounts.mjs'
import {createService} from './app.mjs'

const verifyOnly=process.argv.includes('--check')
const port=3020
const origin='http://localhost:'+port
const bus={id:'pilot',college:'test',school:'BusBuddy Test College',number:'TEST-01',
  route:'Test route - Chennai',points:[{lat:13.035,lng:80.16},{lat:13.04,lng:80.18}]}
const users=[]
const credentials=[]
for(const role of ['driver','student']){
  const id='test-'+role
  const password=randomBytes(12).toString('hex')
  credentials.push({id,password})
  users.push({id,role,hash:await hash(password),college:bus.college,buses:[bus.id]})
}
// No roster file, production database, routing token or setup endpoint.
const {app,close}=createService({config:{users,buses:[bus]},origin,file:':memory:',driverMaps:true})
app.use(express.static('dist-live',{dotfiles:'deny'}))
const server=app.listen(port,'127.0.0.1')
await once(server,'listening')
function shutdown(){server.close(close);server.closeAllConnections()}
process.once('SIGINT',shutdown)
process.once('SIGTERM',shutdown)
if(verifyOnly){
  try{
    const {default:assert}=await import('node:assert/strict')
    const call=async(path,cookie='',body)=>{
      const response=await fetch(origin+'/api/'+path,{
        headers:{origin,'X-BusBuddy':'1','Content-Type':'application/json',cookie},
        method:body?'POST':'GET',body:JSON.stringify(body)})
      assert.equal(response.status,200,path)
      return {data:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0]}
    }
    const sessions=[]
    for(const [i,account] of credentials.entries()){
      const {cookie}=await call('login','',account)
      sessions.push(cookie)
      const {data}=await call('fleet',cookie)
      assert.equal(data.role,users[i].role)
      assert.equal(data.fleet[0].id,bus.id)
      assert.equal(data.fleet[0].position,null)
    }
    const {data:{trip}}=await call('bus/pilot/start',sessions[0],{})
    await call('bus/pilot/fix',sessions[0],{trip,...bus.points[0],time:Date.now(),accuracy:10})
    assert.equal((await call('fleet',sessions[1])).data.fleet[0].state,'Active')
    await call('bus/pilot/end',sessions[0],{trip})
    assert.equal((await call('fleet',sessions[1])).data.fleet[0].position,null)
    console.log('Both logins, trip start, GPS transfer and trip end passed.')
  }finally{shutdown()}
}else{
  console.log('\nBusBuddy temporary portal test  '+origin+'/')
  console.log('Keep this window open. Do not save these passwords in Chrome.\n')
  for(const {id,password} of credentials)console.log(id+'    Password: '+password)
  console.log('\nDriver: normal browser window. Student: Incognito window.')
  console.log('Both use TEST-01. GPS uses your device. The route is illustrative.')
  console.log('Close this window to discard accounts and trips. Restart for fresh passwords.')
}
