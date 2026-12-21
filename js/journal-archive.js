
(() => {
  const form = document.querySelector('#filters');
  const [search, topic] = form.elements;
  const groups = document.querySelectorAll('.month');
  const links = document.querySelectorAll('.months a');
  function filter() {
    const term = search.value.trim().toLowerCase();
    let matches = 0;
    groups.forEach((group, i) => {
      let total = 0;
      for (const row of group.querySelectorAll('.record')) {
        const tag = row.querySelector('small').textContent;
        const text = row.textContent + ' ' + row.dataset.summary;
        row.hidden = (topic.value && tag !== topic.value) || !text.toLowerCase().includes(term);
        if (!row.hidden) total++;
      }
      group.hidden = links[i].hidden = !total;
      links[i].textContent = group.querySelector('h2').textContent + ' (' + total + ')';
      matches += total;
    });
    document.querySelector('[role=status]').textContent = matches ?
      matches + (matches === 1 ? ' entry' : ' entries') : 'No matches. Clear filters to see all entries.';
  }
  form.hidden = false;
  form.oninput = filter;
  form.onsubmit = event => event.preventDefault();
  form.onreset = () => requestAnimationFrame(filter);
  window.addEventListener('pageshow', filter);
  filter();
})();
