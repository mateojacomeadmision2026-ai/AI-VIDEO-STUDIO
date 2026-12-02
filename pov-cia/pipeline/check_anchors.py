"""Check that every anchor in src/shots.ts exists in src/timeline.json."""
import re, json, unicodedata, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tl = json.load(open(os.path.join(ROOT, 'src', 'timeline.json')))
ids = {l['id']: i for i, l in enumerate(tl['lines'])}
def norm(w):
    w = unicodedata.normalize('NFD', w.lower()); w = ''.join(c for c in w if unicodedata.category(c) != 'Mn'); return re.sub(r'[^a-z0-9ñ]', '', w)
src = open(os.path.join(ROOT, 'src', 'shots.ts')).read()
anchors = re.findall(r"(?:at|start|to|until):\s*'([^']+)'", src)
bad = 0
for a in anchors:
    body = re.match(r'^([^+\-]+?)([+-]\d+(?:\.\d+)?)?$', a).group(1).rstrip('$')
    lid, _, ws = body.partition(':')
    if lid not in ids: print('BAD line', a); bad += 1; continue
    if ws:
        w, _, occ = ws.partition('#')
        if len([x for x in tl['words'] if x['line'] == ids[lid] and norm(x['w']) == norm(w)]) < int(occ or 1): print('BAD word', a); bad += 1
print(len(anchors), 'anchors,', bad, 'bad'); sys.exit(1 if bad else 0)
