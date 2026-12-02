"""Resolve anchors to seconds: python3 pipeline/t.py c01_03:domingo c05_02+1"""
import re, json, sys, unicodedata, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tl = json.load(open(os.path.join(ROOT, 'src', 'timeline.json')))
ids = {l['id']: i for i, l in enumerate(tl['lines'])}
def norm(w):
    w = unicodedata.normalize('NFD', w.lower()); w = ''.join(c for c in w if unicodedata.category(c) != 'Mn'); return re.sub(r'[^a-z0-9ñ]', '', w)
def at(a):
    m = re.match(r'^([^+\-]+?)([+-]\d+(?:\.\d+)?)?$', a); off = float(m.group(2) or 0); body = m.group(1)
    lid, _, ws = body.partition(':'); li = ids[lid]
    if not ws: return tl['lines'][li]['start'] + off
    w, _, occ = ws.partition('#')
    return [x for x in tl['words'] if x['line'] == li and norm(x['w']) == norm(w)][int(occ or 1) - 1]['start'] + off
print(' '.join(f"{at(a):.2f}" for a in sys.argv[1:]))
