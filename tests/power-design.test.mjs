import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

function powerBench(){
 const src=readFileSync(new URL('../power-design.js',import.meta.url),'utf8')
 const window={}
 vm.runInNewContext(src.replace(/\}\)\(\)\s*$/,'window.lab={definitions,evaluate,grade,graph,restore};})()'),{window})
 return window.lab
}

test('Every rail design has a budget-feasible solution and rejects invalid selections and calculations',()=>{
 const {definitions,evaluate,grade,graph}=powerBench()
 assert.equal(definitions.length,4)
 for(const design of definitions)for(const v of [0,1]){
  const lists=design.parts.map(g=>[...g.parts.keys()])
  let feasible=0
  for(const i of lists[0])for(const j of lists[1])for(const k of lists[2]){
   const q=evaluate(design,v,[i,j,k],0)
   const high=evaluate(design,v,[i,j,k],100)
   assert.deepEqual(q.key,high.key,'the display dial must not change acceptance limits')
   assert.ok(q.key.every(Number.isFinite))
   assert.doesNotMatch(graph(q.plot)+graph(high.plot),/NaN|Infinity|undefined/)
   const answers=q.key.map(x=>x.toFixed(4))
   if(!q.pass.every(Boolean)){
    assert.equal(grade(q,answers).ok,false)
    continue
   }
   feasible++
   assert.ok(grade(q,answers).ok)
   for(let n=0;n<3;n++){
    const altered=[...answers]
    altered[n]='NaN'
    assert.equal(grade(q,altered).valid,false)
    altered[n]='99999'
    assert.equal(grade(q,altered).ok,false)
   }
  }
  assert.ok(feasible>0&&feasible<lists[0].length*lists[1].length*lists[2].length,design.name)
 }
})

test('Worst-case reference designs match independent calculations',()=>{
 const {definitions,evaluate,grade}=powerBench()
 const cases=[
  [[0,1,2],['70.36','108.987','428.667']],
  [[3,1,0],['520.833','13.978','454.706']],
  [[1,1,2],['6.60','8.400','96.507']],
  [[2,2,2],['2.7821','31.298','331.512']]
 ]
 cases.forEach(([picks,answers],i)=>{
  const design=definitions[i]
  assert.ok(grade(evaluate(design,0,picks,50),answers).ok,design.name)
  assert.equal(grade(evaluate(design,1,picks,50),answers).ok,false)
 })
})

test('Power desk restores bounded choices and independent draft slots',()=>{
 const {restore}=powerBench()
 const d=restore({task:7,tasks:[{variant:-1,boards:[{dial:-10,picks:[1,5,null],note:'a'.repeat(9999)}]}]})
 assert.equal(d.task,0)
 assert.equal(d.tasks[0].variant,0)
 const [a,b]=d.tasks[0].boards
 assert.equal(a.note.length,360)
 assert.equal(a.dial,50)
 assert.deepEqual([...a.picks],[1,0,0])
 assert.equal(b.note,'')
})
