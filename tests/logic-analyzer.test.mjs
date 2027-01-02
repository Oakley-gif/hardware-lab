import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

// Keep the answers private to the module, and inspect the engine only in this VM.
const source=readFileSync(new URL('../logic-analyzer.js',import.meta.url),'utf8')
const window={}
vm.runInNewContext(source.replace(/\}\)\(\)\s*$/,'window.model={scenarios,assess,restore,level,delta,word,hex};})()'),{window})
const {scenarios,assess,restore,level,delta,word,hex}=window.model

test('All 16 captures decode from ordered transitions and require actual cursor evidence',()=>{
 for(const [id,build] of scenarios.entries())for(let v=0;v<4;v++){
  const q=build(v)
  q.lanes.forEach(({edges})=>{
   assert.equal(edges[0][0],0)
   for(let i=1;i<edges.length;i++){
    assert.ok(edges[i][0]>edges[i-1][0]&&edges[i][0]<q.end)
    assert.equal(edges[i][1],1-edges[i-1][1])
   }
  })
  const st=restore({variant:v,pins:q.marks,pick:q.decision.ok,values:q.fields.map(f=>String(f.value))},id)
  assert.equal(assess(q,st).length,0)
  assert.ok(assess(q,{...st,pins:[...st.pins].reverse()}).length)
  assert.ok(assess(q,{...st,pick:(st.pick+1)%4}).length)
  for(const i of [0,1,2]){
   const values=[...st.values]
   values[i]='NaN'
   assert.ok(assess(q,{...st,values}).length)
  }
  // Choose the edge prescribed by phase and polarity. Re-assemble the sampled word.
  const edge=id===2?(q.decision.ok>>1)^(q.decision.ok&1):0
  const {times,ch}=q.sample(edge,delta(st))
  const decoded=times.map(t=>level(q.lanes[ch],t))
  const value=id===0?decoded.slice(1,9).reverse():id===1?decoded.slice(0,7):decoded
  assert.equal(hex(word(value)),q.fields[0].value)
  if(id===1)assert.equal(decoded[17],q.decision.ok)
 }
})

test('Malformed saves cannot invent cursor positions or inject invalid channel numbers',()=>{
 const s=restore({variant:7,pins:[[0,3001],[4,0]],mode:-1,z:8,view:Infinity,values:[true,0,{}]},0)
 assert.equal(s.variant,0)
 assert.ok(s.pins.every(p=>p===null))
 assert.ok(s.values.every(v=>v===''))
 assert.equal(s.view,0)
 assert.equal(s.mode,0)
 assert.equal(s.z,0)
})
