(()=>{'use strict';
const $=id=>document.getElementById(id),KEY='starfallExpansionV1',today=()=>new Date().toISOString().slice(0,10);
const defaults={totalKills:0,sorties:0,bestWave:1,bestScore:0,credits:0,unlocked:1,active:0,completed:[],dailyDate:today(),dailyKills:0,skins:['cyan'],skin:'cyan',medals:[]};
let data;try{data={...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{data={...defaults}}
if(data.dailyDate!==today()){data.dailyDate=today();data.dailyKills=0}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}};
const ops=[
{name:'FIRST FLIGHT',zone:'OUTER RIM',kind:'kills',goal:10,desc:'Prove your fighter is ready. Eliminate 10 hostiles.',reward:80},
{name:'CONVOY GUARD',zone:'CINDER BELT',kind:'kills',goal:25,desc:'Protect the supply route from 25 hostile fighters.',reward:120},
{name:'ASTEROID RUN',zone:'DEBRIS FIELD',kind:'wave',goal:4,desc:'Survive until sector 4.',reward:160},
{name:'GHOST SIGNAL',zone:'DARK NEBULA',kind:'score',goal:3500,desc:'Earn 3,500 points in a sortie.',reward:200},
{name:'DREADNOUGHT',zone:'KRAKEN REACH',kind:'wave',goal:5,desc:'Reach the command-ship engagement in sector 5.',reward:260},
{name:'FLEET BREAKER',zone:'HOSTILE CORE',kind:'kills',goal:60,desc:'Take down 60 hostiles across your career.',reward:400}];
const skins=[{id:'cyan',name:'ION BLUE',cost:0,color:'#65f4ff'},{id:'crimson',name:'CRIMSON FLEET',cost:120,color:'#ff638d'},{id:'gold',name:'SOLAR GOLD',cost:180,color:'#ffd778'},{id:'violet',name:'NOVA VIOLET',cost:240,color:'#bd8cff'},{id:'emerald',name:'NEBULA GREEN',cost:300,color:'#75f0a4'}];
const main=document.querySelector('main');if(!main)return;
const section=document.createElement('section');section.className='ops-center';section.id='operationsCenter';
section.innerHTML=`
<div class="ops-header"><div><div class="ops-kicker">STARFALL EXPEDITIONARY COMMAND</div><h2 class="ops-title">CAMPAIGN & PILOT OPERATIONS</h2><p class="ops-intro">A persistent career layer: campaign deployments, daily assignments, pilot records, medals and unlockable fighter finishes. Your progress is saved on this device.</p></div><div class="ops-credits">✦ FLEET CREDITS: <span id="opsCredits">0</span></div></div>
<div class="ops-grid">
<article class="ops-card"><div class="ops-small">CAREER RECORD</div><h3>FLIGHT LOG</h3><div class="ops-value" id="opsTotalKills">0</div><p>Total confirmed eliminations</p><div class="ops-small">SORTIES <b id="opsSorties">0</b> · BEST SECTOR <b id="opsBestWave">1</b></div></article>
<article class="ops-card"><div class="ops-small">DAILY ASSIGNMENT</div><h3>SECTOR SWEEP</h3><div class="ops-value" id="opsDailyProgress">0 / 25</div><div class="ops-track"><span id="opsDailyBar"></span></div><p id="opsDailyText">Eliminate 25 hostiles today. Progress carries across sorties.</p><button class="ops-button" id="opsDailyClaim">CLAIM DAILY REWARD</button></article>
<article class="ops-card"><div class="ops-small">ACTIVE DEPLOYMENT</div><h3 id="opsActiveName">FIRST FLIGHT</h3><div class="ops-value" id="opsMissionProgress">0 / 10</div><div class="ops-track"><span id="opsMissionBar"></span></div><p id="opsMissionText">Choose a campaign operation below.</p><div class="ops-small" id="opsMissionReward">REWARD: 80 FLEET CREDITS</div></article>
</div>
<div class="ops-kicker" style="margin-top:22px">SIX-OPERATION CAMPAIGN</div><div class="ops-missions" id="opsMissionList"></div>
<div class="ops-grid" style="margin-top:16px">
<article class="ops-card"><div class="ops-small">PILOT DECORATION BAY</div><h3>FIGHTER FINISHES</h3><p>Unlock a new accent identity for the STARFALL command interface.</p><div class="ops-shop" id="opsSkinShop"></div></article>
<article class="ops-card"><div class="ops-small">SERVICE RECORD</div><h3>MEDALS & CITATIONS</h3><p>Career milestones are awarded automatically as you fly.</p><div class="ops-medals" id="opsMedals"></div></article>
<article class="ops-card"><div class="ops-small">TACTICAL DATABASE</div><h3>THREAT INDEX</h3><p>Hostile classes currently tracked by command.</p><div class="ops-medals"><span class="ops-medal">SCOUT · FAST</span><span class="ops-medal">WEAVER · ERRATIC</span><span class="ops-medal">TANK · ARMORED</span><span class="ops-medal">HUNTER · PURSUIT</span><span class="ops-medal">BOMBER · AREA</span><span class="ops-medal">SNIPER · LONG-RANGE</span><span class="ops-medal">GUARDIAN · HEAVY</span><span class="ops-medal">PHANTOM · STEALTH</span><span class="ops-medal">COMMAND SHIP · BOSS</span></div></article>
</div>`;
main.appendChild(section);
const fmt=n=>Math.max(0,Number(n)||0).toLocaleString();
let runWave=1,runScore=0,lastKills=0,runActive=false;
const rubyCall=(name,args,fallback)=>{const engine=window.StarfallRuby,fn=engine&&engine['
function announce(msg){const f=$('achievementFeed');if(f)f.textContent=msg}
function render(){
$('opsCredits').textContent=fmt(data.credits);$('opsTotalKills').textContent=fmt(data.totalKills);$('opsSorties').textContent=fmt(data.sorties);$('opsBestWave').textContent=fmt(data.bestWave);
const dailyDone=rubyCall('daily_complete?',[data.dailyKills,25],()=>data.dailyKills>=25),claimed=data.dailyClaimed===data.dailyDate;
$('opsDailyProgress').textContent=Math.min(25,data.dailyKills)+' / 25';$('opsDailyBar').style.width=Math.min(100,data.dailyKills/25*100)+'%';
$('opsDailyText').textContent=claimed?'Reward claimed. New assignment arrives tomorrow.':dailyDone?'Assignment complete. Claim your 100-credit reward.':'Eliminate 25 hostiles today. Progress carries across sorties.';
$('opsDailyClaim').disabled=!dailyDone||claimed;$('opsDailyClaim').textContent=claimed?'REWARD CLAIMED':'CLAIM 100 CREDITS';
const op=ops[data.active]||ops[0],p=progress(op),done=data.completed.includes(data.active);
$('opsActiveName').textContent=op.name;$('opsMissionProgress').textContent=fmt(p)+' / '+fmt(op.goal);$('opsMissionBar').style.width=(p/op.goal*100)+'%';$('opsMissionText').textContent=done?'Operation complete. Choose another unlocked deployment.':op.desc;$('opsMissionReward').textContent='REWARD: '+op.reward+' FLEET CREDITS';
$('opsMissionList').innerHTML=ops.map((m,i)=>{const locked=i>=data.unlocked&&!data.completed.includes(i),complete=data.completed.includes(i),selected=i===data.active;return '<article class="ops-mission '+(locked?'locked ':'')+(selected?'selected':'')+'"><div class="ops-small">OPERATION '+String(i+1).padStart(2,'0')+' · '+m.zone+'</div><h4>'+m.name+'</h4><p>'+m.desc+'</p><div class="ops-small">'+(complete?'✓ COMPLETED':locked?'🔒 LOCKED':m.reward+' FLEET CREDITS')+'</div><button class="ops-button '+(selected?'active':'')+'" data-op="'+i+'" '+(locked?'disabled':'')+'>'+(complete?'REPLAY':selected?'SELECTED':'DEPLOY')+'</button></article>'}).join('');
$('opsSkinShop').innerHTML=skins.map(s=>{const owned=data.skins.includes(s.id),selected=data.skin===s.id;return '<div class="ops-skin"><span class="ops-swatch" style="--swatch:'+s.color+'"></span><button class="ops-button '+(selected?'active':'')+'" data-skin="'+s.id+'">'+s.name+' · '+(owned?(selected?'EQUIPPED':'EQUIP'):s.cost+' CR')+'</button></div>'}).join('');
const medals=[['FIRST CONTACT',data.totalKills>=1],['SQUADRON ACE',data.totalKills>=50],['SECTOR VETERAN',data.bestWave>=5],['DEEP SPACE LEGEND',data.bestWave>=10],['HIGH SCORER',data.bestScore>=10000]];
$('opsMedals').innerHTML=medals.map(([n,yes])=>'<span class="ops-medal">'+(yes?'★ ':'◇ ')+n+'</span>').join('');
}
function completeMission(i){if(data.completed.includes(i))return;data.completed.push(i);data.unlocked=Math.max(data.unlocked,Math.min(ops.length,i+2));data.credits=rubyCall('credit_total',[data.credits,ops[i].reward],()=>data.credits+ops[i].reward);save();render();announce('CAMPAIGN COMPLETE • '+ops[i].name+' • +'+ops[i].reward+' FLEET CREDITS')}
function claimDaily(){if(data.dailyKills<25||data.dailyClaimed===data.dailyDate)return;data.dailyClaimed=data.dailyDate;data.credits+=100;save();render();announce('DAILY ASSIGNMENT COMPLETE • +100 FLEET CREDITS')}
section.addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(b){const i=Number(b.dataset.op);if(i<data.unlocked||data.completed.includes(i)){data.active=i;save();render();announce('DEPLOYMENT SELECTED • '+ops[i].name)}return}const s=e.target.closest('[data-skin]');if(s){const skin=skins.find(x=>x.id===s.dataset.skin);if(!skin)return;if(!data.skins.includes(skin.id)){if(data.credits<skin.cost){announce('INSUFFICIENT FLEET CREDITS');return}data.credits-=skin.cost;data.skins.push(skin.id)}data.skin=skin.id;document.documentElement.style.setProperty('--ops-accent',skin.color);save();render();announce('FIGHTER FINISH EQUIPPED • '+skin.name)}});
$('opsDailyClaim').addEventListener('click',claimDaily);
function readGame(){const overlay=$('overlay'),playing=overlay&&!overlay.classList.contains('hidden'),paused=$('headline')?.textContent==='MISSION PAUSED',k=Number($('kills')?.textContent)||0,w=Number($('wave')?.textContent)||1,s=Number($('score')?.textContent?.replace(/,/g,''))||0;
if(playing&&runActive&&!paused){runActive=false;data.bestWave=Math.max(data.bestWave,runWave);data.bestScore=Math.max(data.bestScore,runScore);save();render()}
if(!playing){if(!runActive){runActive=true;runWave=1;runScore=0;lastKills=0;data.sorties++;save()}if(k<lastKills)lastKills=0;if(k>lastKills){const d=k-lastKills;data.totalKills+=d;data.dailyKills+=d;lastKills=k;save()}
runWave=Math.max(runWave,w);runScore=Math.max(runScore,s);data.bestWave=Math.max(data.bestWave,w);data.bestScore=Math.max(data.bestScore,s);
const op=ops[data.active];if(op&&!data.completed.includes(data.active)&&rubyCall('mission_complete?',[op.kind,op.goal,data.totalKills,runWave,runScore],()=>progress(op)>=op.goal))completeMission(data.active);
if(data.dailyKills>=25&&data.dailyClaimed!==data.dailyDate)announce('DAILY ASSIGNMENT READY • CLAIM YOUR REWARD');render()}}
const observer=new MutationObserver(readGame);['kills','wave','score','overlay'].forEach(id=>{const el=$(id);if(el)observer.observe(el,{subtree:true,childList:true,characterData:true,attributes:id==='overlay'})});
const start=$('start');if(start)start.addEventListener('click',()=>{if(!runActive&&$('headline')?.textContent!=='MISSION PAUSED'){runActive=true;runWave=1;runScore=0;lastKills=0;data.sorties++;save();render()}},{capture:true});
const selected=skins.find(x=>x.id===data.skin);if(selected)document.documentElement.style.setProperty('--ops-accent',selected.color);
render();readGame();
})();+name];return typeof fn==='function'?fn.apply(engine,args):fallback()};
const progress=op=>rubyCall('mission_progress',[op.kind,op.goal,data.totalKills,runWave,runScore],()=>op.kind==='kills'?Math.min(op.goal,data.totalKills):op.kind==='wave'?Math.min(op.goal,runWave):Math.min(op.goal,runScore));
function announce(msg){const f=$('achievementFeed');if(f)f.textContent=msg}
function render(){
$('opsCredits').textContent=fmt(data.credits);$('opsTotalKills').textContent=fmt(data.totalKills);$('opsSorties').textContent=fmt(data.sorties);$('opsBestWave').textContent=fmt(data.bestWave);
const dailyDone=data.dailyKills>=25,claimed=data.dailyClaimed===data.dailyDate;
$('opsDailyProgress').textContent=Math.min(25,data.dailyKills)+' / 25';$('opsDailyBar').style.width=Math.min(100,data.dailyKills/25*100)+'%';
$('opsDailyText').textContent=claimed?'Reward claimed. New assignment arrives tomorrow.':dailyDone?'Assignment complete. Claim your 100-credit reward.':'Eliminate 25 hostiles today. Progress carries across sorties.';
$('opsDailyClaim').disabled=!dailyDone||claimed;$('opsDailyClaim').textContent=claimed?'REWARD CLAIMED':'CLAIM 100 CREDITS';
const op=ops[data.active]||ops[0],p=progress(op),done=data.completed.includes(data.active);
$('opsActiveName').textContent=op.name;$('opsMissionProgress').textContent=fmt(p)+' / '+fmt(op.goal);$('opsMissionBar').style.width=(p/op.goal*100)+'%';$('opsMissionText').textContent=done?'Operation complete. Choose another unlocked deployment.':op.desc;$('opsMissionReward').textContent='REWARD: '+op.reward+' FLEET CREDITS';
$('opsMissionList').innerHTML=ops.map((m,i)=>{const locked=i>=data.unlocked&&!data.completed.includes(i),complete=data.completed.includes(i),selected=i===data.active;return '<article class="ops-mission '+(locked?'locked ':'')+(selected?'selected':'')+'"><div class="ops-small">OPERATION '+String(i+1).padStart(2,'0')+' · '+m.zone+'</div><h4>'+m.name+'</h4><p>'+m.desc+'</p><div class="ops-small">'+(complete?'✓ COMPLETED':locked?'🔒 LOCKED':m.reward+' FLEET CREDITS')+'</div><button class="ops-button '+(selected?'active':'')+'" data-op="'+i+'" '+(locked?'disabled':'')+'>'+(complete?'REPLAY':selected?'SELECTED':'DEPLOY')+'</button></article>'}).join('');
$('opsSkinShop').innerHTML=skins.map(s=>{const owned=data.skins.includes(s.id),selected=data.skin===s.id;return '<div class="ops-skin"><span class="ops-swatch" style="--swatch:'+s.color+'"></span><button class="ops-button '+(selected?'active':'')+'" data-skin="'+s.id+'">'+s.name+' · '+(owned?(selected?'EQUIPPED':'EQUIP'):s.cost+' CR')+'</button></div>'}).join('');
const medals=[['FIRST CONTACT',data.totalKills>=1],['SQUADRON ACE',data.totalKills>=50],['SECTOR VETERAN',data.bestWave>=5],['DEEP SPACE LEGEND',data.bestWave>=10],['HIGH SCORER',data.bestScore>=10000]];
$('opsMedals').innerHTML=medals.map(([n,yes])=>'<span class="ops-medal">'+(yes?'★ ':'◇ ')+n+'</span>').join('');
}
function completeMission(i){if(data.completed.includes(i))return;data.completed.push(i);data.unlocked=Math.max(data.unlocked,Math.min(ops.length,i+2));data.credits+=ops[i].reward;save();render();announce('CAMPAIGN COMPLETE • '+ops[i].name+' • +'+ops[i].reward+' FLEET CREDITS')}
function claimDaily(){if(data.dailyKills<25||data.dailyClaimed===data.dailyDate)return;data.dailyClaimed=data.dailyDate;data.credits+=100;save();render();announce('DAILY ASSIGNMENT COMPLETE • +100 FLEET CREDITS')}
section.addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(b){const i=Number(b.dataset.op);if(i<data.unlocked||data.completed.includes(i)){data.active=i;save();render();announce('DEPLOYMENT SELECTED • '+ops[i].name)}return}const s=e.target.closest('[data-skin]');if(s){const skin=skins.find(x=>x.id===s.dataset.skin);if(!skin)return;if(!data.skins.includes(skin.id)){if(data.credits<skin.cost){announce('INSUFFICIENT FLEET CREDITS');return}data.credits-=skin.cost;data.skins.push(skin.id)}data.skin=skin.id;document.documentElement.style.setProperty('--ops-accent',skin.color);save();render();announce('FIGHTER FINISH EQUIPPED • '+skin.name)}});
$('opsDailyClaim').addEventListener('click',claimDaily);
function readGame(){const overlay=$('overlay'),playing=overlay&&!overlay.classList.contains('hidden'),paused=$('headline')?.textContent==='MISSION PAUSED',k=Number($('kills')?.textContent)||0,w=Number($('wave')?.textContent)||1,s=Number($('score')?.textContent?.replace(/,/g,''))||0;
if(playing&&runActive&&!paused){runActive=false;data.bestWave=Math.max(data.bestWave,runWave);data.bestScore=Math.max(data.bestScore,runScore);save();render()}
if(!playing){if(!runActive){runActive=true;runWave=1;runScore=0;lastKills=0;data.sorties++;save()}if(k<lastKills)lastKills=0;if(k>lastKills){const d=k-lastKills;data.totalKills+=d;data.dailyKills+=d;lastKills=k;save()}
runWave=Math.max(runWave,w);runScore=Math.max(runScore,s);data.bestWave=Math.max(data.bestWave,w);data.bestScore=Math.max(data.bestScore,s);
const op=ops[data.active];if(op&&!data.completed.includes(data.active)&&progress(op)>=op.goal)completeMission(data.active);
if(data.dailyKills>=25&&data.dailyClaimed!==data.dailyDate)announce('DAILY ASSIGNMENT READY • CLAIM YOUR REWARD');render()}}
const observer=new MutationObserver(readGame);['kills','wave','score','overlay'].forEach(id=>{const el=$(id);if(el)observer.observe(el,{subtree:true,childList:true,characterData:true,attributes:id==='overlay'})});
const start=$('start');if(start)start.addEventListener('click',()=>{if(!runActive&&$('headline')?.textContent!=='MISSION PAUSED'){runActive=true;runWave=1;runScore=0;lastKills=0;data.sorties++;save();render()}},{capture:true});
const selected=skins.find(x=>x.id===data.skin);if(selected)document.documentElement.style.setProperty('--ops-accent',selected.color);
render();readGame();
})();