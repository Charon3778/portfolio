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
featured = ["the-second-set-of-instructions.html", "how-long-is-the-trip.html", "technical-lab.html"]
size = 10
count = (len(entries)+size-1)//size
months = {}
for entry in entries:
    months.setdefault(entry["date"][:7], []).append(entry)

def filename(n):
    return "journal.html" if n == 1 else f"journal-{n}.html"

def save(name, title, body):
    target = pages / name
    # Keep each existing index page's distinct SEO metadata when regenerating its listing.
    if target.exists():
        previous = target.read_text(encoding="utf8")
        start = previous.split("<!-- journal:start -->")[0]
    else:
        start = head.replace("<title>Engineering Journal", "<title>"+title)
        url = "https://www.joshuashollenberger.com/pages/" + name
        page_title = title + " | Joshua Shollenberger"
        description = "Browse earlier engineering journal entries by Joshua Shollenberger."
        start = start.replace("https://www.joshuashollenberger.com/pages/journal.html", url)
        start = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*(">)',
                       lambda m: m[1] + escape(description) + m[2], start)
        start = re.sub(r'(<meta property="og:title" content=")[^"]*(">)',
                       lambda m: m[1] + escape(page_title) + m[2], start)
        def update_schema(match):
            data = json.loads(match[1])
            data.update(url=url, name=page_title, description=description)
            return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + '</script>'
        start = re.sub(r'<script type="application/ld\+json">(.*?)</script>', update_schema, start)
    # The latest index is also the template for future pages. Keep the interactive
    # reader on the latest index only and leave the archive as standard HTML.
    reader = '  <script defer src="../js/coded-journal.js"></script>\n'
    start = start.replace(reader, "")
    if name == filename(1):
        start = start.replace("</head>", reader + "</head>", 1)
    target.write_text(start+"<!-- journal:start -->\n"+body+"\n<!-- journal:end -->\n"+tail, encoding="utf8")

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
<form role="search" aria-label="Journal archive" class="journal-tools" id="filters" hidden>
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
        <time datetime="{e['date']}">{e['date'][-2:]}</time> <strong>{escape(e['title'])}</strong> <small>{escape(e['topic'])}</small></a>''')
    parts.append('</section>')
parts.append('''<script defer src="../js/journal-archive.js"></script>''')
save("journal-archive.html", "Journal Archive", "\n".join(parts))
