"""Parse guion.md into spoken lines: [{chapter, speaker, text}]. [brackets] are never read."""
import re, json, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def parse(path=os.path.join(ROOT, "guion.md")):
    lines, chap, speaker = [], None, None
    for raw in open(path, encoding="utf-8"):
        s = raw.strip()
        m = re.match(r"^## (?:(\d+)\. )?(.*)", s)
        if m:
            chap = int(m.group(1)) if m.group(1) else 12
            speaker = None
            continue
        if chap is None or not s or s == "---":
            continue
        s = re.sub(r"\[[^\]]*\]", "", s).strip()  # stage directions are not read
        if not s:
            continue
        if s == "**NARRACIÓN:**":
            speaker = "Narrador"; continue
        m = re.match(r"^\*\*([^*]+):\*\*\s*—?(.*)$", s)
        if m:
            who, txt = m.group(1).strip(), m.group(2).strip()
            if txt:
                lines.append({"chapter": chap, "speaker": who, "text": txt})
                speaker = "Narrador" if who != "Narrador" else speaker
                continue
        lines.append({"chapter": chap, "speaker": speaker or "Narrador", "text": s.replace("**", "")})
    # after a character line, plain text paragraphs belong to the narrator
    return lines

if __name__ == "__main__":
    L = parse()
    tot = 0
    for c in sorted(set(l["chapter"] for l in L)):
        n = sum(len(l["text"]) for l in L if l["chapter"] == c); tot += n
        print(f"cap {c:2d}: {n:5d} chars, {sum(1 for l in L if l['chapter']==c)} líneas")
    print("TOTAL", tot)
    if "-v" in sys.argv:
        for l in L: print(l["chapter"], l["speaker"], "|", l["text"])
