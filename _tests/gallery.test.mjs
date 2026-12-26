import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {projects,schedule,interest,packing,product,findings} from '../demos/model.mjs'

test('every unique preview has a route and a portfolio link',()=>{
  const app=readFileSync(new URL('../demos/app.mjs',import.meta.url),'utf8')
  const home=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  assert.equal(new Set(projects.map(p=>p[0])).size,projects.length)
  for(const [slug] of projects){
    if(slug==='founderlink')assert.ok(home.includes('./founderlink/'))
    else assert.ok(app.includes("'"+slug+"'"))
  }
  assert.ok(home.includes('./demos/'))
  assert.doesNotMatch(app,/innerHTML|fetch\(|localStorage|XMLHttpRequest/)
})
test('schedule avoids the meeting and defers tasks beyond the deadline',()=>{
  assert.deepEqual(schedule(840).map(r=>r[1]),[840,930,875])
  assert.deepEqual(schedule(990).map(r=>r[1]),['Deferred','Deferred',990])
})
test('product simulator handles conflicts, deletion and recreation',()=>{
  const [,one]=product('POST',null,'Test')
  assert.equal(product('POST',one,'A')[0],409)
  assert.equal(product('PUT',one,'B')[1].name,'B')
  assert.deepEqual(product('DELETE',one),[204,null])
  assert.equal(product('GET',null)[0],404)
})
test('sample rules, interest and brick count',()=>{
  assert.ok(findings.every(([re])=>re.test('guys guaranteed 99.5% 20% off')))
  assert.equal(interest(10000,5,2),1000)
  assert.equal(packing(4,2),36)
  assert.equal(packing(2,4),36)
})
