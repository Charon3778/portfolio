(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  function shiftLetter(letter, shift) {
    const base = letter.charCodeAt(0) < 97 ? 65 : 97;
    return String.fromCharCode(base + ((letter.charCodeAt(0) - base + shift) % 26 + 26) % 26);
  }
  if ($('vig-mode')) {
    const update = () => {
      const key = $('vig-key').value.trim();
      const valid = /^[A-Za-z]{1,32}$/.test(key);
      $('vig-error').textContent = valid ? '' : 'Enter a keyword containing 1–32 letters A–Z.';
      $('vig-reverse').disabled = !valid;
      if (!valid) {
        $('vig-result').textContent = '';
        $('vig-steps').textContent = 'Waiting for a valid keyword.';
        return;
      }
      const shifts = [...key.toUpperCase()].map(c => c.charCodeAt(0) - 65);
      const direction = $('vig-mode').value === 'decode' ? -1 : 1;
      let i = 0;
      const steps = [];
      $('vig-result').textContent = $('vig-message').value.slice(0, 256).replace(/[A-Za-z]/g, ch => {
        const k = shifts[i++ % shifts.length];
        const result = shiftLetter(ch, direction * k);
        if (steps.length < 12) steps.push(ch + ' ' + (direction === 1 ? '+' : '−') + k + ' → ' + result);
        return result;
      });
      $('vig-steps').textContent = 'KEY SHIFTS: ' + shifts.join(', ') + '\n\nFIRST 12 LETTER OPERATIONS\n' + steps.join(' | ');
    };
    ['vig-key','vig-message'].forEach(id => $(id).addEventListener('input', update));
    $('vig-mode').addEventListener('change', update);
    $('vig-reverse').addEventListener('click', () => {
      $('vig-message').value = $('vig-result').textContent;
      $('vig-mode').value = $('vig-mode').value === 'encode' ? 'decode' : 'encode';
      update();
    });
    $('vig-reset').addEventListener('click', () => {
      $('vig-message').value = 'ATTACK AT DAWN';
      $('vig-key').value = 'LEMON';
      $('vig-mode').value = 'encode';
      update();
    });
    update();
  }
  if ($('signal-key')) {
    const update = () => {
      const key = Number($('signal-key').value);
      const decoded = $('signal-text').textContent.replace(/[A-Za-z]/g, ch => shiftLetter(ch, -key));
      const solved = decoded === 'Knowledge is power.';
      $('signal-key-value').textContent = key;
      $('signal-result').textContent = decoded;
      $('signal-status').textContent = solved ? '[ TRANSMISSION SUCCESSFULLY DECODED ]' : '[ AWAITING CORRECT KEY ]';
      $('signal-status').classList.toggle('decoded', solved);
      $('signal-reward').hidden = !solved;
    };
    $('signal-key').addEventListener('input', update);
    $('signal-reset').addEventListener('click', () => { $('signal-key').value = '0'; update(); });
    update();
  }
})();
