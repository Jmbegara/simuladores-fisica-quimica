"""Genera un HTML autónomo desde los archivos fuente, sin dependencias externas."""
from pathlib import Path
import re, base64
root=Path(__file__).resolve().parents[1]
s=(root/'index.html').read_text()
s=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',s)
s=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(root/m[1]).read_text()+'\n</script>',s)
logo='data:image/svg+xml;base64,'+base64.b64encode((root/'assets/logo.svg').read_bytes()).decode()
s=s.replace('assets/logo.svg',logo)
(root/'Laboratorio_atomico_5_5_portatil.html').write_text(s)
