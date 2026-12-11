(() => {'use strict';const $=id=>document.getElementById(id);
function convert(){const b=Number($('base').value),raw=$('number').value.trim(),pattern=b===2?/^[01]+$/:b===16?/^[0-9a-f]+$/i:/^\d+$/,n=pattern.test(raw)?parseInt(raw,b):NaN;const out=$('number-results');out.replaceChildren();if(!Number.isSafeInteger(n)||n<0||n>0xffffffff){$('number-error').textContent='Enter a valid unsigned 32-bit integer in the selected base.';return;}$('number-error').textContent='';for(const [k,v] of [['Decimal',n.toString(10)],['Binary',n.toString(2)],['Hexadecimal',n.toString(16).toUpperCase()]]){const d=document.createElement('div'),t=document.createElement('dt'),z=document.createElement('dd');t.textContent=k;z.textContent=v;d.append(t,z);out.append(d);}}
$('convert').addEventListener('click',convert);convert();
function evalGate(g,a,b){switch(g){case'AND':return a&b;case'OR':return a|b;case'XOR':return a^b;case'NAND':return 1-(a&b);case'NOR':return 1-(a|b);case'XNOR':return 1-(a^b);case'NOT':return 1-a;default:return 0;}}
function update(){const g=$('gate').value,a=Number($('input-a').checked),b=Number($('input-b').checked);$('input-b').disabled=g==='NOT';$('a-value').textContent=a;$('b-value').textContent=g==='NOT'?'—':b;$('gate-name').textContent=g;$('gate-output').textContent=evalGate(g,a,b);const table=$('truth-table');table.replaceChildren();for(const x of [0,1])for(const y of g==='NOT'?[0]:[0,1]){const tr=document.createElement('tr');if(x===a&&(g==='NOT'||y===b))tr.className='current';for(const v of [x,g==='NOT'?'—':y,evalGate(g,x,y)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}table.append(tr);}}
['gate','input-a','input-b'].forEach(id=>$(id).addEventListener('change',update));update();
})();

// Digital arithmetic: signal values and truth tables share the same gate logic.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  function add(a, b, cin = 0) {
    const partial = a ^ b;
    return { sum: partial ^ cin, carry: (a & b) | (partial & cin) };
  }
  function updateAdder() {
    const full = $('adder-mode').value === 'full';
    const a = Number($('adder-a').checked), b = Number($('adder-b').checked);
    const cin = full ? Number($('adder-in').checked) : 0;
    const {sum, carry} = add(a, b, cin);
    $('adder-in').disabled = !full;
    $('carry-control').hidden = !full;
    $('carry-signal').hidden = !full;
    $('adder-in-heading').hidden = !full;
    $('adder-name').textContent = full ? 'FULL ADDER' : 'HALF ADDER';
    $('adder-gates').textContent = full ? '2 XOR + 2 AND + OR' : 'XOR + AND';
    for (const [id, val] of [['adder-a-value', a], ['adder-b-value', b], ['adder-in-value', cin], ['adder-sum', sum], ['adder-carry', carry]]) {
      $(id).textContent = val;
      $(id).classList.toggle('signal-high', val === 1);
    }
    $('adder-calculation').textContent =
      (full ? 'Sum = (A XOR B) XOR Carry In\nCarry Out = (A AND B) OR ((A XOR B) AND Carry In)' : 'Sum = A XOR B\nCarry Out = A AND B') +
      '\n\n' + a + ' + ' + b + (full ? ' + ' + cin : '') + ' = ' + carry + sum + ' (binary) = ' + (2 * carry + sum) + ' (decimal)';
    const table = $('adder-truth');
    table.replaceChildren();
    for (const x of [0, 1]) for (const y of [0, 1]) for (const z of full ? [0, 1] : [0]) {
      const tr = document.createElement('tr');
      const result = add(x, y, z);
      if (x === a && y === b && z === cin) tr.className = 'current';
      for (const value of [x, y, ...(full ? [z] : []), result.sum, result.carry]) {
        const td = document.createElement('td');
        td.textContent = value;
        tr.append(td);
      }
      table.append(tr);
    }
  }
  ['adder-mode', 'adder-a', 'adder-b', 'adder-in'].forEach(id => $(id).addEventListener('change', updateAdder));
  updateAdder();
})();
