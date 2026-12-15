"""Verifica los controles compartidos y la vuelta a la raíz del portal servido."""
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright

base = argv[1].rstrip('/') + '/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    p = browser.new_page()
    p.set_default_timeout(4500)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    for lab, version in [('atomico','5_7'), ('enlaces','2_7')]:
        for entry in ['index.html', f'Laboratorio_{lab}_{version}_portatil.html']:
            p.goto(base + 'laboratorio-' + lab + '/' + entry)
            for width in [320,390,768,1024,1440]:
                p.set_viewport_size(dict(width=width,height=820))
                assert p.locator('.labControls').count() == 1
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width,lab)
                assert p.locator('.labControls a').is_visible()
            p.get_by_role('button',name='Pantalla completa',exact=True).click()
            p.get_by_role('button',name='Salir de pantalla completa').click()
            p.wait_for_function('!document.fullscreenElement')
            if lab=='atomico':
                p.click('#reset')
                assert p.evaluate('p+n+e')==0
            p.locator('.labControls a').click()
            p.wait_for_url(base+'index.html')
            assert p.locator('.cards a').count()==2
            print('OK',lab,entry)
    assert not errors,errors
