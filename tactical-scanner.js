(()=>{'use strict';
const byId=id=>document.getElementById(id);
function init(){
 const controls=document.querySelector('.flight-controls'); if(!controls||byId('tacticalConsole'))return;
 const panel=document.createElement('section');panel.id='tacticalConsole';panel.className='tactical-console';
 panel.innerHTML='<div class="tactical-head"><div><span class="tactical-kicker">FLEET INTELLIGENCE NETWORK</span><h2>TACTICAL SCANNER</h2></div><button type="button" id="tacticalToggle" aria-expanded="false">OPEN SCANNER</button></div><div class="tactical-body" id="tacticalBody" hidden><div class="tactical-grid"><div><small>SECTOR</small><strong id="scanSector">01</strong></div><div><small>HOSTILE CONTACTS</small><strong id="scanHostiles">00</strong></div><div><small>HULL STATUS</small><strong id="scanHull">3 / 3</strong></div><div><small>ELIMINATIONS</small><strong id="scanKills">0</strong></div></div><p id="scanAdvice" aria-live="polite">Scanner ready. Run a tactical scan before deployment.</p><button type="button" class="tactical-run" id="runScan">⌁ RUN TACTICAL SCAN</button><span id="scanStamp" class="scan-stamp">SYSTEM STANDBY</span></div>';
 controls.insertAdjacentElement('afterend',panel);
 const toggle=byId('tacticalToggle'),body=byId('tacticalBody');
 toggle.addEventListener('click',()=>{const open=body.hidden;body.hidden=!open;toggle.textContent=open?'CLOSE SCANNER':'OPEN SCANNER';toggle.setAttribute('aria-expanded',String(open));refresh()});
 function read(id,fallback){const el=byId(id);return el?(el.textContent||'').trim():fallback}
 function refresh(){
  const wave=read('wave','1'),hostiles=read('flightHostiles','00'),lives=read('lives','♥ ♥ ♥'),kills=read('kills','0'),status=read('status','READY');
  byId('scanSector').textContent=String(wave).padStart(2,'0');byId('scanHostiles').textContent=hostiles;byId('scanHull').textContent=lives.replace(/♥/g,'').trim()||lives;byId('scanKills').textContent=kills;
  const count=parseInt(hostiles,10)||0,sector=parseInt(wave,10)||1;
  let advice='Fleet status nominal. Keep moving and collect shield or repair pickups when needed.';
  if(status.toUpperCase().includes('OVER'))advice='MISSION ENDED. Review your score and launch a new operation when ready.';
  else if(count>0)advice=count>=5?'HIGH CONTACT DENSITY. Keep changing direction and prioritize clear firing lanes.':'HOSTILES DETECTED. Maintain movement and use your wingman support.';
  else if(sector>=5)advice='DEEP-SECTOR ALERT. A major hostile encounter may be approaching; preserve your special abilities.';
  byId('scanAdvice').textContent=advice;
 }
 byId('runScan').addEventListener('click',()=>{refresh();const stamp=byId('scanStamp');stamp.textContent='SCAN COMPLETE • '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});panel.classList.remove('scanning');void panel.offsetWidth;panel.classList.add('scanning')});
 const observer=new MutationObserver(refresh);['wave','flightHostiles','lives','kills','status'].forEach(id=>{const el=byId(id);if(el)observer.observe(el,{childList:true,subtree:true,characterData:true})});
 refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();