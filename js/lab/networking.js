(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  function metrics(el, pairs){el.replaceChildren(...pairs.map(([a,b])=>{const d=document.createElement('div'),t=document.createElement('dt'),v=document.createElement('dd');t.textContent=a;v.textContent=b;d.append(t,v);return d;}));}
  const ipString=n=>[24,16,8,0].map(s=>(n>>>s)&255).join('.');
  function calculate(){
    const parts=$('ip').value.trim().split('.'),raw=$('prefix').value,p=Number(raw);
    if(parts.length!==4||parts.some(x=>!/^\d{1,3}$/.test(x)||Number(x)>255)||raw===''||!Number.isInteger(p)||p<0||p>32){$('ip-error').textContent='Enter four octets between 0 and 255 and a prefix between 0 and 32.';$('subnet-results').replaceChildren();return;}
    $('ip-error').textContent='';
    const ip=parts.reduce((a,b)=>((a<<8)|Number(b))>>>0,0), mask=p===0?0:(0xffffffff<<(32-p))>>>0, net=(ip&mask)>>>0, end=(net|~mask)>>>0, count=2**(32-p);
    metrics($('subnet-results'),[['Network',ipString(net)],['Subnet mask',ipString(mask)],['Last address',ipString(end)],['Usable hosts',p>=31?count:count-2],['First usable',ipString(p>=31?net:net+1)],['Last usable',ipString(p>=31?end:end-1)]]);
  }
  $('calculate').addEventListener('click',calculate);calculate();
  let frame=0;
  function update(){cancelAnimationFrame(frame);$('packet').setAttribute('visibility','hidden');const p=$('primary-fail').checked,b=$('backup-fail').checked;$('primary-path').setAttribute('class','route '+(p?'failed':'active'));$('backup-path').setAttribute('class','route '+(b?'failed':p?'active':''));$('network-log').textContent=p&&b?'[DOWN] No route to the server.':p?'[WARN] Primary route unavailable. Backup route selected.':'[OK] Primary route available.';}
  ['primary-fail','backup-fail'].forEach(id=>$(id).addEventListener('change',update));
  $('reset-route').addEventListener('click',()=>{$('primary-fail').checked=$('backup-fail').checked=false;update();});
  $('send').addEventListener('click',()=>{update();const p=$('primary-fail').checked,b=$('backup-fail').checked;if(p&&b){$('network-log').textContent='[DROP] Packet cannot reach the server.';return;}const path=$(p?'backup-path':'primary-path'),packet=$('packet');if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('network-log').textContent='[OK] Packet delivered via '+(p?'backup':'primary')+' route.';return;}packet.setAttribute('visibility','visible');const start=performance.now(),length=path.getTotalLength();function tick(now){const f=Math.min(1,(now-start)/900),point=path.getPointAtLength(f*length);packet.setAttribute('cx',point.x);packet.setAttribute('cy',point.y);if(f<1)frame=requestAnimationFrame(tick);else {$('network-log').textContent='[OK] Packet delivered via '+(p?'backup':'primary')+' route.';packet.setAttribute('visibility','hidden');}}frame=requestAnimationFrame(tick);});
  update();
})();
