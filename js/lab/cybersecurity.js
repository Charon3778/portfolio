(() => {'use strict';const $=id=>document.getElementById(id);async function digest(value){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');}$('hash').addEventListener('click',async()=>{const out=$('hash-results');if(!globalThis.crypto?.subtle){out.textContent='[ERROR] Web Crypto requires HTTPS or localhost.';return;}$('hash').disabled=true;try{const [a,b]=await Promise.all([digest($('message-a').value),digest($('message-b').value)]);out.textContent='MESSAGE A\n'+a+'\n\nMESSAGE B\n'+b+'\n\n['+(a===b?'MATCH':'DIFFERENT')+'] '+(a===b?'The digests match.':'The digests differ. Even small changes can produce very different digests.');}catch{out.textContent='[ERROR] Unable to calculate digest.';}finally{$('hash').disabled=false;}});
})();

// Classical Caesar substitution, deliberately limited to ASCII letters.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  function shiftText(value, key) {
    return value.replace(/[A-Za-z]/g, letter => {
      const base = letter.charCodeAt(0) >= 97 ? 97 : 65;
      return String.fromCharCode(base + ((letter.charCodeAt(0) - base + key) % 26 + 26) % 26);
    });
  }
  function updateCipher() {
    const key = Number($('cipher-key').value);
    const decode = $('cipher-mode').value === 'decode';
    const shift = decode ? -key : key;
    $('cipher-key-value').textContent = key;
    $('cipher-result').textContent = shiftText($('cipher-message').value.slice(0, 256), shift);
    $('cipher-shifted').textContent = shiftText('ABCDEFGHIJKLMNOPQRSTUVWXYZ', shift);
    $('cipher-explanation').textContent = (decode ? 'Decode: (letter index − key + 26) mod 26' : 'Encode: (letter index + key) mod 26') +
      '\nExample: A → ' + shiftText('A', shift) + ' | Z → ' + shiftText('Z', shift);
  }
  $('cipher-mode').addEventListener('change', updateCipher);
  ['cipher-key', 'cipher-message'].forEach(id => $(id).addEventListener('input', updateCipher));
  $('cipher-reverse').addEventListener('click', () => {
    $('cipher-message').value = $('cipher-result').textContent;
    $('cipher-mode').value = $('cipher-mode').value === 'encode' ? 'decode' : 'encode';
    updateCipher();
  });
  $('cipher-reset').addEventListener('click', () => {
    $('cipher-mode').value = 'encode';
    $('cipher-key').value = '3';
    $('cipher-message').value = 'Beyond the Hearth';
    updateCipher();
  });
  updateCipher();
})();
