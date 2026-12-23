'use strict';
const synth=window.speechSynthesis;
let speechRun=0, utterance;
function voiceOptions(){
  const options={'':'Browser default'};
  synth?.getVoices().forEach(v=>options[v.voiceURI]=v.name+' ('+v.lang+')');
  return select('voice','Voice',options,prefs.voice);
}
function speechSettings(){
  if(!synth||!window.SpeechSynthesisUtterance)return '<p>This browser cannot read aloud. You can still read or print the full text.</p>';
  return `<div class="filters speech-settings">${select('rate','Reading speed',{'0.5':'Half speed','0.75':'Slower','1':'Normal','1.25':'Faster','1.5':'One and a half','2':'Double'},prefs.rate)}<div id="voices">${voiceOptions()}</div></div>`;
}
synth?.addEventListener('voiceschanged',()=>{
  if($('#voices')&&!$('#voices').contains(document.activeElement))$('#voices').innerHTML=voiceOptions();
});
function speechControls(){
  return `<details class="listen"><summary>Listen to the letter</summary>${speechSettings()}
  ${synth&&window.SpeechSynthesisUtterance?actions(...['Play','Pause','Resume','Stop'].map(a=>btn('speech:'+a,a)))+'<p role="status" id="playing"></p>':''}</details>`;
}
function stopSpeech(){
  speechRun++;
  if(utterance){utterance.onend=utterance.onerror=null;synth.cancel();utterance=null}
  $('.speaking')?.classList.remove('speaking');
}
function speak(action){
  const status=$('#playing');
  if(action==='Stop'){stopSpeech();status.textContent='Stopped.';return}
  if(action!=='Play'){
    if(!utterance){status.textContent='Select Play to start listening.';return}
    if(action==='Pause'){synth.pause();status.textContent='Paused.'}
    else{synth.resume();status.textContent='Reading aloud.'}
    return;
  }
  stopSpeech();
  synth.resume();
  const parts=$$('#letter p,#letter li,#letter h2,#letter h3'),run=speechRun;
  function next(){
    if(run!==speechRun)return;
    $('.speaking')?.classList.remove('speaking');
    const p=parts.shift();
    if(!p){status.textContent='Finished reading.';utterance=null;return}
    utterance=new SpeechSynthesisUtterance(p.innerText);
    utterance.voice=synth.getVoices().find(v=>v.voiceURI===prefs.voice)||null;
    utterance.lang=utterance.voice?.lang||'en-GB';
    utterance.rate=Number(prefs.rate);
    utterance.onend=next;
    utterance.onerror=()=>{
      if(run!==speechRun)return;
      stopSpeech();
      status.textContent='Read aloud is unavailable. Try a different browser voice or read the text below.';
    };
    status.textContent='Reading aloud.';
    p.classList.add('speaking');
    synth.speak(utterance);
  }
  next();
}
