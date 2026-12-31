// Run with node --test tests/studio.test.mjs. No network, browser or credentials.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { webcrypto } from 'node:crypto'
import vm from 'node:vm'

function setup(){
 const events={addEventListener(){},removeEventListener(){}}
 const window={...events}
 const ctx=vm.createContext({window,document:events,localStorage:{getItem(){},setItem(){}},navigator:{onLine:true},
  crypto:webcrypto,TextEncoder,setTimeout,clearTimeout,structuredClone})
 const load=file=>vm.runInContext(readFileSync(new URL('../'+file+'.js',import.meta.url),'utf8'),ctx,{filename:file+'.js'})
 load('studio')
 return {load,window,studio:window.HWStudio}
}
test('All nine modules resolve through the catalog without eager model downloads',()=>{
 const {studio,window,load}=setup()
 assert.equal(studio.tiles.length,9)
 assert.equal(studio.tiles.reduce((a,t)=>a+t[6],0),46)
 for(const file of new Set(studio.tiles.map(t=>t[5])))load(file)
 for(const [key,,,,name] of studio.tiles)assert.equal(typeof window[name],'function',key)
})
test('Restored progress has bounded marks and detached drafts',()=>{
 const {studio}=setup()
 const draft={key:1,boards:[]}
 const result=studio.validate({circuit:{draft,marks:['1','00','1','-1','3','4']},tutor:{draft:{prompt:'x'}},junk:{}})
 draft.key=2
 assert.deepEqual(structuredClone(result),{circuit:{draft:{key:1,boards:[]},marks:['1','3']}})
 assert.throws(()=>studio.validate({build:{draft:{log:'x'.repeat(85001)}}}),/draft_length/)
})
test('Mentor reports missing power, short, open circuit and modeled LED current',()=>{
 const {window,load}=setup()
 load('circuit')
 const p=Array(12).fill(null)
 const board={p,w:[]}
 const inspect=()=>window.hwInspectCircuit({key:0,boards:[board]}).text
 assert.match(inspect(),/需要一只直流电源/)
 p[0]={t:'V',v:5};p[1]={t:'R',v:330};p[2]={t:'D',v:2}
 board.w=[[0,1]]
 assert.match(inspect(),/短路/)
 board.w=[[0,2],[3,4]]
 assert.match(inspect(),/没有输出/)
 board.w.push([5,1])
 assert.match(inspect(),/8\.82 mA/)
 p[1].v=10
 assert.match(inspect(),/超过/)
})
test('Sync merges earned tasks, preserves the local draft, and retains other modules',async()=>{
 const {window,load}=setup()
 load('cloudsync')
 const user={id:'local-test'}
 const base={last:31,view:'grid',step:{},done:[],lab:[],pass:[],wrong:[],right:[],stars:[]}
 let db={...base,studio:{circuit:{marks:['1'],draft:{key:1}}}}
 const remote={...base,lab:[31],pass:[31],done:[31],studio:{circuit:{marks:['2'],draft:{key:2}},sheets:{marks:['3']}}}
 let held=false,write
 const client={
  auth:{getSession:async()=>({data:{session:{user}}})},
  from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{version:1,data:remote}})})})}),
  rpc:async(name,args)=>{write=args;return {data:2}}
 }
 const sync=window.makeCloudSync({client,user,read:()=>db,replace:data=>{db=data},conflict:()=>{held=true}})
 try{
  await sync.start()
  assert.ok(held)
  assert.equal(write,undefined)
  sync.resolve('merge')
  for(let i=0;i<30&&!write;i++)await new Promise(resolve=>setTimeout(resolve,10))
  assert.equal(write.expected_version,1)
  const doc=structuredClone(write.payload)
  assert.deepEqual(doc.done,[31])
  assert.deepEqual(doc.studio.circuit,{marks:['1','2'],draft:{key:1}})
  assert.deepEqual(doc.studio.sheets.marks,['3'])
 }finally{sync.stop()}
})
test('Challenge progress is separate from warmups on import and sync',()=>{
 const {studio}=setup()
 assert.equal(studio.recordKey('sheets','warmup'),'sheets')
 assert.equal(studio.recordKey('sheets'),'pro_sheets')
 const local={sheets:{marks:['1','2'],draft:{page:7}},pro_sheets:{marks:['1','9','10'],draft:{page:1}}}
 const cloud={sheets:{marks:['3']},pro_sheets:{marks:['9','8'],draft:{page:3}},pro_tutor:{marks:['1']}}
 const merged=structuredClone(studio.merge(local,cloud))
 assert.deepEqual(merged.sheets,{marks:['1','2','3'],draft:{page:7}})
 assert.deepEqual(merged.pro_sheets,{marks:['1','9','8'],draft:{page:1}})
 assert.equal(merged.pro_tutor,undefined)
 assert.match(studio.shortcut({studio:merged},()=>''),/3 \/ 46/)
})

// Read private grading functions inside the same sandbox as the browser module.
// No test hooks or answers are exposed on the live window.
function graders(file,bindings){
 const source=readFileSync(new URL('../'+file+'.js',import.meta.url),'utf8').trimEnd()
 assert.ok(source.endsWith('})()'))
 const window={}
 vm.runInNewContext(source.slice(0,-4)+`\nwindow.grading={${bindings}}\n})()`,{window})
 return window.grading
}

test('The original PCB cannot clear the mechanical, routing or electrical gates',()=>{
 const {inspect,reference,valid}=graders('pcb-trainer','inspect,reference,valid')
 const warmup=reference()
 assert.ok(inspect(warmup).checks.every(Boolean))
 assert.ok(!inspect(warmup,true).checks.some(Boolean))
 const board={p:{J1:[2,7],R1:[8,2],D1:[15,7]},pour:true,w:[
  [[2,5,0],[5,2,0],[6,2,0]],[[10,2,0],[12,2,0],[15,5,0]],[[15,9,0],[13,9,0],[13,9,1]]
 ]}
 assert.ok(valid(board))
 assert.deepEqual([...inspect(board,true).checks],[true,true,false])
 const r=(3+6*Math.SQRT2)*.52*1.195/.32
 board.audit=[r.toFixed(3),(1715*r/(313.5+r/1000)).toFixed(3)]
 assert.ok(inspect(board,true).checks.every(Boolean))
 board.audit[1]='-1'
 assert.equal(inspect(board,true).verified,false)
 board.w[0]=[[2,5,0],[6,2,0]]
 assert.equal(inspect(board,true).checks[1],false)
 board.w[0]=[[2,5,0],[8,5,0],[6,2,0]]
 assert.ok(inspect(board,true).obstruction)
})

test('Datasheet sign-off requires exact evidence, two finite numbers and a decision for every variant',()=>{
 const {reviewCases,evaluateReview}=graders('study-room','reviewCases,evaluateReview')
 assert.equal(reviewCases.length,9)
 for(const task of reviewCases)for(const version of [0,1]){
  const q=task(version)
  const a={rows:[...q.rows].reverse(),inputs:q.values.map(v=>v[2].toFixed(3)),choice:q.answer}
  assert.equal(evaluateReview(q,a),'',q.title)
  assert.ok(evaluateReview(q,{...a,rows:a.rows.slice(1)}))
  assert.ok(evaluateReview(q,{...a,choice:(a.choice+1)%q.decisions.length}))
  for(const bad of ['','NaN','Infinity','0x80','n/a','1e999','-99999']){
   assert.ok(evaluateReview(q,{...a,inputs:[a.inputs[0],bad]}))
  }
 }
 const timing=reviewCases[4](0)
 assert.equal(evaluateReview(timing,{rows:[5,6],inputs:['−3.5','11.976'],choice:1}),'')
})

test('All 24 interview cases have six solvable variants and no partial-credit completions',()=>{
 const {proCases,makeAttempt,review,fmt}=graders('interview','proCases,makeAttempt,review,fmt')
 assert.equal(proCases.length,24)
 for(const [i,[title,build]] of proCases.entries()){
  const prompts=new Set()
  for(let v=0;v<6;v++){
   const q=build(v)
   prompts.add(q.body)
   const a={...makeAttempt(),v,nums:q.fields.map(f=>String(fmt(f[1]))),picks:[0,0]}
   assert.equal(review(i,a).score,4,title)
   assert.notEqual(makeAttempt(a).v,v)
   for(const key of ['nums','picks'])for(const j of [0,1]){
    const changed=[...a[key]]
    changed[j]=key==='nums'?'NaN':1
    assert.equal(review(i,{...a,[key]:changed}).score,3,title)
   }
  }
  assert.equal(prompts.size,6,title)
 }
})
