(() => {
  'use strict';
  const button=document.getElementById('run-diagnostics'),out=document.getElementById('browser-results');
  if(!button||!out)return;
  button.addEventListener('click',()=>{
    const checks=[['JavaScript','Running'],['Secure context',isSecureContext?'Yes':'No'],['Web Crypto SHA-256',globalThis.crypto?.subtle?'Available':'Unavailable'],['SVG',typeof SVGSVGElement!=='undefined'?'Available':'Unavailable'],['Reduced motion',matchMedia('(prefers-reduced-motion: reduce)').matches?'Preferred':'Not requested'],['Viewport',innerWidth+' × '+innerHeight+' px']];
    out.replaceChildren(...checks.map(([name,value])=>{const d=document.createElement('div'),t=document.createElement('dt'),v=document.createElement('dd');t.textContent=name;v.textContent=value;d.append(t,v);return d;}));
  });
})();

// Make this a separate, explicit network request. The browser check stays local.
(() => {
  const button = document.querySelector('#check-headers');
  const status = document.querySelector('#header-status');
  const results = document.querySelector('#header-results');
  if (!button || !status || !results) return;

  const names = [
    'Strict-Transport-Security', 'Content-Security-Policy', 'X-Content-Type-Options',
    'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy'
  ];
  button.addEventListener('click', async () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    results.replaceChildren();
    if (location.protocol !== 'https:' && location.hostname !== '127.0.0.1' && location.hostname !== 'localhost') {
      status.textContent = 'Open the published HTTPS page to check its response headers.';
      return;
    }
    button.setAttribute('aria-disabled', 'true');
    status.textContent = 'Checking this page…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(location.pathname, {
        cache: 'no-store', credentials: 'omit', mode: 'same-origin',
        redirect: 'error', signal: controller.signal
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
        throw new Error('Unexpected response');
      }
      let count = 0;
      for (const name of names) {
        const value = response.headers.get(name)?.trim();
        const term = document.createElement('dt');
        const description = document.createElement('dd');
        term.textContent = name;
        description.textContent = value || 'Not observed';
        results.append(term, description);
        if (value) count++;
      }
      status.textContent = count + ' of ' + names.length + ' headers observed on ' + location.host +
        ' at ' + new Date().toLocaleTimeString() + '. Review the values below.';
    } catch {
      status.textContent = 'Check unavailable. No result recorded. Check your connection and try again.';
    } finally {
      clearTimeout(timer);
      button.removeAttribute('aria-disabled');
    }
  });
})();
