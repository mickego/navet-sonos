const fs=require('fs');
const icons=fs.readFileSync('/tmp/jsd/icons.json','utf8');
const bundle=fs.readFileSync('/home/claude/navet-sonos/custom_components/navet_sonos/frontend/navet-sonos.js','utf8');
const art=(a,b)=>'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="300" height="300" fill="url(#g)"/><circle cx="150" cy="150" r="70" fill="rgba(255,255,255,.18)"/></svg>`);
module.exports = function html({ha_form=false, theme='dark'}={}) {
return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{${theme==='dark'?`--primary-color:#03a9f4;--card-background-color:#1c1c1c;--primary-text-color:#e1e1e1;--secondary-text-color:#9b9b9b;--divider-color:rgba(225,225,225,.12);--primary-background-color:#111;--text-primary-color:#fff;`:`--primary-color:#03a9f4;--card-background-color:#fff;--primary-text-color:#212121;--secondary-text-color:#727272;--divider-color:rgba(0,0,0,.12);--primary-background-color:#fafafa;--text-primary-color:#fff;`}}
body{margin:0;background:var(--primary-background-color);font-family:Roboto,Arial,sans-serif;padding:16px}
</style></head><body><div id="app" style="max-width:1300px;margin:0 auto"></div>
<script>
const ICONS=${icons};
customElements.define('ha-icon', class extends HTMLElement{ static get observedAttributes(){return ['icon']} connectedCallback(){this.r()} attributeChangedCallback(){this.r()} r(){const p=ICONS[this.getAttribute('icon')]||''; const s=getComputedStyle(this).getPropertyValue('--mdc-icon-size')||'24px'; this.innerHTML='<svg viewBox="0 0 24 24" style="width:'+s+';height:'+s+';fill:currentColor;display:block"><path d="'+p+'"/></svg>'}});
${ha_form?`customElements.define('ha-form', class extends HTMLElement{ set schema(s){this._s=s; this.textContent='[ha-form '+JSON.stringify(s.map(x=>Object.keys(x.selector)[0]))+']'; this.style.cssText='display:block;padding:8px;border:1px dashed #888;border-radius:8px;font-size:12px'} set data(d){this._d=d} set hass(h){} set computeLabel(f){} });`:''}
const art=${JSON.stringify({a:art('#ff7a59','#7a6bff'),b:art('#2fb7a3','#3b9cff'),c:art('#f5b83d','#ff5c8a')})};
const now=Date.now();
const mk=(id,name,state,o={})=>({entity_id:id,state,attributes:{friendly_name:name,volume_level:0.3,group_members:[id],source_list:['Spotify','Radio P3','TV','Line-in','Sveriges Radio P1'],...o}});
const states={};
[mk('media_player.vardagsrum','Vardagsrum','playing',{volume_level:.35,group_members:['media_player.vardagsrum','media_player.kok'],media_title:'Midnight City',media_artist:'M83',media_album_name:"Hurry Up, We're Dreaming",source:'Spotify',entity_picture:art.a,media_position:60,media_duration:243,media_position_updated_at:new Date(now).toISOString(),shuffle:true,repeat:'all'}),
 mk('media_player.kok','Kök','playing',{volume_level:.25,group_members:['media_player.vardagsrum','media_player.kok'],media_title:'Midnight City',media_artist:'M83',entity_picture:art.a,source:'Spotify'}),
 mk('media_player.sovrum','Sovrum','paused',{volume_level:.15,media_title:'Weightless',media_artist:'Marconi Union',entity_picture:art.b,source:'Radio P3'}),
 mk('media_player.badrum','Badrum','idle',{volume_level:.3}),
 mk('media_player.kontor','Kontor','idle',{volume_level:.4}),
 {entity_id:'sensor.temp_ute',state:'3.5',attributes:{friendly_name:'Temp ute',unit_of_measurement:'°C'}}].forEach(s=>states[s.entity_id]=s);
const P=(id,n,a)=>({entity_id:'media_player.'+id,name:n,area:a,model:'Era 100'});
const scene=(id,name,icon,color,members,src,extra={})=>({id,name,icon,color,image:'',description:'',members:members.map(m=>'media_player.'+m),coordinator:'media_player.'+members[0],exclusive:true,ungroup:[],stop_others:false,volumes:{},fade_in:0,source:{type:src?'source':'keep',source:src||'',title:src||'',media_content_id:'',media_content_type:'music',thumbnail:'',enqueue:'',shuffle:null,repeat:null},speech:{enabled:false,when:'after',message:'',parts:[],volume:null,tts_entity:'',language:'',targets:[]},actions_before:[],actions_after:[],show_on_card:true,...extra});
const DATA={version:'1.0.0',players:[P('vardagsrum','Vardagsrum','Vardagsrum'),P('kok','Kök','Kök'),P('sovrum','Sovrum','Sovrum'),P('badrum','Badrum','Badrum'),P('kontor','Kontor','Arbetsrum')],
 scenes:[scene('morgon','Morgon','mdi:weather-sunny','#f5b83d',['vardagsrum','kok'],'Radio P3'),scene('middag','Middag','mdi:silverware-fork-knife','#ff7a59',['kok','vardagsrum'],'Spotify'),
  scene('fest','Fest','mdi:party-popper','#c864ff',['vardagsrum','kok','sovrum','badrum','kontor'],'Spotify'),scene('film','Film','mdi:movie-open','#3b9cff',['vardagsrum'],'TV'),
  scene('godnatt','Godnatt','mdi:weather-night','#7a6bff',['sovrum'],'Radio P1',{speech:{enabled:true,when:'after',message:'',parts:[{type:'greeting'},{type:'entity',entity_id:'sensor.temp_ute',prefix:'Ute är det',suffix:'',use_name:false,attribute:'',template:'',text:''}],volume:30,tts_entity:'',language:'',targets:[]}}),
  scene('barn','Barnen','mdi:baby-face-outline','#58c26b',['sovrum','badrum'],''),scene('neutral','Utan färg','mdi:radio','',['kontor'],'Radio P3')],
 groups:[{id:'nere',name:'Nedervåning',icon:'mdi:sofa',color:'',members:['media_player.vardagsrum','media_player.kok'],coordinator:'media_player.vardagsrum',exclusive:true,volumes:{}},{id:'alla',name:'Hela huset',icon:'mdi:home-heart',color:'#58c26b',members:['media_player.vardagsrum','media_player.kok','media_player.sovrum','media_player.badrum','media_player.kontor'],coordinator:'media_player.vardagsrum',exclusive:true,volumes:{}}],
 schedules:[{id:'vak',name:'Väckning',enabled:true,action:'scene',scene_id:'morgon',group_id:'',speech:{},targets:[],trigger:{type:'time',time:'06:45',weekdays:[0,1,2,3,4],date:'',yearly:false,sun_event:'sunset',offset:0},once:false,condition:{entity_id:'',op:'is',state:''}},
  {id:'sol',name:'Kvällsmusik',enabled:false,action:'scene',scene_id:'middag',group_id:'',speech:{},targets:[],trigger:{type:'sun',time:'',weekdays:[],date:'',yearly:false,sun_event:'sunset',offset:-30},once:false,condition:{entity_id:'',op:'is',state:''}}],
 status:{active_scene:{id:'morgon',at:new Date(now).toISOString(),origin:'service'},active_group:null,sleep_timers:{},timers:[{id:'t1',scene_id:'film',name:'Film',at:new Date(now+600000).toISOString()}]},
 next_runs:{vak:new Date(now+36000000).toISOString()},settings:{default_tts:'tts.google',announce_volume:45,language:'',tts_entities:['tts.google','tts.cloud']}};
window.CALLS=[];
const hass={states,language:'sv',locale:{language:'sv'},user:{is_admin:true},services:{},
 hassUrl:u=>u,callService:async(d,s,data)=>{window.CALLS.push([d,s,data]);},
 callWS:async(m)=>{window.CALLS.push(['ws',m.type,m]);
  if(m.type==='media_player/browse_media'){ if(!m.media_content_id) return {title:'Sonos',children_media_class:'directory',children:[
     {title:'Sonos-favoriter',media_content_id:'favorites',media_content_type:'favorites',can_play:false,can_expand:true,thumbnail:''},{title:'Spellistor',media_content_id:'pl',media_content_type:'playlists',can_play:false,can_expand:true},{title:'Bibliotek',media_content_id:'lib',media_content_type:'library',can_play:false,can_expand:true}]};
   return {title:'Favoriter',children_media_class:'favorites',children:[['Rock Classics',art.a],['Chill Vibes',art.b],['P3 Radio',art.c],['Discover Weekly',art.a],['Morgonpasset',art.b],['Jazz i köket',art.c]].map(([t,th])=>({title:t,media_content_id:'fav:'+t,media_content_type:'favorite_item_id',can_play:true,can_expand:false,thumbnail:th}))};}
  if(m.type==='navet_sonos/music_services') return {services:['Spotify','Apple Music','TuneIn','Sveriges Radio','Tidal']};
  if(m.type==='navet_sonos/snapshot') return {name:m.name||'',members:['media_player.vardagsrum','media_player.kok'],coordinator:'media_player.vardagsrum',volumes:{'media_player.vardagsrum':35,'media_player.kok':25},source:{type:'source',source:'Spotify',title:'Spotify'}};
  if(m.type==='navet_sonos/preview_speech') return {text:'God kväll. Ute är det 3,5 grader.'};
  return {id:'x'};},
 connection:{subscribeMessage:async(cb,msg)=>{setTimeout(()=>cb(DATA),0);return ()=>{}}}};
window.hass=hass; window.DATA=DATA;
</script><script>${bundle}</script></body></html>`;
};
