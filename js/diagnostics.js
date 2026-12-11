(() => {
  'use strict';
  const button=document.getElementById('run-diagnostics'),out=document.getElementById('browser-results');
  if(!button||!out)return;
  button.addEventListener('click',()=>{
    const checks=[['JavaScript','Running'],['Secure context',isSecureContext?'Yes':'No'],['Web Crypto SHA-256',globalThis.crypto?.subtle?'Available':'Unavailable'],['SVG',typeof SVGSVGElement!=='undefined'?'Available':'Unavailable'],['Reduced motion',matchMedia('(prefers-reduced-motion: reduce)').matches?'Preferred':'Not requested'],['Viewport',innerWidth+' × '+innerHeight+' px']];
    out.replaceChildren(...checks.map(([name,value])=>{const d=document.createElement('div'),t=document.createElement('dt'),v=document.createElement('dd');t.textContent=name;v.textContent=value;d.append(t,v);return d;}));
  });
})();
