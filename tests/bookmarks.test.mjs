// node --test tests/bookmarks.test.mjs — isolated account storage, no remote calls.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {webcrypto} from 'node:crypto'

const base={last:31,view:'grid',step:{},done:[],lab:[],pass:[],wrong:[],right:[],stars:[]}
function account(local,remote){
 const events={addEventListener(){},removeEventListener(){}}
 const window={...events}
 vm.runInNewContext(readFileSync(new URL('../cloudsync.js',import.meta.url),'utf8'),{
  window,document:events,navigator:{onLine:true},crypto:webcrypto,TextEncoder,
  localStorage:{getItem:()=>null,setItem(){}},setTimeout,clearTimeout
 })
 const user={id:'test-account'}
 const state={local,remote,writes:[],held:false}
 const client={
  auth:{getSession:async()=>({data:{session:{user}}})},
  from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:state.remote?{version:1,data:state.remote}:null})})})}),
  rpc:async(name,params)=>{state.writes.push(structuredClone(params.payload));return {data:params.expected_version+1}}
 }
 state.sync=window.makeCloudSync({client,user,read:()=>state.local,replace:x=>{state.local=structuredClone(x)},conflict:()=>{state.held=true}})
 return state
}
test('Chapter-only collections are saved even before the first lesson',async()=>{
 const {sync,writes}=account({...base,chapterStars:[64]},null)
 try{
  await sync.start()
  assert.deepEqual(writes[0].chapterStars,[64])
  assert.deepEqual(writes[0].stars,[])
 }finally{sync.stop()}
})
test('Merging chapter and lesson bookmarks preserves both sets independently',async()=>{
 const state=account({...base,chapterStars:[64],stars:[65]}, {...base,chapterStars:[64,31],stars:[74,65]})
 try{
  await state.sync.start()
  assert.ok(state.held)
  assert.equal(state.writes.length,0)
  state.sync.resolve('merge')
  for(let i=0;i<40&&!state.writes.length;i++)await new Promise(r=>setTimeout(r,10))
  assert.deepEqual(state.writes[0].chapterStars,[64,31])
  assert.deepEqual(state.writes[0].stars,[65,74])
  assert.deepEqual(state.writes[0].done,[])
 }finally{state.sync.stop()}
})
test('Old records without chapter bookmarks load without prompting or writing',async()=>{
 const state=account({...base},{...base,stars:[74]})
 try{
  await state.sync.start()
  assert.equal(state.held,false)
  assert.deepEqual(state.local.stars,[74])
  assert.equal(state.writes.length,0)
 }finally{state.sync.stop()}
})
