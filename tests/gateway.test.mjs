import test from 'node:test'
import assert from 'node:assert/strict'
import gateway from '../api/gateway.js'

test('Vercel gateway refuses setup and foreign requests, preserves login and logout', async t => {
  const prior = process.env.BB_API_ORIGIN
  t.after(() => {
    if (prior === undefined) delete process.env.BB_API_ORIGIN
    else process.env.BB_API_ORIGIN = prior
  })
  delete process.env.BB_API_ORIGIN
  const call = async (route, method='GET', origin='https://ui.example') => {
    const res = {
      code:200, headers:{},
      status(code){this.code=code;return this},
      setHeader(k,v){this.headers[k]=v},
      json(data){this.data=data}
    }
    await gateway({query:{route},method,body:{},headers:{
      host:'ui.example',origin,'content-type':'application/json','x-busbuddy':'1',
      cookie:'unrelated=1; __Host-bb='+'a'.repeat(64)
    }},res)
    return res
  }
  assert.equal((await call('status')).data.ready,false)
  assert.equal((await call('login','POST')).code,503)
  process.env.BB_API_ORIGIN='https://tracking.example'
  assert.equal((await call('setup','POST')).code,404)
  assert.equal((await call('logout','POST','https://other.example')).code,403)
  const request = t.mock.method(globalThis,'fetch',async (url,options) => {
    assert.equal(options.headers.Cookie,'__Host-bb='+'a'.repeat(64))
    assert.equal(options.headers.Origin,'https://tracking.example')
    const value=url.endsWith('/logout') ? '' : 'b'.repeat(64)
    return Response.json({ok:true},{headers:{'Set-Cookie':'__Host-bb='+value+'; Secure; HttpOnly; Path=/'}})
  })
  assert.match((await call('login','POST')).headers['Set-Cookie'],/^__Host-bb=b{64};/)
  assert.equal((await call('bus/TEST-01/fix','POST')).code,200)
  assert.equal(request.mock.calls[1].arguments[0],'https://tracking.example/api/bus/TEST-01/fix')
  assert.match((await call('logout','POST')).headers['Set-Cookie'],/^__Host-bb=;/)
})
