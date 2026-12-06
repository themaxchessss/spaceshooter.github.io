(()=>{'use strict';
if(document.getElementById('galaxyExpansion'))return;
const main=document.querySelector('main');if(!main)return;
const destinations=[
{id:'rim',name:'OUTER RIM',kind:'Frontier',desc:'A scattered frontier of patrol routes, wreck fields and hidden supply depots.',mode:'escort',className:'rim'},
{id:'verdant',name:'VERDANT MOON',kind:'Living world',desc:'A green moon wrapped in bright atmosphere. Survey the orbital lanes and map the surface.',mode:'survey',className:'verdant'},
{id:'kraken',name:'KRAKEN REACH',kind:'Capital-ship theatre',desc:'A fortified region watched by enormous command vessels. Expect a major engagement.',mode:'capital',className:'kraken'},
{id:'nebula',name:'GHOST NEBULA',kind:'Deep-space anomaly',desc:'A luminous cloud concealing abandoned stations and unusual navigation signals.',mode:'endurance',className:'nebula'},
{id:'citadel',name:'CITADEL STATION',kind:'Fleet hub',desc:'A vast orbital port with repair docks, carrier traffic and fleet command.',mode:'escort',className:'citadel'},
{id:'rift',name:'THE RIFT',kind:'Wormhole frontier',desc:'A shifting corridor between star systems. Navigate the strange light and unstable routes.',mode:'endurance',className:'rift'},
{id:'forge',name:'IRON FORGE',kind:'Industrial system',desc:'A heavy-industry system filled with shipyards, construction platforms and escort routes.',mode:'capital',className:'forge'},
{id:'halo',name:'HALO PRIME',kind:'Outer worlds',desc:'A quiet blue world at the edge of mapped space. A perfect place for a long-range patrol.',mode:'survey',className:'halo'}
];
const ships=[
{id:'leviathan',name:'LEVIATHAN DREADNOUGHT',role:'Heavy command ship',length:'12.4 km',threat:'COMMAND CLASS',desc:'A colossal fleet flagship with layered armor and a glowing command spine. The signature STARFALL boss encounter.',shape:'dread'},
{id:'eclipse',name:'ECLIPSE CARRIER',role:'Fighter carrier',length:'8.1 km',threat:'CARRIER CLASS',desc:'A broad flight deck and escort wings make this vessel a major presence in the battle zone.',shape:'carrier'},
{id:'wraith',name:'WRAITH CRUISER',role:'Stealth cruiser',length:'4.7 km',threat:'CRUISER CLASS',desc:'A narrow silhouette built for deep-space patrols and sudden appearances in the nebula.',shape:'cruiser'}
];
let chosen=localStorage.getItem('starfallAtlasDestination')||'rim';
if(!destinations.some(d=>d.id===chosen))chosen='rim';
const section=document.createElement('section');section.id='galaxyExpansion';section.className='gx';
section.innerHTML=`<div class="gx-head"><div><span class="gx-kicker">STARFALL · GALACTIC EXPLORATION DIVISION</span><h2>THE KNOWN GALAXY</h2><p>Explore star systems, inspect fleet vessels and set your next deployment. Your selected destination is saved on this device.</p></div><span class="gx-count">8 SYSTEMS MAPPED</span></div>
<div class="gx-layout"><div class="gx-map-wrap"><div class="gx-map" id="gxMap" aria-label="Interactive galaxy map"></div><div class="gx-map-foot"><span>✦ NAVIGATION GRID</span><span id="gxMapStatus">DESTINATION SELECTED</span></div></div><article class="gx-detail"><span class="gx-kicker">DESTINATION INTEL</span><div class="gx-planet" id="gxPlanet"></div><h3 id="gxName">OUTER RIM</h3><div class="gx-kind" id="gxKind"></div><p id="gxDesc"></p><button class="gx-button" id="gxSet">SET DESTINATION</button><div class="gx-confirm" id="gxConfirm" aria-live="polite"></div></article></div>
<div class="gx-fleet"><div class="gx-fleet-head"><div><span class="gx-kicker">CAPITAL FLEET DATABASE</span><h2>GIANT SHIP ENCOUNTERS</h2></div><span class="gx-count">3 VESSEL PROFILES</span></div><div class="gx-ships" id="gxShips"></div></div>
<div class="gx-cinematic" id="gxCinematic" aria-hidden="true"><div class="gx-cine-stars"></div><div class="gx-cine-label">INCOMING TRANSMISSION · COMMAND ALERT</div><div class="gx-cine-ship" id="gxCineShip"><i></i><b></b></div><div class="gx-cine-rule"></div><h2 id="gxCineTitle">HOSTILE FLAGSHIP DETECTED</h2><p id="gxCineText">A capital ship has entered the sector.</p><button id="gxCineDismiss" type="button">ACKNOWLEDGE</button></div>`;
const atlas=document.getElementById('galaxyOperations');if(atlas&&atlas.parentNode)atlas.parentNode.insertBefore(section,atlas.nextSibling);else{const arena=main.querySelector('.arena');main.insertBefore(section,arena?arena.nextSibling:null)}
const map=section.querySelector('#gxMap');
map.innerHTML=destinations.map((d,i)=>'<button type="button" class="gx-node '+d.className+'" data-dest="'+d.id+'" aria-pressed="'+(d.id===chosen)+'"><span class="gx-orbit"><i></i></span><strong>'+d.name+'</strong></button>').join('')+'<div class="gx-route-line line-a"></div><div class="gx-route-line line-b"></div><div class="gx-route-line line-c"></div><span class="gx-map-center">STARFALL<br>SECTOR 01</span>';
function selectDestination(id){const d=destinations.find(x=>x.id===id);if(!d)return;chosen=id;localStorage.setItem('starfallAtlasDestination',id);map.querySelectorAll('[data-dest]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dest===id)));section.querySelector('#gxPlanet').className='gx-planet '+d.className;section.querySelector('#gxName').textContent=d.name;section.querySelector('#gxKind').textContent=d.kind;section.querySelector('#gxDesc').textContent=d.desc;section.querySelector('#gxMapStatus').textContent='SELECTED · '+d.name;section.querySelector('#gxConfirm').textContent='';}
map.addEventListener('click',e=>{const b=e.target.closest('[data-dest]');if(b)selectDestination(b.dataset.dest)});
const nativeDestination={rim:0,verdant:3,kraken:2,nebula:6,citadel:5,rift:6,forge:11,halo:3};
function syncNativeDestination(id){const index=nativeDestination[id];const card=document.querySelector('[data-destination=\"'+index+'\"]');if(card)card.click();}
section.querySelector('#gxSet').addEventListener('click',()=>{const d=destinations.find(x=>x.id===chosen);try{localStorage.setItem('starfallMissionMode',d.mode)}catch{}syncNativeDestination(d.id);const label=document.getElementById('galaxyActive');if(label)label.textContent=d.mode.toUpperCase()+' · '+d.name;section.querySelector('#gxConfirm').textContent='DESTINATION SET · '+d.name+' · '+d.mode.toUpperCase()+' PROFILE. WARP ROUTE SAVED. START A MISSION ABOVE TO DEPLOY.';});
const fleet=section.querySelector('#gxShips');
fleet.innerHTML=ships.map(s=>'<article class="gx-ship-card"><div class="gx-ship-art '+s.shape+'"><i></i><b></b><em></em></div><div class="gx-ship-copy"><span>'+s.threat+'</span><h3>'+s.name+'</h3><p>'+s.desc+'</p><div class="gx-ship-meta"><b>'+s.role+'</b><b>'+s.length+'</b></div><button type="button" data-ship="'+s.id+'">SELECT ENCOUNTER</button></div></article>').join('');
fleet.addEventListener('click',e=>{const b=e.target.closest('[data-ship]');if(!b)return;const s=ships.find(x=>x.id===b.dataset.ship);const target=document.getElementById('galaxyActive');try{localStorage.setItem('starfallMissionMode','capital')}catch{}syncNativeDestination(s.id==='eclipse'?7:2);if(target)target.textContent='CAPITAL SHIP ASSAULT · '+s.name;section.querySelector('#gxConfirm').textContent='TARGET LOCKED · '+s.name+'. WARP ROUTE SAVED. START A MISSION ABOVE TO ENGAGE THE COMMAND-SHIP PROFILE.';section.scrollIntoView({behavior:'smooth',block:'nearest'});});
selectDestination(chosen);
const cine=section.querySelector('#gxCinematic');let cineTimer=0,lastAlert=0;
function dismiss(){cine.classList.remove('show');cine.setAttribute('aria-hidden','true');clearTimeout(cineTimer)}
section.querySelector('#gxCineDismiss').addEventListener('click',dismiss);
const bossTrack=document.getElementById('bossTrack');
if(bossTrack){const obs=new MutationObserver(()=>{const active=!bossTrack.hidden;if(active&&Date.now()-lastAlert>12000){lastAlert=Date.now();const w=Number(document.getElementById('wave')?.textContent)||5;section.querySelector('#gxCineTitle').textContent='HOSTILE FLAGSHIP DETECTED';section.querySelector('#gxCineText').textContent='Sector '+String(w).padStart(2,'0')+' · Leviathan command ship entering the combat zone. Stay alert, pilot.';cine.classList.add('show');cine.setAttribute('aria-hidden','false');clearTimeout(cineTimer);cineTimer=setTimeout(dismiss,5200)}else if(!active)dismiss()});obs.observe(bossTrack,{attributes:true,attributeFilter:['hidden']})}
})();