"""Append a content hash to case-study media URLs in hand-built pages (covers and hover clips)."""
import hashlib, re, sys
root = sys.argv[1] if len(sys.argv) > 1 else '.'
for page in ['case-studies/index.html', 'index.html']:
    p = f'{root}/{page}'; t = open(p).read()
    def sub(m):
        url = m.group(2)
        try: h = hashlib.md5(open(root + url, 'rb').read()).hexdigest()[:8]
        except OSError: return m.group(0)
        return f'{m.group(1)}{url}?v={h}"'
    t2 = re.sub(r'((?:src|data-src)=")(/assets/images/case-studies/[^"?]+\.(?:webp|mp4))(?:\?v=[0-9a-f]+)?"', sub, t)
    open(p, 'w').write(t2); print(page, t2 != t)
