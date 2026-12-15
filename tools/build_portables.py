"""Empaqueta las entradas web sin mantener una segunda implementación."""
import argparse
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def build(name, check=False):
    folder = ROOT / ('laboratorio-' + name)
    page = (folder / 'index.html').read_text(encoding='utf-8')
    version = re.search(r'<title>.*? (\d+\.\d+) ·', page)[1].replace('.', '_')
    target = folder / f'Laboratorio_{name}_{version}_portatil.html'

    def inline(match):
        source = (folder / match[1]).read_text(encoding='utf-8')
        if match[1].endswith('modo-aula.js'):
            license_text = (ROOT / 'modo-aula/LICENSE').read_text(encoding='utf-8')
            source = '/*\n' + license_text + '*/\n' + source
        return '<script>\n' + source + '\n</script>'

    page = re.sub(r'<link rel="stylesheet" href="([^"]+)">',
                  lambda m: '<style>' + (folder / m[1]).read_text(encoding='utf-8') + '</style>', page)
    page = re.sub(r'<script src="([^"]+)"></script>', inline, page)
    if 'assets/logo.svg' in page:
        logo = base64.b64encode((folder / 'assets/logo.svg').read_bytes()).decode()
        page = page.replace('assets/logo.svg', 'data:image/svg+xml;base64,' + logo)
    if check:
        if not target.exists() or target.read_bytes() != page.encode():
            raise SystemExit(f'Vuelve a generar {target.name}')
    else:
        target.write_bytes(page.encode())
    print(target.name)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    for lab in ('atomico', 'enlaces'):
        build(lab, args.check)
