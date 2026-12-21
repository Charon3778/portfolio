"""Add public article metadata to scripts/journal.json, run python3 scripts/build_journal.py,
then commit the article, metadata and generated pages together. No runtime dependency."""
from pathlib import Path
from datetime import date
from html import escape
import json, re

root = Path(__file__).resolve().parents[1]
pages = root / "pages"
source = (pages / "journal.html").read_text(encoding="utf8")
head = source.split("<!-- journal:start -->")[0]
tail = source[source.index('<div class="lab-bottom">'):]
entries = json.loads((root / "scripts/journal.json").read_text(encoding="utf8"))
entries.sort(key=lambda e: date.fromisoformat(e["date"]), reverse=True)
by_file = {e["file"]: e for e in entries}
if len(by_file) != len(entries) or not all(re.fullmatch(r'[\w-]+\.html', f) for f in by_file):
    raise ValueError("Check article paths and duplicate entries")
featured = ["infrastructure-and-recovery.html", "ethernet-link-speed.html", "technical-lab.html"]
size = 10
count = (len(entries)+size-1)//size
months = {}
for entry in entries:
    months.setdefault(entry["date"][:7], []).append(entry)

def filename(n):
    return "journal.html" if n == 1 else f"journal-{n}.html"

def save(name, title, body):
    start = head.replace("<title>Engineering Journal", "<title>"+title)
    (pages/name).write_text(start+"<!-- journal:start -->\n"+body+"\n<!-- journal:end -->\n"+tail, encoding="utf8")

def card(entry, compact=False):
    e = {k: escape(v) for k,v in entry.items()}
    stamp = date.fromisoformat(e["date"]).strftime("%b %d, %Y").upper()
    if compact:
        return f'''<a class="journal-entry" href="journal/{e['file']}"><span class="eyebrow">{e['topic']}</span><strong>{e['title']} ↗</strong></a>'''
    return f'''<a class="journal-entry" href="journal/{e['file']}">
    <span class="eyebrow">{stamp} // {e['topic']}</span>
    <h2>{e['title']}</h2><p>{e['summary']}</p><span class="journal-read">{e['label']}</span>
  </a>'''

def month_name(key):
    return date.fromisoformat(key+"-01").strftime("%B %Y")

for n in range(1,count+1):
    parts = []
    if n == 1:
        parts += ['<h2 class="eyebrow">02 // Featured entries</h2><div class="highlights">',
                  *(card(by_file[f], True) for f in featured), '</div>']
    heading = "Recent entries" if n == 1 else "Earlier entries"
    parts.append(f'<div class="journal-tools"><h2>{heading}</h2><a href="journal-archive.html">Search &amp; browse archive →</a></div>')
    parts.append('<section class="journal-list" aria-label="Journal entries">')
    parts.extend(card(e) for e in entries[(n-1)*size:n*size])
    parts.append('</section><nav class="journal-tools" aria-label="Journal pagination">')
    if n > 1:
        parts.append(f'<a href="{filename(n-1)}" rel="prev">← Newer entries</a>')
    parts.append(f'<span>Page {n} of {count}</span>')
    if n < count:
        parts.append(f'<a href="{filename(n+1)}" rel="next">Older entries →</a>')
    parts.append('</nav>')
    save(filename(n), "Engineering Journal" if n==1 else f"Engineering Journal · Page {n}", "\n".join(parts))

parts = ['''<div class="journal-tools"><h2>Journal archive</h2><a href="journal.html">← Recent entries</a></div>
<form class="journal-tools" id="filters" hidden>
<input type="search" aria-label="Search journal" placeholder="Search titles and summaries">
<select aria-label="Filter by topic"><option value="">All topics</option>''']
for topic in sorted({e['topic'] for e in entries}):
    parts.append(f'<option>{escape(topic)}</option>')
parts.append('</select><button type="reset">Clear</button></form><p role="status"></p>')
parts.append('<nav aria-label="Months" class="months">')
for key,group in months.items():
    parts.append(f'<a href="#m{key}">{month_name(key)} ({len(group)})</a>')
parts.append('</nav>')
for key, group in months.items():
    parts.append(f'<section class="month" id="m{key}"><h2>{month_name(key)}</h2>')
    for e in group:
        parts.append(f'''<a class="record" href="journal/{e['file']}" data-summary="{escape(e['summary'])}">
        <time datetime="{e['date']}">{e['date'][-2:]}</time><strong>{escape(e['title'])}</strong><small>{escape(e['topic'])}</small></a>''')
    parts.append('</section>')
parts.append('''<script>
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
</script>''')
save("journal-archive.html", "Journal Archive", "\n".join(parts))
