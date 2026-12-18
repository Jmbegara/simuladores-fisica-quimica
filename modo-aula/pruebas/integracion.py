"""Prueba las páginas bajo la ruta de proyecto de Pages y los portátiles sin red."""
from pathlib import Path
from shutil import which
from sys import argv
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
base = argv[1].rstrip('/') + '/'


def exercise(browser, lab, portable):
    atom = lab == 'atomico'
    folder = 'laboratorio-' + lab
    url = base + folder + '/'
    page = browser.new_page(viewport={'width': 360, 'height': 800})
    page.set_default_timeout(6500)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and not m.location['url'].endswith('/favicon.ico') else None)
    page.on('dialog', lambda d: d.accept())
    page.on('requestfailed', lambda req: errors.append(req.url))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    if portable:
        path = root / folder / ('Laboratorio_atomico_5_7_portatil.html' if atom else
                                'Laboratorio_enlaces_2_7_portatil.html')
        url += path.name
        page.route(url, lambda route: route.fulfill(path=path))
        page.context.set_offline(True)
    page.goto(url)
    js, click, loc = page.evaluate, page.click, page.locator
    js('window.testAula=' + ('atomQuiz.aula' if atom else 'aulaEnlaces'))
    assert js("ModoAula.version==='1.3.1' && !testAula.state.enabled")
    assert loc('#aulaMount').count() == 1
    click('[data-tab=game]' if atom else '[data-tab=practicar]')
    start = '[data-mode=iso]' if atom else '#quizStart'
    restart = '#quitGame' if atom else '#againBtn'
    advance = '#nextGame' if atom else '#nextBtn'
    submit = '#checkGame' if atom else '#answers button:first-child'

    def answer(correct):
        if atom:
            value = js('game.items[game.index].N')
            page.fill('#answerN', str(value if correct else value + 1))
            click(submit)
            js('checkGame()')
        else:
            index = js('session[qi].correct')
            click(f'#answers [data-answer="{index}"]' if correct else
                  f'#answers button:not([data-answer="{index}"])')
            assert not js('answerQuiz(session[qi].correct)')

        modal = loc('dialog.aulaProjection')
        if not js('testAula.state.enabled'):
            assert not modal.count()
            return
        assert modal.is_visible()
        assert modal.locator('#gameFeedback' if atom else '#feedback').inner_text().strip()
        assert modal.evaluate('d => d.scrollWidth <= d.clientWidth')
        before = events()
        if correct:
            page.keyboard.press('Escape')
        else:
            modal.get_by_text('Cerrar',exact=True).click()
        page.wait_for_selector('dialog.aulaProjection',state='detached')
        assert events() == before

    def wait_draw():
        assert loc(submit).is_disabled() and loc(restart).is_disabled()
        assert loc('#aulaMount .overlay').is_visible()
        assert js("testAula.isDrawing()")
        page.wait_for_function('!testAula.isDrawing()')
        assert loc(submit).is_enabled()
        return js('testAula.currentTurn().studentId')

    def events():
        return js('testAula.state.events')

    click(start)
    answer(True)
    click(restart)
    assert not events()
    click('#enabled')
    click('#settingsOpen')
    assert js('document.documentElement.scrollWidth <= innerWidth')
    page.set_input_files('#import', {'name':'grupo.csv','mimeType':'text/csv',
                                     'buffer':b'Nombre\nT01\nT02\nT03\nT01'})
    page.wait_for_function('testAula.state.students.length===3')
    js("testAula.setPresent(testAula.state.students[2].id,false)")
    assert not loc('#autoDraw').is_checked()
    click('#settingsClose')
    assert loc('#quickDraw').is_disabled()
    click(start)
    assert loc('.gamePrompt' if atom else '#question').is_visible()
    assert not js('testAula.isDrawing() || testAula.currentTurn()')
    assert loc('#quickDraw').is_enabled() and loc('#quickDraw').inner_text() == 'Sortear'
    assert loc(submit).is_disabled() and loc('#aulaSkip').is_disabled()
    assert not loc('#gameBody input:enabled' if atom else '#answers button:enabled').count()
    assert not events()
    click('#quickDraw')
    first = wait_draw()
    if atom:
        page.fill('#answerN','42')
    click('#quickDraw')
    second = wait_draw()
    assert first != second and {first,second} == set(js('testAula.state.students.slice(0,2).map(s=>s.id)'))
    assert not atom or not loc('#answerN').input_value()
    answer(True)
    assert len(events()) == 1 and events()[0]['studentId'] == second
    assert events()[0]['outcome'] == 'correct' and loc('#quickDraw').is_disabled()
    click('#settingsOpen')
    page.check('#autoDraw')
    click('#settingsClose')
    click(advance)
    wrong = wait_draw()
    answer(False)
    assert events()[1]['studentId'] == wrong and events()[1]['outcome']=='incorrect'
    click(advance)
    skipped = wait_draw()
    click('#aulaSkip')
    abandoned = wait_draw()
    click(restart)
    assert [e['studentId'] for e in events()[2:]] == [skipped,abandoned]
    assert [e['outcome'] for e in events()[2:]] == ['unanswered']*2
    click(start)
    wait_draw()
    answer(True)
    assert len(events()) == len({e['turnId'] for e in events()}) == 5
    assert js("testAula.summary().global.correct") == 2
    click('#settingsOpen')
    page.check('#showStats')
    js("testAula.updateEvent(testAula.state.events[1].id,{outcome:'correct'})")
    assert js("testAula.summary().global.correct") == 3
    for fmt in ['csv','xlsx','save']:
        with page.expect_download() as downloaded:
            click('#'+fmt)
        file = downloaded.value.path()
        if fmt == 'csv':
            assert 'T01' in file.read_text(encoding='utf-8')
        elif fmt == 'xlsx':
            with ZipFile(file) as z:
                assert z.testzip() is None
                assert len([n for n in z.namelist() if n.startswith('xl/worksheets/sheet')]) == 4
        else:
            saved = file.read_bytes()
    previous = events()
    click('#end')
    assert js('!!testAula.state.endedAt')
    click('#newSession')
    assert not events()
    page.set_input_files('#load', {'name':'session.json','mimeType':'application/json','buffer':saved})
    page.wait_for_function('testAula.state.events.length===5')
    assert events() == previous and not js('testAula.currentTurn()')
    assert js("![JSON.stringify(localStorage),JSON.stringify(sessionStorage)].join('').includes('T01')")
    click('#settingsClose')
    # Un alumno que deja de estar presente no puede recibir la siguiente corrección.
    js("testAula.setConfig({autoDraw:false})")
    if not atom:
        click(restart)
        page.fill('#quizCount','1')
    click(start)
    if atom:
        js("game.index=game.items.length-1;showQuestion()")
    click('#quickDraw')
    absent = wait_draw()
    js("id=>testAula.setPresent(id,false)", absent)
    assert loc(submit).is_disabled() and loc('#aulaSkip').is_disabled()
    click('#quickDraw')
    last = wait_draw()
    assert last != absent
    click('#aulaSkip')
    assert len(events()) == 6 and events()[-1]['studentId'] == last
    assert events()[-1]['outcome'] == 'unanswered'
    assert not loc(submit).is_visible() and loc('#quickDraw').is_disabled()
    assert js("game.done" if atom else "finished")
    assert not errors, errors
    print('OK', url)
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for portable in (False, True):
        for lab in ('atomico','enlaces'):
            exercise(browser, lab, portable)
