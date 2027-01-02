import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'

// Only expose these internals in a separate test context.
const source=readFileSync(new URL('../fault-hunt.js',import.meta.url),'utf8')
const window={}
vm.runInNewContext(source.replace(/\}\)\(\)\s*$/,'window.model={work,readings,restore,fresh,meter,grade};})()'),{window})
const {work,readings,restore,fresh,meter,grade}=window.model

// Solve from rounded readings, with no access to the generated component values.
function diagnose(k,m){
 const [a,b,c,d,e,f]=m.pre.map(r=>r.slice(2).map(meter))
 if(k===0){
  const points=[a,b,c,d]
  const r=[0,1,2].map(i=>1000*((points[i][1]-points[i+1][1])-(points[i][0]-points[i+1][0]))/1.2)
  const part=r.indexOf(Math.max(...r))
  return [part,r[part],r[part]*1.4**2]
 }
 if(k===1){
  const r1=(a[0]-c[0])/b[0],r2=c[0]/b[0],r3=1/(b[1]/c[1]-1/r2)
  const part=Math.abs(r1-18)>.01?0:Math.abs(r2-6.8)>.01?1:2
  return [part,[r1,r2,r3][part],1000*(c[1]-a[1]/(1+18/6.8+18/22))]
 }
 if(k===2){
  const gain=(c[1]-c[0])/(a[1]-a[0]),rf=(c[0]-a[0])/f[0],rg=(a[0]-e[0])/f[0]
  const part=Math.abs(rf-4)>.01?0:Math.abs(rg-2)>.01?1:2
  return [part,gain,1000*(c[1]-gain*a[1])]
 }
 const i=(a[0]-b[0])/100,l=c[0]/i,r=(b[0]-c[0])/i
 const fc=3000/Math.sqrt((c[0]*a[1]/(c[1]*a[0]))**2-1)
 const cap=1e9*(1/(100+r)+1/l)/(2*Math.PI*fc)
 return [r>1100?0:l<9000?2:1,fc,cap]
}

test('All 48 board variants can be located and verified with the visible readings',()=>{
 assert.equal(work.length,4)
 for(let k=0;k<4;k++){
  const verdicts=new Set()
  for(let id=0;id<12;id++){
   const a={...fresh(),id},m=readings(k,a)
   const [fault,x,y]=diagnose(k,m)
   const margin=Math.min(...[2,3].map(i=>{
    const [src,,output,rail,,limit]=m.post.map(r=>meter(r[i]))
    return 1000*[rail-limit,rail-output,rail-1.85-output,output-.43*src][k]
   }))
   a.answer=[x,y,margin].map(n=>n.toFixed(3))
   a.pick=[fault,Number(margin<0)]
   a.seen=[m.need,m.verify]
   assert.ok(grade(m,a,0).ok,'diagnose '+k+' '+id)
   assert.ok(grade(m,a,1).ok,'release '+k+' '+id)
   assert.equal(restore(k,{...a,stage:2}).stage,2)
   assert.equal(restore(k,{...a,stage:2,seen:[m.need,[]]}).stage,1)
   assert.equal(restore(k,{...a,stage:2,seen:[[],m.verify]}).stage,0)
   assert.ok(grade(m,{...a,answer:['NaN','','']},0).block)
   assert.ok(grade(m,{...a,answer:['-200000','1','1']},0).issue)
   assert.ok(grade(m,{...a,pick:[fault,1-a.pick[1]]},1).issue)
   assert.notEqual(fresh(id).id%3,fault)
   verdicts.add(a.pick[1])
  }
  assert.equal(verdicts.size,2)
 }
})
