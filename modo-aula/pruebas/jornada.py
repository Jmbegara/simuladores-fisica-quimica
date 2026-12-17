"""Prueba de jornada en el portal con una plantilla ficticia en memoria."""
from io import BytesIO
from pathlib import Path
from shutil import which
from sys import argv
from openpyxl import load_workbook
from playwright.sync_api import sync_playwright

book = load_workbook(Path(__file__).resolve().parents[1] / 'Plantilla_alumnado.xlsx')
for i, group in enumerate(['G1', 'G1', 'G1', 'G2'], 1):
    book.active.append([f'N{i}', f'X{i}', f'T{i}', group, 'No' if i == 3 else 'Si\u0301'])
data = BytesIO()
book.save(data)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    p = browser.new_page(viewport=dict(width=390, height=800))
    p.set_default_timeout(6000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('dialog', lambda d: d.accept())
    p.goto(argv[1])
    p.click('#journey')
    p.click('#enabled')
    p.click('#settingsOpen')
    p.uncheck('#autoDraw')
    p.select_option('#stopMode','manual')
    p.select_option('#speed','fast')
    p.set_input_files('#master', {'name':'test.xlsx','buffer':data.getvalue(),
                                 'mimeType':'application/octet-stream'})
    p.locator('#course').wait_for()
    p.locator('summary').filter(has_text='Alumnado').click()
    assert p.locator('[data-present]').count() == 3
    assert p.locator('[data-present]').last.is_disabled()
    p.check('[data-override]')
    p.click('#settingsClose')
    p.click('a[href="./laboratorio-atomico/index.html"]')
    f = p.frame_locator('iframe')
    f.locator('[data-tab=game]').first.click()
    f.locator('[data-mode=iso]').click()
    f.locator('#settingsOpen').click()
    f.locator('#direct').select_option(label='T3')
    f.locator('#choose').click()
    frame = p.frames[1]
    frame.evaluate('window.a=atomQuiz.aula')
    assert frame.evaluate("a.state.config.speed==='fast' && a.state.config.manualStop")
    frame.fill('#answerN',str(frame.evaluate('game.items[0].N')))
    frame.click('#checkGame')
    assert frame.evaluate('a.state.events[0].manual && a.state.events[0].outcome==="correct"')
    assert frame.locator('.aulaExplanation').evaluate('e=>parseFloat(getComputedStyle(e).fontSize)>=21')
    frame.click('.aulaProjection .aulaButtons button:last-child')
    frame.click('#quickDraw')
    p.set_viewport_size(dict(width=1366, height=768))
    frame.wait_for_timeout(3300)
    assert frame.locator('.slot').evaluate('e => e.offsetWidth >= 900')
    assert frame.locator('.reel-item').first.evaluate('e => parseFloat(getComputedStyle(e).fontSize) >= 60')
    assert frame.locator('#checkGame').is_disabled()
    frame.click('#stopDraw')
    frame.wait_for_function('!a.isDrawing()')
    assert frame.evaluate("a.state.currentStudentId!==a.state.events[0].studentId")
    p.set_viewport_size(dict(width=390, height=800))
    frame.click('#aulaSkip')
    f.get_by_role('button', name='Volver al índice').click()
    p.select_option('#course',label='G2')
    p.click('a[href="./laboratorio-enlaces/index.html"]')
    f.locator('[data-tab=practicar]').click()
    frame = p.frames[1]
    frame.evaluate('window.a=aulaEnlaces')
    assert frame.evaluate("a.state.students.length===1 && !a.state.events.length")
    frame.select_option('#course',label='G1')
    assert frame.evaluate('a.state.events.length===2 && a.state.students[2].override')
    frame.click('#quizStart')
    frame.click('#quickDraw')
    frame.click('#stopDraw')
    frame.locator('#answers button').first.click()
    assert frame.evaluate('a.state.events.length===3 && a.state.events[2].app==="Laboratorio de enlaces"')
    frame.click('.aulaProjection .aulaButtons button:first-child')
    frame.click('#settingsOpen')
    frame.click('#newSession')
    assert frame.evaluate('!a.state.students[2].present && !a.state.students[2].override')
    frame.click('#settingsClose')
    f.get_by_role('button', name='Volver al índice').click()
    p.click('#journey')
    assert p.locator('#classroom').is_hidden()
    assert not errors,errors
    print('OK Excel maestro, grupos, excepción, selección directa, parada y cambio de laboratorio')
