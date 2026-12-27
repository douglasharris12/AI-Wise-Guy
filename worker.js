let model = null;
let tf = null;
let running = false;
const report = (type, data={}) => postMessage({type,...data});
async function getModel(){
  if (model) return model;
  report('loading',{message:'Loading AI runtime…'});
  tf ||= await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
  tf.env.allowLocalModels = false;
  tf.env.useBrowserCache = true;
  if(tf.env.backends.onnx.wasm) tf.env.backends.onnx.wasm.numThreads = 1;
  const load = device => tf.pipeline('text-generation','onnx-community/SmolLM2-360M-Instruct-ONNX',{
    dtype:'q4',device,
    progress_callback:p=>{
      if(p.status==='progress' && p.file?.includes('.onnx')) report('progress',{percent: Math.round(p.progress || 0)});
      if(p.status==='done' && p.file?.includes('.onnx')) report('loading',{message:'Preparing the downloaded model…'});
    }
  });
  let hasGpu=false;
  try{hasGpu=!!(await navigator.gpu?.requestAdapter())}catch{}
  if(hasGpu){try{model=await load('webgpu')}catch(e){report('loading',{message:'Switching to CPU mode…'});}}
  if(!model) model=await load('wasm');
  report('ready');
  return model;
}
self.onmessage=async({data})=>{
  if(data.type!=='generate'||running)return;
  running=true;
  try{
    const generator=await getModel();
    report('generating');
    // const chat=[{role:'system',content:'You are a helpful assistant. Answer the user clearly and concisely.'},{role:'user',content:data.prompt}];
    const chat=[{role:'system',content:'You are a joker assistant. Reply with a wise guy, funny, maybe rude or insulting reply, not necessarily accurate.'},{role:'user',content:data.prompt}];
    const streamer=new tf.TextStreamer(generator.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:chunk=>report('token',{chunk})});
    const result=await generator(chat,{max_new_tokens:256,do_sample:true,temperature:0.7,top_p:0.9,repetition_penalty:1.1,streamer});
    const answer=result[0].generated_text;
    const text=Array.isArray(answer)?answer.at(-1)?.content:answer;
    report('done',{text:typeof text==='string'?text.trim():''});
  }catch(err){report('error',{detail:String(err?.message||err)});}
  finally{running=false;}
};
