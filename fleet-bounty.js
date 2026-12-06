(()=>{'use strict';
const $=id=>document.getElementById(id),STORE='starfallBountyV1',CAREER='starfallExpansionV1';
const jobs=[
 {name:'INTERCEPTOR HUNT',kind:'kills',goal:18,reward:75,brief:'Eliminate 18 hostiles in one sortie.'},
 {name:'SECTOR BREAKTHROUGH',kind:'wave',goal:4,reward:90,brief:'Reach sector 4 in one sortie.'},
 {name:'HIGH-SCORE RUN',kind:'score',goal:2800,reward:100,brief:'Earn 2,800 points in one sortie.'}
];
const date=()=>new Date().toISOString().slice(0,10);
let state;try{state={...{date:date(),claimed:false},...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch{state={date:date(),claimed:false}}
if(state.date!==date())state={date:date(),claimed:false};
const job=jobs[Math.floor(new Date(date()).getTime()/86400000)%jobs.length];
let active=false,startKills=0,startScore=0,done=false,lastProgress=-1;
function save(){try{localStorage.setItem(STORE,JSON.stringify(state))}catch{}}
function current(){const overlay=$('overlay'),inGame=overlay&&overlay.classList.contains('hidden');return inGame}
function num(id){return Number(($ (id)?.textContent||'').replace(/,/g,''))||0}
function progress(){if(job.kind==='kills')return Math.max(0,num('kills')-startKills);if(job.kind==='wave')return num('wave');return Math.max(0,num('score')-startScore)}
function announce(s){const el=$('achievementFeed');if(el)el.textContent=s}
function award(){if(done||state.claimed)return;done=true;state.claimed=true;save();let credits=0;try{const d=JSON.parse(localStorage.getItem(CAREER)||'{}');d.credits=(Number(d.credits)||0)+job.reward;localStorage.setItem(CAREER,JSON.stringify(d));credits=d.credits}catch{}const out=$('opsCredits');if(out&&credits)out.textContent=credits.toLocaleString();announce('FLEET BOUNTY COMPLETE • '+job.name+' • +'+job.reward+' CREDITS');render()}
function render(){const p=Math.min(job.goal,progress());$('bountyProgress').textContent=p+' / '+job.goal;$('bountyBar').style.width=(p/job.goal*100)+'%';$('bountyState').textContent=state.claimed?'BOUNTY CLAIMED TODAY':done?'BOUNTY COMPLETE':active?'SORTIE IN PROGRESS':'READY FOR DEPLOYMENT';$('bountyClaim').textContent=state.claimed?'DAILY BOUNTY CLAIMED':'REWARD: '+job.reward+' FLEET CREDITS';$('bountyClaim').disabled=true}
function init(){const anchor=$('tacticalConsole')||document.querySelector('.flight-controls');if(!anchor||$('fleetBounty'))return;const panel=document.createElement('section');panel.className='fleet-bounty';panel.id='fleetBounty';panel.innerHTML='<div class="bounty-top"><div><span class="bounty-kicker">FLEET CONTRACT OFFICE · DAILY</span><h2>DAILY BOUNTY</h2></div><span class="bounty-reward">✦ '+job.reward+' CR</span></div><h3>'+job.name+'</h3><p>'+job.brief+'</p><div class="bounty-track"><span id="bountyBar"></span></div><div class="bounty-foot"><strong id="bountyProgress">0 / '+job.goal+'</strong><span id="bountyState">READY FOR DEPLOYMENT</span></div><button id="bountyClaim" disabled>REWARD: '+job.reward+' FLEET CREDITS</button>';anchor.insertAdjacentElement('afterend',panel);
 const observer=new MutationObserver(tick);['kills','wave','score','overlay'].forEach(id=>{const el=$(id);if(el)observer.observe(el,{subtree:true,childList:true,characterData:true,attributes:id==='overlay'})});
 function tick(){const playing=current();if(playing&&!active){active=true;startKills=num('kills');startScore=num('score');done=false;lastProgress=-1}
 if(!playing&&active){active=false;render()}
 if(active&&!done&&!state.claimed){const p=progress();if(p!==lastProgress){lastProgress=p;render()}if(p>=job.goal)award()}
 }
 render();tick();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();