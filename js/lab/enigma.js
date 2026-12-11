(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const wiring = ['EKMFLGDQVZNTOWYHXUSPAIBRCJ','AJDKSIRUXBLHWTMCQGZNPYFVOE','BDFHJLCPRTXVZNYEIWGAKMUSQO'];
  const reflector = 'YRUHQSLDPXNGOKMIEBFZCWVJAT';
  const mod = n => (n % 26 + 26) % 26;
  let positions = [0,0,0], cursor = 0, result = '', valid = true;
  const lamps = new Map();
  for (const ch of 'QWERTZUIOASDFGHJKPYXCVBNML') {
    const el = document.createElement('span');
    el.className = 'enigma-lamp';
    el.textContent = ch;
    $('enigma-lamps').append(el);
    lamps.set(ch, el);
  }
  function windows() { return positions.map(n => alphabet[n]).join(''); }
  function show(input = '—', output = '—') {
    ['left','middle','right'].forEach((side,i) => $('window-'+side).textContent = alphabet[positions[i]]);
    $('enigma-in').textContent = input;
    $('enigma-out').textContent = output;
    lamps.forEach((el,ch) => el.classList.toggle('lit', ch === output));
    $('enigma-result').textContent = result;
    const finished = cursor >= $('enigma-message').value.length;
    $('enigma-step').disabled = !valid || finished;
    $('enigma-all').disabled = !valid || finished;
    $('enigma-reverse').disabled = !valid || !finished || !result;
  }
  function reset() {
    const start = $('enigma-start').value.trim().toUpperCase();
    valid = /^[A-Z]{3}$/.test(start);
    $('enigma-error').textContent = valid ? '' : 'Enter exactly three letters (A–Z).';
    positions = valid ? [...start].map(ch => alphabet.indexOf(ch)) : [0,0,0];
    cursor = 0; result = '';
    $('enigma-trace').textContent = valid ? '[READY] Windows '+windows()+' · Select “Step One Letter.”' : '[WAITING] Enter valid starting windows.';
    show();
  }
  function step() {
    if (!valid) return;
    const message = $('enigma-message').value.slice(0,256);
    while(cursor < message.length && !/[A-Za-z]/.test(message[cursor])) result += message[cursor++];
    if(cursor >= message.length) { show(); return; }
    const input = message[cursor++].toUpperCase();
    const before = windows();
    const middleNotch = positions[1] === 4, rightNotch = positions[2] === 21;
    if(middleNotch) positions[0] = mod(positions[0]+1);
    if(middleNotch || rightNotch) positions[1] = mod(positions[1]+1);
    positions[2] = mod(positions[2]+1);
    let n = alphabet.indexOf(input);
    const path = [input];
    for(let i=2;i>=0;i--) {
      n = mod(alphabet.indexOf(wiring[i][mod(n+positions[i])])-positions[i]);
      path.push(alphabet[n]);
    }
    n = alphabet.indexOf(reflector[n]); path.push(alphabet[n]);
    for(let i=0;i<3;i++) {
      n = mod(wiring[i].indexOf(alphabet[mod(n+positions[i])])-positions[i]);
      path.push(alphabet[n]);
    }
    const output = alphabet[n];
    result += output;
    while(cursor < message.length && !/[A-Za-z]/.test(message[cursor])) result += message[cursor++];
    $('enigma-trace').textContent = 'WINDOWS: '+before+' → '+windows()+'\nSIGNAL: INPUT → III → II → I → REFLECTOR → I → II → III\n        '+path.join(' → ')+'\n'+input+' → '+output;
    show(input,output);
  }
  $('enigma-start').addEventListener('input', reset);
  $('enigma-message').addEventListener('input', reset);
  $('enigma-reset').addEventListener('click', reset);
  $('enigma-step').addEventListener('click', step);
  $('enigma-all').addEventListener('click', () => { while(valid && cursor < Math.min(256,$('enigma-message').value.length)) step(); });
  $('enigma-reverse').addEventListener('click', () => { $('enigma-message').value = result; reset(); });
  reset();
})();
