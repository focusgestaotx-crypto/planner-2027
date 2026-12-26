#!/usr/bin/env python3
"""Recalcula a Content-Security-Policy do app: só roda o código que está no próprio arquivo
(cada <script> embutido entra pela impressão digital sha256) e só conversa com o Supabase do Wendel.
Rode depois de qualquer mudança em index.html:  python3 build_csp.py index.html"""
import base64, hashlib, re, sys

SUPA = "https://xwfiqkiorhoioottozil.supabase.co"
caminho = sys.argv[1] if len(sys.argv) > 1 else "index.html"
html = open(caminho, encoding="utf-8").read()

hashes = []
for m in re.finditer(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", html, re.S):
    d = base64.b64encode(hashlib.sha256(m.group(1).encode("utf-8")).digest()).decode()
    hashes.append(f"'sha256-{d}'")

csp = "; ".join([
    "default-src 'self'",
    "script-src 'self' " + " ".join(hashes),
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    f"img-src 'self' data: blob: {SUPA} https://image.tmdb.org https://covers.openlibrary.org https://archive.org https://*.archive.org https://books.google.com https://books.googleusercontent.com",
    f"connect-src 'self' {SUPA} wss://xwfiqkiorhoioottozil.supabase.co",
    "worker-src 'self'",
    "manifest-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "upgrade-insecure-requests",
])
novo, n = re.subn(r'<meta http-equiv="Content-Security-Policy" content="[^"]*">',
                  f'<meta http-equiv="Content-Security-Policy" content="{csp}">', html, count=1)
assert n == 1, "meta CSP não encontrada"
open(caminho, "w", encoding="utf-8").write(novo)
print(f"CSP ok: {len(hashes)} scripts embutidos")
