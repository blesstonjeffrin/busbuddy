import test from 'node:test'
import assert from 'node:assert/strict'
import {loginFields} from '../src/live/loginFields.js'
test('test portal trims pasted spaces and detects incomplete passwords without changing normal passwords',()=>{
  const p='0123456789abcdef01234567'
  for(const id of ['test-driver','test-student']){
    assert.deepEqual(loginFields('localhost:3020',id,' '+p+' '),{id,password:p})
    assert.throws(()=>loginFields('localhost:3020',id,p+'a'),/24 characters/)
    assert.throws(()=>loginFields('localhost:3020',id,p.slice(1)),/24 characters/)
    assert.equal(loginFields('127.0.0.1:3010',id,' '+p+' ').password,' '+p+' ')
  }
})
