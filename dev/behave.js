const puppeteer=require('puppeteer-core'); const html=require('./harness.js'); const fs=require('fs');
const assert=(c,m)=>{ if(!c){ console.log('FAIL:',m); process.exitCode=1;} else console.log('ok  :',m); };
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu'],headless:'new'});
 const errs=[]; const p=await b.newPage(); await p.setViewport({width:1200,height:1000});
 p.on('console',m=>{ if(['error','warning'].includes(m.type())) errs.push(m.text()); }); p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 fs.writeFileSync('/tmp/jsd/h.html',html({ha_form:true})); await p.goto('file:///tmp/jsd/h.html');
 await p.evaluate(()=>{const c=document.createElement('navet-sonos-card'); c.setConfig({tabs:['overview','scenes','rooms','now','browse','schedule'],default_tab:'overview'}); c.hass=window.hass; document.getElementById('app').appendChild(c); window.card=c;});
 const wait=(ms=250)=>new Promise(r=>setTimeout(r,ms));
 const calls=async()=>p.evaluate(()=>window.CALLS.splice(0));
 await wait(400);
 // 1 scene click
 await p.evaluate(()=>card.shadowRoot.querySelector('.tile[data-id="fest"]').click()); await wait();
 let c=await calls(); assert(c.some(x=>x[0]==='navet_sonos'&&x[1]==='activate_scene'&&x[2].scene==='fest') , 'scene tile calls activate_scene');
 // 2 join chip
 await p.evaluate(()=>card.shadowRoot.querySelector('[data-click="join"][data-eid="media_player.sovrum"]').click()); await wait();
 c=await calls(); assert(c.some(x=>x[1]==='group'&&x[2].coordinator==='media_player.vardagsrum'&&x[2].members[0]==='media_player.sovrum'&&x[2].exclusive===false),'join chip calls group');
 // 3 leave
 await p.evaluate(()=>card.shadowRoot.querySelector('.gcard [data-click="leave"][data-eid="media_player.kok"]').click()); await wait();
 c=await calls(); assert(c.some(x=>x[0]==='media_player'&&x[1]==='unjoin'&&x[2].entity_id==='media_player.kok'),'leave calls unjoin');
 // 4 slider
 await p.evaluate(()=>{const s=card.shadowRoot.querySelector('.gcard input[data-eid="media_player.kok"]'); s.value=60; s.dispatchEvent(new Event('input',{bubbles:true,composed:true}));}); await wait(400);
 c=await calls(); assert(c.some(x=>x[1]==='volume_set'&&x[2].entity_id==='media_player.kok'&&Math.abs(x[2].volume_level-.6)<.001),'slider calls volume_set');
 await p.evaluate(()=>{const s=card.shadowRoot.querySelector('.gcard input[data-lead="media_player.vardagsrum"]'); s.value=50; s.dispatchEvent(new Event('input',{bubbles:true,composed:true}));}); await wait(400);
 c=await calls(); assert(c.some(x=>x[1]==='group_volume'&&x[2].mode==='proportional'&&x[2].value===50),'group slider calls group_volume proportional');
 // 5 transport
 await p.evaluate(()=>card.shadowRoot.querySelector('[data-click="pp"]').click()); await wait();
 c=await calls(); assert(c.some(x=>x[1]==='media_play_pause'),'play/pause');
 // 6 say
 await p.evaluate(()=>{const i=card.shadowRoot.getElementById('say'); i.value='Middagen är klar'; i.dispatchEvent(new Event('input',{bubbles:true,composed:true})); card.shadowRoot.querySelector('[data-click="say"]').click();}); await wait();
 c=await calls(); assert(c.some(x=>x[1]==='announce'&&x[2].message==='Middagen är klar'&&x[2].entity_id.length===2),'say calls announce on group members');
 // 7 sleep timer
 await p.evaluate(()=>{const s=card.shadowRoot.querySelector('select[data-change="sleep"]'); s.value='30'; s.dispatchEvent(new Event('change',{bubbles:true,composed:true}));}); await wait();
 c=await calls(); assert(c.some(x=>x[1]==='sleep_timer'&&x[2].minutes===30),'sleep timer');
 // 8 saved group activate
 await p.evaluate(()=>card.shadowRoot.querySelector('[data-click="agroup"][data-id="alla"]').click()); await wait();
 c=await calls(); assert(c.some(x=>x[1]==='activate_group'&&x[2].group==='alla'),'activate saved group');
 // 9 party
 await p.evaluate(()=>card.shadowRoot.querySelector('[data-click="party"]').click()); await wait(); c=await calls(); assert(c.some(x=>x[1]==='party_mode'),'party mode');
 // 10 browse
 await p.evaluate(()=>card.goto('browse')); await wait(500); await calls();
 await p.evaluate(()=>card.shadowRoot.querySelector('.btitle[data-click="open"]').click()); await wait(400);
 const n=await p.evaluate(()=>card.shadowRoot.querySelectorAll('.bitem').length); assert(n===6,'browse opens favorites ('+n+' items)');
 await p.evaluate(()=>card.shadowRoot.querySelector('[data-click="play"][data-i="2"]').click()); await wait();
 c=await calls(); assert(c.some(x=>x[1]==='play_media'&&x[2].media_content_id==='fav:P3 Radio'&&x[2].entity_id==='media_player.vardagsrum'),'browse play_media on active group');
 await p.evaluate(()=>{const i=card.shadowRoot.querySelector('[data-input="bfilter"]'); i.value='jazz'; i.dispatchEvent(new Event('input',{bubbles:true,composed:true}));}); await wait();
 const vis=await p.evaluate(()=>[...card.shadowRoot.querySelectorAll('.bitem')].filter(e=>e.style.display!=='none').length); assert(vis===1,'browse filter ('+vis+')');
 await p.evaluate(()=>{const i=card.shadowRoot.getElementById('blink'); i.value='https://open.spotify.com/playlist/abc'; i.dispatchEvent(new Event('input',{bubbles:true,composed:true})); card.shadowRoot.querySelector('[data-click="linkplay"]').click();}); await wait();
 c=await calls(); assert(c.some(x=>x[1]==='play_media'&&x[2].media_content_id.includes('spotify')),'play pasted link');
 // 11 schedule toggle
 await p.evaluate(()=>card.goto('schedule')); await wait();
 await p.evaluate(()=>{const i=card.shadowRoot.querySelector('input[data-change="stoggle"][data-id="sol"]'); i.checked=true; i.dispatchEvent(new Event('change',{bubbles:true,composed:true}));}); await wait();
 c=await calls(); assert(c.some(x=>x[1]==='navet_sonos/save_schedule'&&x[2].schedule.id==='sol'&&x[2].schedule.enabled===true),'schedule toggle saves');
 await p.evaluate(()=>card.shadowRoot.querySelector('[data-click="tstart"][data-m="15"]').click()); await wait();
 c=await calls(); assert(c.some(x=>x[1]==='start_timer'&&x[2].minutes===15),'quick timer');
 // 12 new scene via editor
 await p.evaluate(()=>card.goto('scenes')); await wait();
 await p.evaluate(()=>card.shadowRoot.querySelector('[data-click="toggle_edit"]').click()); await wait();
 await p.evaluate(()=>card.shadowRoot.querySelector('[data-click="nscene"]').click()); await wait(400);
 const E=(fn,arg)=>p.evaluate(`(()=>{const e=document.querySelector('navet-sonos-editor'); const r=e.shadowRoot; ${fn}})()`);
 await E(`const i=r.querySelector('[data-path="name"]'); i.value='Kväll'; i.dispatchEvent(new Event('input',{bubbles:true,composed:true}));`);
 await E(`r.querySelector('[data-t="rooms"]').click();`); await wait();
 await E(`const c=r.querySelector('[data-change="member"][data-eid="media_player.kok"]'); c.checked=true; c.dispatchEvent(new Event('change',{bubbles:true,composed:true}));`); await wait();
 await E(`const c=r.querySelector('[data-change="member"][data-eid="media_player.sovrum"]'); c.checked=true; c.dispatchEvent(new Event('change',{bubbles:true,composed:true}));`); await wait();
 await E(`const c=r.querySelector('[data-change="volon"][data-eid="media_player.sovrum"]'); c.checked=true; c.dispatchEvent(new Event('change',{bubbles:true,composed:true}));`); await wait();
 await E(`const s=r.querySelector('[data-input="evol"][data-eid="media_player.sovrum"]'); s.value=22; s.dispatchEvent(new Event('input',{bubbles:true,composed:true}));`);
 await E(`r.querySelector('[data-t="source"]').click();`); await wait();
 await E(`r.querySelector('[data-v="source"]').click();`); await wait();
 await E(`const s=r.querySelector('select[data-path="source/source"]'); s.value='Radio P3'; s.dispatchEvent(new Event('change',{bubbles:true,composed:true}));`);
 await E(`r.querySelector('[data-t="speech"]').click();`); await wait();
 await E(`const c=r.querySelector('[data-path="speech/enabled"]'); c.checked=true; c.dispatchEvent(new Event('change',{bubbles:true,composed:true}));`); await wait();
 await E(`r.querySelector('[data-click="addpart"][data-t="time"]').click();`); await wait();
 await E(`r.querySelector('[data-click="addpart"][data-t="greeting"]').click();`); await wait();
 await E(`r.querySelector('[data-click="pup"][data-i="1"]').click();`); await wait();
 await E(`r.querySelector('[data-click="speechprev"]').click();`); await wait(); 
 const prev=await E(`return 0`); 
 await E(`r.querySelector('[data-click="save"]').click();`); await wait(500);
 c=await calls(); const sv=c.find(x=>x[1]==='navet_sonos/save_scene'); 
 assert(!!sv,'editor saves scene');
 if(sv){ const s=sv[2].scene; console.log(JSON.stringify({name:s.name,members:s.members,coord:s.coordinator,vol:s.volumes,src:s.source.type+':'+s.source.source,speech:s.speech.enabled+':'+s.speech.parts.map(x=>x.type).join(',')}));
  assert(s.name==='Kväll'&&s.members.join()==='media_player.kok,media_player.sovrum'&&s.volumes['media_player.sovrum']===22&&s.source.source==='Radio P3'&&s.speech.parts[0].type==='greeting','payload correct'); }
 const gone=await p.evaluate(()=>!document.querySelector('navet-sonos-editor')); assert(gone,'editor closed after save');
 // 13 render stability: typing preserved when hass updates
 await p.evaluate(()=>card.shadowRoot.querySelector('[data-click="nscene"]').click()); await wait(300);
 await E(`const i=r.querySelector('[data-path="name"]'); i.focus(); i.value='Halv'; i.dispatchEvent(new Event('input',{bubbles:true,composed:true}));`);
 await p.evaluate(()=>{ const h={...window.hass, states:{...window.hass.states}}; h.states['media_player.badrum']={...h.states['media_player.badrum'],attributes:{...h.states['media_player.badrum'].attributes,volume_level:.9}}; card.hass=h; document.querySelector('navet-sonos-editor').hass=h;}); await wait(300);
 const val=await E(`return r.querySelector('[data-path="name"]').value`); 
 const v2=await p.evaluate(()=>document.querySelector('navet-sonos-editor').shadowRoot.querySelector('[data-path="name"]').value); assert(v2==='Halv','editor keeps typed text across hass updates');
 console.log(errs.join('\n')||'no console errors'); await b.close();
})();
