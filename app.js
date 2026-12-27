const $=id=>document.getElementById(id);
const count:$('count'),send:$('send'),clear:$('clear'),copy:$('copy'),copyText:$('copyText'),stop:$('stop'),empty:$('empty'),loading:$('loading'),loadingTitle:$('loadingTitle'),loadingMessage:$('loadingMessage'),progress:$('progress'),output:$('output'),error:$('error'),modelStatus:$('modelStatus'),statusText:$('statusText'),responseStatus:$('responseStatus')};
let el={prompt:$('prompt'), worker=null, busy=false, loaded=false, answer='';
function updateCount(){el.count.textContent=el.prompt.value.length.toLocaleString()+' / 4,000';if(!busy)el.send.disabled=!el.prompt.value.trim();}
function setModel(state,text){el.modelStatus.dataset.state=state;el.statusText.textContent=text;}
function show(which){for(const id of ['empty','loading','output','error'])el[id].hidden=id!==which;}
function resetResponse(){answer='';el.output.textContent='';el.copy.disabled=true;el.copyText.textContent='Copy';}
function setBusy(state){busy=state;el.stop.hidden=!state;el.clear.disabled=state;el.send.disabled=state||!el.prompt.value.trim();el.send.innerHTML=state?'<span>✳</span> Generating…':'<span>✳</span> Generate response';}
function loading(title,msg){show('loading');el.loadingTitle.textContent=title;el.loadingMessage.textContent=msg;el.progress.hidden=true;}
function fail(message){setBusy(false);show('error');el.error.textContent=message;el.responseStatus.textContent='Unable to complete request';setModel(loaded?'ready':'idle',loaded?'AI ready':'AI not loaded');}
function createWorker(){const w=new Worker('./worker.js',{type:'module'});w.onmessage=event=>{if(w!==worker)return;const d=event.data;switch(d.type){
case'loading':loading('Getting the AI ready…',d.message);break;
case'progress':el.progress.hidden=false;el.progress.value=d.percent;el.loadingMessage.textContent='Downloading model · '+d.percent+'%';break;
case'ready':loaded=true;setModel('ready','AI ready');break;
case'generating':loading('Thinking…','Generating an answer on your device.');el.responseStatus.textContent='Generating answer';break;
case'token':answer+=d.chunk;el.output.textContent=answer;show('output');el.output.scrollTop=el.output.scrollHeight;break;
case'done':if(d.text)answer=d.text;if(!answer.trim()){fail('The model returned an empty response. Try asking a different question.')
    ;break;}el.output.textContent=answer;show('output');el.copy.disabled=false;setBusy(false);el.responseStatus.textContent='Response complete';setModel('ready','AI ready');break;
case'error':console.warn('AI error',d.detail);fail('The AI could not generate a response. Check your connection and available memory, then try again. A recent desktop browser is recommended.');break;
}};w.onerror=e=>{if(w!==worker)return;console.warn(e);w.terminate();worker=null;loaded=false;fail('Could not start the local AI. Check your connection and try again in a modern browser.');};return w;}
function generate(){let prompt=el.prompt.value.trim();
                    // prompt = prompt + " Reply with a wise guy funny, maybe rude or insulting reply, not necessarily accurate.";
                    prompt = prompt + " Reply with one sentence of one syllable words.";
                    if(!prompt||busy)return;resetResponse();setBusy(true);setModel('busy',loaded?'AI working':'Loading AI');el.responseStatus.textContent=loaded?'Generating answer':'First use may take a few minutes';loading(loaded?'Thinking…':'Getting the AI ready…',loaded?'Generating an answer on your device.':'The first use downloads approximately 400 MB.');try{worker ||= createWorker();worker.postMessage({type:'generate',prompt});}catch(e){fail('AI could not start. Try again in a recent desktop browser.');}}
el.prompt.addEventListener('input',updateCount);
el.prompt.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();generate();}});
el.send.addEventListener('click',generate);
el.clear.addEventListener('click',()=>{el.prompt.value='';updateCount();resetResponse();show('empty');el.responseStatus.textContent='Ready when you are';el.prompt.focus();});
el.stop.addEventListener('click',()=>{worker?.terminate();worker=null;loaded=false;setBusy(false);setModel('idle','AI not loaded');el.responseStatus.textContent='Stopped';if(answer.trim()){show('output');el.copy.disabled=false;}else show('empty');});
el.copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(answer);el.copyText.textContent='Copied!';setTimeout(()=>{el.copyText.textContent='Copy'},1400);}catch{el.copyText.textContent='Use Ctrl+C';el.output.focus();const range=document.createRange();range.selectNodeContents(el.output);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);}});
document.querySelectorAll('.chip').forEach(b=>b.addEventListener('click',()=>{if(busy)return;el.prompt.value=b.dataset.prompt;updateCount();el.prompt.focus();}));
updateCount();
