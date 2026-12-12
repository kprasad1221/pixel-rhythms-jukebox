'use strict';
const $=id=>document.getElementById(id);
const {cues,active,ahead,picture,keys,duration}=Golden;
const master=$('v4'), films={4:master,3:$('v3'),5:$('v5')};
const canvas=$('picture'), screen2d=canvas.getContext('2d',{alpha:false});
const scope=$('scope'), graph=scope.getContext('2d');
const choices=cues.map(()=>0), buttons=[], markers=[];
const colors=['102,209,231','177,158,235','83,206,185','247,186,113','122,177,243'];
const engraving={
 petal:'M12 2C4 6 5 18 12 22C19 18 20 6 12 2ZM2 12C6 4 18 5 22 12C18 19 6 20 2 12Z',
 jelly:'M3 11a9 9 0 0 1 18 0Q12 15 3 11M7 13c2 3-3 4-1 7m6-7c-2 3 2 5 0 9m5-9c-2 3 3 4 1 7M9 5Q7 6 7 9',
 sun:'M2 12h3m14 0h3M12 2v3m0 14v3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0',
 shore:'M2 14h20M6 14a6 6 0 0 1 12 0M12 2v3M3 6l2 2M19 8l2-2M6 18h12M9 21h6',
 well:'M4 5q8-5 16 0-8 5-16 0ZM8 7v7m4-5v9m4-11v7M6 16q-9 3 6 5 15-2 6-5',
 waves:'M2 7q3-4 10 0t10 0M2 12q3-4 10 0t10 0M2 17q3-4 10 0t10 0',
 leaf:'M5 18Q1 5 21 3q0 20-16 15Zm-2 3L16 9m-6 5V9m0 5h5',
 harp:'M5 3q4 7 14 2L14 21Q2 19 5 3ZM8 7v10m3-9v11m3-11v11',
 root:'M12 3v11m0-4L6 5m6 7 7-8M3 20q1-5 9-6 7 0 9 6M8 21l4-7 4 7',
 bell:'M3 17q3-2 3-7a6 6 0 0 1 12 0q0 5 3 7zM10 20q2 3 4 0M12 4V2m-3 9q0-3 2-4',
 aurora:'M2 17C9-9 8 28 15 6q2 16 7-2M2 21C10 5 10 31 16 13q2 10 6-1',
 glass:'M4 21V10a8 8 0 1 1 16 0v11ZM12 2v19M4 10h16M6 5l12 12M18 5 6 17',
 ring:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 3V1m0 22v-2',
 spiral:'M12 12c-2-1 0-4 3-2 5 4-2 11-8 6C0 9 10 0 17 5c9 6 2 20-10 15',
 moon:'M14 2a8 8 0 0 0 7 11 9 9 0 0 1-16-3A9 9 0 0 1 14 2ZM3 19h18M7 22h10'
};
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const put=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text};
const events=(id,event,fn)=>$(id).addEventListener(event,fn);
let free=false, loop=0, started=false, done=false, playing=false, showMore=false;
let needsFiles=false, loadedURLs=[], audio, analysis, left, right, audioBus;
let lastCue=-1,warningTimer,lastRefresh='',lastPaint=-1, used=4,lastSync=0,op=0;
const names=(i,row=choices[i])=>cues[i].takes[row][0];
function announce(text){put('hint',text)}
function toast(text){
  clearTimeout(warningTimer);put('notice',text);$('notice').hidden=!text;
  if(text)warningTimer=setTimeout(()=>{$('notice').hidden=true},3100)
}
for(let row=0;row<3;row++){
 const bank=document.createElement('div');bank.className='bank';
 if(row===2){bank.id='extras';bank.hidden=true}
 cues.forEach(({start,takes},col)=>{
  const [name,,symbol]=takes[row],key=keys[row][col];
  const pad=document.createElement('button');
  pad.className='pad';pad.style.setProperty('--c',colors[col]);
  pad.title=name+' · '+clock(start)+' · '+key;
  pad.setAttribute('aria-keyshortcuts',key);
  pad.innerHTML='<kbd>'+key+'</kbd><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+engraving[symbol]+'"/></svg><span>'+name+'</span><small></small>';
  pad.onclick=()=>choose(col,row);
  bank.append(pad);buttons.push({pad,col,row,name});
  if(!row){
   const marker=document.createElement('i');marker.style.left=(start/duration*100)+'%';
   $('markers').append(marker);markers.push(marker)
  }
 });$('pads').append(bank)
}
function reveal(on){
 showMore=on;$('extras').hidden=!on;$('more').setAttribute('aria-expanded',on);
 $('more').querySelector('span').textContent=on?'Fewer takes':'More takes'
}
function setKey(id,icon,label){
 const btn=$(id);btn.querySelector('use').setAttribute('href','#'+icon+'-icon');
 btn.querySelector('span').textContent=label
}
function refresh(force=false){
 const t=master.currentTime||0, i=active(t), next=ahead(t), percent=Math.min(100,100*t/duration);
 const key=[i,next,playing,started,done,free,loop,used,choices.join(''),master.seeking].join('/');
 $('fill').style.width=percent+'%';$('head').style.left=percent+'%';
 if(!$('seek').matches(':active'))$('seek').value=t;
 put('elapsed',clock(t));$('seek').setAttribute('aria-valuetext',clock(t)+' of 1:33');
 if(!force&&key===lastRefresh)return;
 lastRefresh=key;
 if(!free&&started&&!done&&i!==lastCue){
   if(i===-1)announce(t<60?'Back at the pool. The original cut continues.':'The opening petals return.');
   else if(!master.seeking)announce(choices[i]?names(i)+' is playing. The soundtrack continues.':'Tap a pad in the lit column to switch pictures now.');
 }
 if(!master.seeking)lastCue=i;
 $('cover').hidden=started&&!done;$('stage-toggle').hidden=!$('cover').hidden;
 $('paused').hidden=playing;
 $('stage-toggle').setAttribute('aria-label',playing?'Pause picture and sound':'Resume picture and sound');
 setKey('toggle',playing?'pause':'play',playing?'Pause':done?'Replay':'Play');
 put('begin-text',needsFiles?'Open local cuts':done?'Play again':'Play with sound');
 put('eyebrow',free?'Free play':'Golden Playthrough');
 $('score-mode').setAttribute('aria-pressed',!free);$('free-mode').setAttribute('aria-pressed',free);
 const waiting=i>=0&&used!==picture(t,choices);
 if(!free&&i>=0&&started&&!done&&!waiting&&$('hint').textContent.startsWith(names(i)+' queued for')){
   announce(names(i)+(playing?' is playing.':' is cued.')+' The original mix continues.')
 }
 put('phase',done?'Finished':!started?'Ready':!playing?'Paused':waiting?'Loading take':free?'Looping':'Playing');
 put('current',!started||done?'Sun Through Water':i<0?t<60?'The pool':'Petals':waiting?names(i,0):names(i));
 put('cue-id',started&&!done&&i>=0?(i+1)+'/5':'');
 put('up-label',free?'Loop':done?'Replay':'Next');
 put('up-next',free?clock(cues[loop].start)+' – '+clock(cues[loop].end):!started||done?names(0):i===3?'The pool':i===4?'Petals':next<0?'End':names(next));
 $('clear').disabled=!choices.some(Boolean);
 buttons.forEach(({pad,col,row,name})=>{
   const selected=choices[col]===row, here=i===col&&started&&!done;
   let state='',tag='';
   if(here&&waiting&&selected){state='queued';tag='Loading'}
   else if(here&&(waiting?row===0:selected)){state='playing';tag=playing?'Playing':'Paused'}
   else if(selected&&row>0){
    const pending=!free&&!done&&t<cues[col].start;
    state=pending?'queued':'saved';tag=pending?'Queued':'Set'
   }
   pad.dataset.state=state;pad.querySelector('small').textContent=tag;
   pad.setAttribute('aria-pressed',String(selected));
   pad.setAttribute('aria-label',name+', '+clock(cues[col].start)+(tag?', '+tag:''))
 });
 markers.forEach((m,j)=>m.classList.toggle('chosen',choices[j]!==0))
}
function setVolume(){
 const v=Number($('volume').value);
 if(audioBus)audioBus.gain.value=v/100;else master.volume=v/100;
 $('volume').style.background='linear-gradient(to top,#1a8295 '+v+'%,#173e50 '+v+'%)';
 put('level',v+'%')
}
function sound(){
 if(!audio&&window.AudioContext){
  try{
   audio=new AudioContext();
   const source=audio.createMediaElementSource(master);
   audioBus=audio.createGain();source.connect(audioBus);audioBus.connect(audio.destination);
   master.volume=1;setVolume();
   const split=audio.createChannelSplitter(2);audioBus.connect(split);
   [analysis,left,right]=[0,1,2].map(()=>{const a=audio.createAnalyser();a.fftSize=512;return a});
   audioBus.connect(analysis);split.connect(left,0);split.connect(right,1)
  }catch{announce('Audio meters are unavailable in this browser.')}
 }
 if(audio?.state==='suspended')audio.resume().catch(()=>toast('Tap Play again to enable audio.'))
}
const wave=new Uint8Array(512), levels=[0,0];
function meters(){
 graph.clearRect(0,0,360,108);
 graph.lineWidth=1;graph.strokeStyle='#a6e4ee21';graph.beginPath();
 for(let x=1;x<=360;x+=18){graph.moveTo(x,0);graph.lineTo(x,66)}
 for(let y=1;y<68;y+=16){graph.moveTo(0,y);graph.lineTo(360,y)}
 graph.stroke();
 const live=playing&&analysis&&audio.state==='running';
 if(live)analysis.getByteTimeDomainData(wave);
 graph.beginPath();graph.lineWidth=2.7;graph.strokeStyle='#87eced';
 for(let x=0;x<360;x++){
  const y=live?33+(wave[x]-128)*.32:33;
  if(x===0)graph.moveTo(x,y);else graph.lineTo(x,y)
 }
 graph.stroke();
 [left,right].forEach((channel,j)=>{
   let peak=0;
   if(live){channel.getByteTimeDomainData(wave);for(const n of wave)peak=Math.max(peak,Math.abs(n-128)/128)}
   levels[j]=Math.max(0,1+20*Math.log10(peak+.00001)/48,levels[j]*.85);
   for(let i=0;i<36;i++){
    graph.fillStyle=i/36>=levels[j]?'#315362':i<28?'#75e2d7':'#ffd487';
    graph.fillRect(i*10,79+j*16,7,9)
   }
 })
}
function loadMedia(files){
 needsFiles=false;
 for(const id of [4,5,3]){
   const f=films[id];
   if(id!==4)f.muted=true;
   f.src=files?files[id]:'media/take-'+id+'.mp4';
 }
 refresh(true)
}
function missing(){
 needsFiles=true;pause();started=false;stopRecording();refresh(true);
 announce('Choose Sun-Through-Water-v03, v04 and v05 together. Your files stay on this device.')
}
master.onerror=missing;
$('clips').onchange=async e=>{
 const files={};for(const f of e.target.files){
   const n=f.name.match(/(?:v0?|take-)([345])\.mp4$/i)?.[1];if(n)files[n]=f
 }
 e.target.value='';
 if(!files[4]||!files[3]||!files[5])return toast('Choose the three MP4 cuts, v03, v04 and v05.');
 const urls={};for(const id of [4,3,5])urls[id]=URL.createObjectURL(files[id]);
 try{
   await Promise.all(Object.values(urls).map(src=>new Promise((resolve,reject)=>{
    const v=document.createElement('video');v.preload='metadata';
    v.onloadedmetadata=()=>Math.abs(v.duration-duration)<.25?resolve():reject();
    v.onerror=reject;v.src=src
   })))
 }catch{Object.values(urls).forEach(URL.revokeObjectURL);return toast('Each cut needs to be the complete 1:33 version.')}
 pause();stopRecording();loadedURLs.forEach(URL.revokeObjectURL);
 loadedURLs=Object.values(urls);started=false;done=false;loadMedia(urls);
 $('cover').style.background='linear-gradient(0deg,#031825ef,transparent)';
 master.onloadeddata=()=>{lastPaint=-1;paint(true)};
 announce('All three local cuts are ready. Press Play to begin.')
};
// Only v04 drives transport and audio. Mute the other clocks and correct drift
// against v04, never against wall time. Keep showing the base when a take is late.
function matchTime(f,t,force=false){
 if(f.error||f.readyState<1||f.seeking)return;
 const offset=t-f.currentTime;
 if(force||Math.abs(offset)>.16){
   f.playbackRate=1;f.currentTime=t
 }else f.playbackRate=Math.abs(offset)<.026?1:1+Math.max(-.06,Math.min(.06,offset*.5))
}
function focusTrack(){
 const t=master.currentTime||0;
 const id=picture(t,choices), pick=id==='light'?3:id;
 if(pick!==4){
  const v=films[pick];matchTime(v,t);
  if(playing&&v.paused&&!v.error)v.play().catch(()=>toast('This take is unavailable. Playing the original.'))
 }
 paint(true);refresh(true)
}
function paint(force=false){
 if(master.readyState<2)return;
 const t=master.currentTime, want=picture(t,choices);
 const alt=films[want==='light'?3:want];
 const ok=alt===master||(!alt.error&&alt.readyState>=2&&!alt.seeking&&Math.abs(alt.currentTime-t)<.15);
 const take=ok?want:4;
 const frame=Math.floor(t*24);
 if(!force&&used===take&&lastPaint===frame)return;
 used=take;lastPaint=frame;
 const draw=v=>screen2d.drawImage(v,0,0,canvas.width,canvas.height);
 if(take==='light'){
   draw(master);screen2d.save();screen2d.globalAlpha=.45;screen2d.globalCompositeOperation='screen';
   draw(alt);screen2d.restore()
 }else draw(films[take])
}
function seek(t){
 if(needsFiles)return;
 if(master.readyState<1){
   master.addEventListener('loadedmetadata',()=>seek(t),{once:true});return
 }
 const target=Math.max(0,Math.min(duration-.05,t));
 master.currentTime=target;
 for(const f of [films[3],films[5]])if(!f.error)f.currentTime=target;
 lastPaint=-1;done=false;started=true;refresh(true)
}
function pause(){
 ++op;playing=false;
 Object.values(films).forEach(f=>f.pause());
 if(recorder?.state==='recording')recorder.pause();
 refresh(true);meters()
}
function start(){
 if(needsFiles){$('clips').click();return}
 if(done)seek(free?cues[loop].start:0);
 const request=++op;
 sound();done=false;started=true;playing=true;
 if(recorder?.state==='paused')recorder.resume();
 const p=master.play();
 for(const f of [films[3],films[5]]){
   if(!f.error){matchTime(f,master.currentTime);f.play().catch(()=>{})}
 }
 refresh(true);
 p.then(()=>{if(request===op)paint(true)}).catch(error=>{
   if(request!==op||error.name==='AbortError')return;
   pause();if(master.error)missing();else toast('Playback paused. Tap Play to try again.')
 })
}
function toggle(){if(playing)pause();else start()}
function choose(col,row){
 if(needsFiles){$('clips').click();return}
 if(row===2)reveal(true);
 choices[col]=row;
 const label=names(col), t=master.currentTime, here=active(t)===col;
 if(free){
   loop=col;seek(cues[col].start);if(!playing)start();
   announce('Looping '+label+'. Tap another pad to jump, or Playthrough to continue.')
 }else if(!started||done){
   if(done)seek(0);start();
   announce(col===0?label+' opens the piece.':label+' queued for '+clock(cues[col].start)+'.')
 }else if(here){
   announce(label+' · The music stays in place.')
 }else if(t<cues[col].start){
   announce(label+(row?' queued for ':' restored at ')+clock(cues[col].start)+'.')
 }else{
   announce(label+' set for replay. Use Restart or Free play to hear it now.')
 }
 focusTrack()
}
function mode(on){
 if(free===on)return;
 free=on;
 if(on){
   const i=active(master.currentTime);loop=i<0?Math.max(0,ahead(master.currentTime)):i;
   announce('Tap a pad to loop that phrase with sound.');
   if(started&&!done&&i<0)seek(cues[loop].start)
 }else announce('The full piece continues with your choices.');
 refresh(true)
}
function tick(now){
 if(playing&&!master.seeking){
   const t=master.currentTime;
   if(free&&t>=cues[loop].end){seek(cues[loop].start)}
   else{
    if(now-lastSync>250){
     lastSync=now;
     for(const v of [films[3],films[5]])matchTime(v,t)
    }
    paint();refresh();meters()
   }
 }
 requestAnimationFrame(tick)
}
master.onended=()=>{
 if(free){seek(cues[loop].start);start();return}
 pause();done=true;stopRecording();refresh(true);announce('Play again with your choices, or reset to the original edit.')
};
master.onseeked=()=>{paint(true);refresh(true)};
for(const f of [films[3],films[5]]){
 f.onseeked=()=>{paint(true);refresh(true)};
 f.onerror=()=>{if(started)announce('A take is unavailable. The original picture will keep playing.')}
}
// Capture the same stage that the player sees. No controls are recorded.
let recorder=null, savedURL='', recordBus=null, saveExt='webm', finishing=false;
function recStatus(text){put('saved',text);$('saved').hidden=!text}
function stopRecording(){
 if(!recorder||recorder.state==='inactive'||finishing)return;
 finishing=true;recorder.stop();recStatus('Finishing the recording…')
}
function record(){
 if(needsFiles){$('clips').click();return}
 if(recorder)return stopRecording();
 const types=['video/webm;codecs=vp8,opus','video/webm','video/mp4'];
 const mime=types.find(t=>window.MediaRecorder?.isTypeSupported(t));
 sound();
 if(!mime||!canvas.captureStream||!audioBus)return recStatus('Recording needs browser video capture. Try desktop Chrome or Edge.');
 const parts=[];
 let stream,failed=false;
 function release(){
   if(stream)stream.getTracks().forEach(track=>track.stop());
   if(recordBus){audioBus.disconnect(recordBus);recordBus=null}
   recorder=null;finishing=false;setKey('record','record','Record');$('record').setAttribute('aria-pressed','false');
   $('local').disabled=false
 }
 try{
   stream=canvas.captureStream(24);recordBus=audio.createMediaStreamDestination();audioBus.connect(recordBus);
   stream.addTrack(recordBus.stream.getAudioTracks()[0]);
   recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4500000});
   recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
   recorder.onerror=()=>{failed=true;stopRecording()};
   recorder.onstop=()=>{
    const blob=new Blob(parts,{type:recorder.mimeType});release();
    if(failed||!blob.size)return recStatus('Recording failed. Try a shorter pass.');
    if(savedURL)URL.revokeObjectURL(savedURL);
    savedURL=URL.createObjectURL(blob);saveExt=mime.includes('mp4')?'mp4':'webm';
    $('save').disabled=false;recStatus('Take ready. Save the video before leaving the page.')
   };
   recorder.start(500);
   $('local').disabled=true;setKey('record','stop','Stop');$('record').setAttribute('aria-pressed','true');
   recStatus('Recording picture and sound on this device.');
   if(!playing)start()
 }catch(e){release();recStatus('Could not start recording. '+e.message)}
}
events('begin','click',toggle);events('stage-toggle','click',toggle);events('toggle','click',toggle);
events('score-mode','click',()=>mode(false));events('free-mode','click',()=>mode(true));
events('volume','input',setVolume);
events('more','click',()=>reveal(!showMore));
events('clear','click',()=>{
 choices.fill(0);focusTrack();announce('Original picture restored. Your position is unchanged.')
});
events('local','click',()=>$('clips').click());
events('restart','click',()=>{seek(free?cues[loop].start:0);if(!playing)start();announce(free?'Phrase restarted.':'Playing from the beginning with your choices.')});
events('record','click',record);
events('save','click',()=>{
 if(!savedURL)return;
 const a=document.createElement('a');a.href=savedURL;a.download='Sun-Through-Water-'+Date.now()+'.'+saveExt;a.click();
 recStatus('Download requested. You can save this take again.')
});
events('seek','input',()=>{
 if(needsFiles)return;
 const t=Number($('seek').value);
 if(free){const i=active(t);if(i>=0)loop=i;else mode(false)}
 seek(t)
});
window.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='INPUT')return;
 if(e.code==='Space'){
   if(e.target.matches('summary,button:focus-visible'))return;
   e.preventDefault();toggle();return
 }
 const k=e.key.toUpperCase();
 if(k==='R'&&e.shiftKey){$('restart').click();return}
 for(let row=0;row<keys.length;row++){
   const col=k.length===1?keys[row].indexOf(k):-1;
   if(col>=0){e.preventDefault();choose(col,row);return}
 }
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&playing){pause();announce('Paused while away. Press Play to continue.')}
});
// Local file URLs can silence Web Audio. Use user-selected object URLs on a fresh clone.
setVolume();meters();
if(location.protocol==='file:')missing();else loadMedia();
requestAnimationFrame(tick);
