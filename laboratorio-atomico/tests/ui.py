"""Pruebas de integración opcionales con Playwright y Chromium."""
from pathlib import Path
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]


def verify(page, url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda request: errors.append(request.url))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(url)
    assert '5.7' in page.title()
    js = page.evaluate
    loc = page.locator
    click = page.click
    for width in (1440, 390, 320):
        page.set_viewport_size({"width": width, "height": 900})
        for style in ("classic", "interactive"):
            for mode in ("basic", "full"):
                js("tab('settings')")
                page.select_option("#styleChoice", style)
                page.select_option("#infoChoice", mode)
                js("tab('build')")
                assert js("[document.body.dataset.style,document.body.dataset.info]") == [style, mode]
                assert js("document.documentElement.scrollWidth") == width, (width, style, mode)
                assert loc("#electronicPanel").is_visible() == (mode == 'full')
                click("#natureTab")
                click("#structureTab")
                assert js("[p,n,e]") == [6,6,6]
    js("document.querySelector('#electronicPanel').open=true")
    for z, group, period, marks in [
        (1,1,1,['1s']), (2,18,1,['1s']), (5,13,2,['2s','2p']), (19,1,4,['4s']),
        (21,3,4,['3d','4s']), (31,13,4,['4s','4p']), (46,10,5,['4d']),
        (58,None,6,['4f','5d','6s']), (92,None,7,['5f','6d','7s'])
    ]:
        click(f'#ptable [data-z="{z}"]')
        assert loc('#ptable .current[data-group]').all_text_contents() == ([f'Grupo {group}'] if group else [])
        assert set(loc('#ptable .current[data-period]').all_text_contents()) == {f'Período {period}'}
        assert loc('.configLine mark').evaluate_all("els=>els.map(el=>el.firstChild.data)") == marks
        assert js("document.documentElement.scrollWidth") == 320, z
    assert not loc('#ptable [data-z="1"].familyCell').count()
    for z in [3,4,5,6,7,8,9,10]:
        click(f'#ptable [data-z="{z}"]')
        assert loc('#ptable .selected.familyCell').get_attribute('title').split(': ')[-1] in loc('#familyLegend').inner_text()
    click('#fillingDetails summary')
    js("load(17,37,18)")
    assert js("document.getElementById('fillingDetails').open")
    assert 'Grupo 17' in loc('#electronBody').inner_text()
    assert 'ion' in loc('#electronBody').inner_text() and not loc('#electronBody mark').count()
    js("tab('game');begin('position');game.items[0]={mode:'position',z:5};showQuestion()")
    page.fill('#answerG','3')
    page.fill('#answerR','2')
    click('#checkGame')
    # El fondo de cada resultado debe quedar dentro de su línea.
    fields = loc('#gameFeedback span:is(.correct,.wrong)')
    assert fields.count() == 2
    assert fields.evaluate_all('''fields => fields.every((field, i) =>
        !i || fields[i-1].getBoundingClientRect().bottom <= field.getBoundingClientRect().top
    )''')
    feedback = loc('#gameFeedback').inner_text()
    for text in ['Grupo: error','3 + 10 = 13','Período: acierto','n = 2']:
        assert text in feedback, feedback
    assert js('game.score') == 0
    click('#quitGame')
    page.set_viewport_size({"width":1280,"height":900})
    for mode in js("modes.map(m=>m[0])"):
        click(f'[data-mode="{mode}"]')
        for _ in range(5):
            js("""() => {
              const t=game.items[game.index], pos=elementPosition(t.z);
              const [K,L,M,O]=configLevels(electronConfig(t.z));
              const answers={K,L,M,O,G:pos.group,R:pos.period,A:t.a,Z:t.z,P:t.z,N:t.N,E:t.E,Q:t.q};
              for (const input of document.querySelectorAll('#gameBody input'))
                input.value=answers[input.id.slice(6)];
              const choice=t.mode==='element'?t.z:t.q>0?'Catión':t.q<0?'Anión':'Neutro';
              document.querySelector('#gameBody [data-answer="'+choice+'"]')?.click();
            }""")
            click('#checkGame')
            click('#nextGame')
        assert js("game.done && game.score===10"), mode
        click('#menuAgain')
    js("tab('worksheet')")
    for mode in js("modes.slice(0,-1).map(m=>m[0])"):
        js("mode=>document.querySelectorAll('#worksheetTopics input').forEach(x=>x.checked=x.value===mode)", mode)
        page.uncheck('#showAnswers')
        click('#generateSheet')
        questions = js('JSON.stringify(worksheet)')
        assert loc('#sheetPreview li').count() == 10 and not loc('#sheetPreview .answer').count()
        page.check('#showAnswers')
        assert js('JSON.stringify(worksheet)') == questions
        assert loc('#sheetPreview .answer').count() == 10
        assert js("worksheet.every(t=>t.z+t.N===t.a && t.z-t.E===t.q)")
    assert 'período' in loc('#sheetPreview .answer').first.inner_text()
    page.emulate_media(media="print")
    js("""() => {
      window.printed = [];
      window.print = () => {
        const paper = document.querySelector('#printSheetRoot');
        printed.push([paper.offsetWidth > 0, paper.querySelectorAll('li').length,
                      paper.querySelectorAll('.answer').length]);
      };
      document.querySelector('#printQuestions').click();
      document.querySelector('#printAnswers').click();
    }""")
    assert js("printed") == [[True,10,0],[True,10,10]]
    assert not loc('#printSheetRoot').count()
    assert not errors, errors
    print('OK', url)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for url in [argv[1],
                'http://localhost/Laboratorio_atomico_5_7_portatil.html']:
        page = browser.new_page()
        page.set_default_timeout(4000)
        if url.endswith('_portatil.html'):
            page.route(url, lambda route: route.fulfill(path=root/url.split('/')[-1]))
            page.context.set_offline(True)
        verify(page, url)
        page.close()
