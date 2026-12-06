(()=>{'use strict';
const main=document.querySelector('main');if(!main||document.getElementById('galaxyOperations'))return;
const modes=[
{id:'escort',name:'SQUADRON ESCORT',zone:'ORBITAL FRONTIER',desc:'Deploy a stronger wingman formation with faster support fire.',detail:'WINGMAN SUPPORT BOOSTED',planet:'✦'},
{id:'survey',name:'ALIEN WORLD SURVEY',zone:'VERDANT MOON',desc:'Explore a calmer sector with fewer asteroid hazards.',detail:'REDUCED ASTEROID DENSITY',planet:'◉'},
{id:'capital',name:'CAPITAL SHIP ASSAULT',zone:'KRAKEN REACH',desc:'Face the command ship earlier in a dedicated boss engagement.',detail:'COMMAND SHIP AT SECTOR 3',planet:'⬡'},
{id:'endurance',name:'DEEP SPACE ENDURANCE',zone:'THE OUTER DARK',desc:'A longer survival sortie with extra starting protection.',detail:'EXTRA ARMOR · HIGHER PRESSURE',planet:'✧'}
];
let active=localStorage.getItem('starfallMissionMode')||'escort';if(!modes.some(m=>m.id===active))active='escort';
const panel=document.createElement('section');panel.id='galaxyOperations';panel.className='galaxy-ops';
panel.innerHTML='<div class="galaxy-ops-head"><div><div class="galaxy-ops-kicker">STARFALL GALACTIC COMMAND · NAVIGATION</div><h2>CHOOSE YOUR DEPLOYMENT</h2></div><span class="galaxy-tag">4 NEW OPERATIONS</span></div><p>Pick a mission profile before launching. Each deployment changes the gameplay rules, not just the scenery.</p><div class="galaxy-route" id="galaxyRoute"></div><div class="galaxy-selected"><span>ACTIVE MISSION PROFILE</span><strong id="galaxyActive">SQUADRON ESCORT</strong></div>';
const arena=main.querySelector('.arena');main.insertBefore(panel,arena||main.firstChild);
const route=panel.querySelector('#galaxyRoute');
route.innerHTML=modes.map(m=>'<button class="galaxy-stop" type="button" data-mode="'+m.id+'" aria-pressed="'+(m.id===active)+'"><span class="planet">'+m.planet+'</span><strong>'+m.name+'</strong><small>'+m.zone+'<br>'+m.desc+'</small></button>').join('');
function choose(id){const m=modes.find(x=>x.id===id);if(!m)return;active=id;try{localStorage.setItem('starfallMissionMode',id)}catch{}route.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===id)));panel.querySelector('#galaxyActive').textContent=m.name+' · '+m.detail;const msg=document.getElementById('achievementFeed');if(msg)msg.textContent='DEPLOYMENT PROFILE SET • '+m.name}
route.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b)choose(b.dataset.mode)});
choose(active);
})();