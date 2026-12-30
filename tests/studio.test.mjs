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
