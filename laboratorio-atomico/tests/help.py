"""Ayudas 5.7 en Chromium. Recibe la URL de laboratorio-atomico/."""
from itertools import product
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright


def exercise(browser, width, style, active):
    page = browser.new_page(viewport=dict(width=width, height=740))
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(argv[1])
    js, loc = page.evaluate, page.locator
    assert loc('#gameHelp').input_value() == 'table'
    js("tab('settings')")
    loc('#styleChoice').select_option(style)
    loc('#gameHelp').select_option('guided')
    page.reload()
    assert loc('#gameHelp').input_value() == 'guided'
    assert loc('#sheetHelp').input_value() == 'table'
    js("tab('game'); window.aula=atomQuiz.aula")
    if active:
        js("aula.setStudents(['T01','T02']); aula.setConfig({autoDraw:false}); aula.enable()")
    js("""begin('mixed'); game.items[0]={mode:'build',z:12,N:14,a:26,E:10,q:2};
          showQuestion()""")
    if active:
        js("aula.draw(aula.state.students[0].id)")
        page.wait_for_function('!!aula.currentTurn() && !aula.isDrawing()')
    for key, value in zip('PNE', ['12','14','10']):
        page.fill('#answer'+key, value)
    for mode in ('guided','none','table'):
        js("tab('settings')")
        loc('#gameHelp').select_option(mode)
        js("tab('game')")
        prompt = loc('#gameBody .gamePrompt').inner_text()
        assert 'Magnesio-26' in prompt and ('Z = 12' in prompt) == (mode == 'guided')
        assert loc('#openReference').is_visible() == (mode == 'table')
    state = """JSON.stringify([game,aula.state,aula.currentTurn(),
             [...document.querySelectorAll('#gameBody input')].map(i=>i.value)])"""
    before = js(state)
    for escape in (False, True):
        page.click('#openReference')
        grid = loc('#referenceGrid')
        assert grid.locator('.cell').count() == 118
        assert grid.locator('[data-group]').count() == 18
        assert grid.locator('[data-period]').count() == 9
        assert not grid.locator('button,.selected,.chosen').count()
        assert js("document.documentElement.scrollWidth <= innerWidth")
        grid.locator('.cell').last.scroll_into_view_if_needed()
        if escape:
            page.keyboard.press('Escape')
        else:
            page.click('#closeReference')
        assert loc('#reference').is_hidden() and before == js(state)
    page.click('#checkGame')
    assert js('game.score===2 && aula.state.events.length') == int(active)
    assert js('game.score') == 2
    assert loc('.aulaProjection').is_visible() == active
    if active:
        page.click('.aulaProjection .aulaButtons button:first-child')
        page.wait_for_selector('.aulaProjection', state='detached')
    feedback = loc('#gameFeedback').inner_text()
    assert '26 − 12 = 14' in feedback and '12 − 2 = 10' in feedback
    js("""tab('worksheet'); document.querySelectorAll('#worksheetTopics input')
          .forEach(x=>x.checked=x.value==='build')""")
    for mode in ('guided','none','table'):
        loc('#sheetHelp').select_option(mode)
        page.uncheck('#showAnswers')
        page.click('#generateSheet')
        questions = loc('#sheetPreview li').all_inner_texts()
        items = js('worksheet')
        assert len(items) == len(questions) > 0
        assert ('Consulta la tabla' in loc('#sheetPreview').inner_text()) == (mode=='table')
        loc('#sheetHelp').select_option('none' if mode=='guided' else 'guided')
        page.check('#showAnswers')
        for question, answer, t in zip(questions, loc('#sheetPreview li').all_inner_texts(), items):
            assert (f"Z = {t['z']}." in question) == (mode=='guided')
            assert answer.startswith(question.strip())
            assert f"{t['a']} − {t['z']} = {t['N']}." in answer
            assert f"{t['z']} {'+' if t['q']<0 else '−'} {abs(t['q'])} = {t['E']}." in answer
    assert not errors, errors
    page.close()
    print('OK', width, style, active)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for args in product((360,1366), ('interactive','classic'), (True,False)):
        exercise(browser,*args)
    browser.close()
