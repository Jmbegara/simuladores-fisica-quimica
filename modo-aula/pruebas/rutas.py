"""Las tarjetas y redirecciones deben apuntar a archivos, también desde file://."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin

root = Path(__file__).resolve().parents[2]


class Links(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.destinations = []
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == 'a' and 'download' not in values:
            self.destinations.append(values['href'])
        if tag == 'meta' and values.get('http-equiv') == 'refresh':
            self.destinations.append(values['content'].split('url=')[1])


cards = Links(root / 'index.html').destinations
assert len(cards) == 2
for lab in ('atomico','enlaces'):
    file = root / ('laboratorio-' + lab) / 'index.html'
    target = './' + file.relative_to(root).as_posix()
    assert file.is_file() and target in cards
    legacy, = root.glob('Laboratorio_' + lab + '_*_portatil.html')
    assert Links(legacy).destinations == [target, target]
    for base in ('file:///C:/Mis%20descargas/portal/', 'https://example.org/repo/pruebas/'):
        assert urljoin(base+'index.html', target) == base + target[2:]
print('OK · tarjetas y enlaces históricos en disco y subruta web')
