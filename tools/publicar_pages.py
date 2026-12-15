"""Publica main y una revisión en la rama pages sin cambiar el checkout."""
import argparse
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]


def git(*args, data=None, env=None):
    return subprocess.check_output(['git', *args], cwd=ROOT, input=data, env=env).strip().decode()


def assemble(stable, candidate, directory):
    # El índice temporal conserva los objetos originales sin duplicar las fuentes.
    env = dict(os.environ, GIT_INDEX_FILE=str(Path(directory) / 'index'))
    git('read-tree', stable, env=env)
    if git('ls-files', 'pruebas', env=env):
        raise SystemExit('main ya contiene pruebas/. Revisa la ruta antes de publicar.')
    git('read-tree', '--prefix=pruebas/', candidate, env=env)

    def put(path, content):
        blob = git('hash-object', '-w', '--stdin', data=content)
        git('update-index', '--add', '--cacheinfo', '100644', blob, path, env=env)

    put('.nojekyll', b'')
    for path in ('index.html', 'laboratorio-atomico/index.html', 'laboratorio-enlaces/index.html'):
        source = git('show', candidate + ':' + path)
        if '<title>' not in source:
            raise SystemExit('Falta el título en ' + path)
        source = source.replace('<title>', '<meta name="robots" content="noindex,nofollow"><title>Pruebas · ', 1)
        if path == 'index.html':
            source = source.replace('<body>', '<body><div style="background:#ffe5a0;color:#422800;text-align:center;padding:8px;font:600 14px system-ui">PRUEBAS · Usa solo datos ficticios</div>', 1)
        put('pruebas/' + path, source.encode())
    return git('write-tree', env=env)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('rama', help='Rama remota de confianza para pruebas')
    parser.add_argument('--publicar', action='store_true', help='Actualizar origin/pages')
    args = parser.parse_args()
    git('check-ref-format', 'refs/heads/' + args.rama)
    if args.rama == 'pages':
        parser.error('pages es el destino de publicación')
    refs = dict((line.split()[1], line.split()[0]) for line in git('ls-remote','--heads','origin').splitlines())
    previous = refs.get('refs/heads/pages')
    stable = refs['refs/heads/main']
    candidate = refs['refs/heads/' + args.rama]
    git('fetch','--no-tags','origin', *sorted({stable,candidate,previous} - {None}))
    with TemporaryDirectory() as directory:
        tree = assemble(stable, candidate, directory)
    print(f'Producción {stable[:8]} · Pruebas {candidate[:8]} · Árbol {tree}')
    if not args.publicar:
        return
    if previous and git('rev-parse', previous + '^{tree}') == tree:
        print('Sin cambios')
        return
    parent = ['-p', previous] if previous else []
    commit = git('commit-tree', tree, *parent, '-m', f'Pages · main {stable[:8]} y pruebas {candidate[:8]}')
    git('push','origin',commit + ':refs/heads/pages')


if __name__ == '__main__':
    main()
