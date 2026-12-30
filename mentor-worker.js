// The optional model lives only in this worker. Only public course excerpts
// and the learner's current question enter this process. No site credentials.
let engine
async function load(){
 if(!self.navigator.gpu||!await navigator.gpu.requestAdapter())throw Error('GPU')
 const path='https://unpkg.com/@mlc-ai/web-llm@0.2.80/lib/index.js'
 const res=await fetch(path,{credentials:'omit',referrerPolicy:'no-referrer',
   integrity:'sha384-+jXLKZZSbPHhg4sTQH1YFyzZx8NIN4GRM50EWlPFBuZ2TQc90ktNlR3oRw2zntbd'})
 if(!res.ok)throw Error('runtime')
 const link=URL.createObjectURL(new Blob([await res.arrayBuffer()],{type:'text/javascript'}))
 try{
  const {CreateMLCEngine}=await import(link)
  engine=await CreateMLCEngine('Qwen2.5-0.5B-Instruct-q4f32_1-MLC',{
   initProgressCallback:({progress})=>postMessage({type:'progress',progress:Math.round(100*progress)})
  })
 }finally{URL.revokeObjectURL(link)}
 postMessage({type:'ready'})
}
self.onmessage=async({data})=>{
 try{
  if(data.type==='init'){await load();return}
  if(!engine||data.type!=='ask')return
  const result=await engine.chat.completions.create({
   messages:[
    {role:'system',content:'你是电子电路助教。仅依据所给教材，用简体中文给初学者解释原因，提出一项低压仿真检查，150字以内。资料不足请说明。不要提供危险操作或外部网址。'},
    {role:'user',content:`教材摘录\n${data.lesson}\n问题\n${data.question}`}
   ],temperature:.2,max_tokens:270
  })
  const answer=result.choices[0].message.content.trim()
  if(!answer)throw Error('empty')
  postMessage({type:'reply',answer})
 }catch(e){postMessage({type:'failure',gpu:e.message==='GPU'})}
}
