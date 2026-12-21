"""Guest-only regression checks for the flowcharts and interactive pattern tree."""
from shutil import which
import sys
from playwright.sync_api import sync_playwright, expect

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:3000').rstrip('/')
expect.set_options(timeout=12000)


def geometry(page):
    # Sample the actual SVG curves in chart coordinates, independent of zoom.
    errors = page.locator('.cm-viewport').evaluate("""pane => {
        const failures = [];
        const bounds = pane.getBoundingClientRect();
        const cards = [...pane.querySelectorAll('.cm-node')];
        for (const card of cards) {
            const box = card.getBoundingClientRect();
            if (box.left < bounds.left || box.top < bounds.top ||
                box.right > bounds.right || box.bottom > bounds.bottom)
                failures.push('outside chart: '+card.dataset.node);
            if (card.querySelector('.cm-title').getBoundingClientRect().bottom >
                card.querySelector('.cm-meter').getBoundingClientRect().top)
                failures.push('title overlaps progress: '+card.dataset.node);
        }
        for (const path of pane.querySelectorAll('path')) {
            const length = path.getTotalLength();
            for (let i=2; i<length-1; i+=2) {
                const {x,y} = path.getPointAtLength(i);
                for (const card of cards) {
                    if (x > card.offsetLeft+1 && x < card.offsetLeft+card.offsetWidth-1 &&
                        y > card.offsetTop+1 && y < card.offsetTop+card.offsetHeight-1) {
                        failures.push('connector intersects '+card.dataset.node);
                        break;
                    }
                }
            }
        }
        return [...new Set(failures)];
    }""")
    assert not errors, errors


def diagrams(page):
    locate = page.locator
    for route, count in [('flowchart', 18), ('cse205', 12), ('cse202', 12)]:
        if route == 'cse202':
            page.get_by_role('button', name='CSE202', exact=True).click()
            page.wait_for_url('**/roadmap/cse202')
            page.reload()
            expect(locate('.cm-tabs [aria-pressed=true]')).to_have_text('CSE202')
        else:
            page.goto(BASE+'/roadmap/'+route)
        cards = locate('.cm-node')
        expect(cards).to_have_count(count)
        expect(locate('.cm-zoom button').nth(1)).not_to_have_text('100%')
        geometry(page)
        assert cards.evaluate_all("""cards=>cards.every(c=>
            c.querySelector('.cm-meter i').offsetWidth===0 &&
            !c.querySelector('small').textContent.includes('Concept'))""")
        cards.last.hover()
        expect(locate('.cm-node[data-target=true]')).to_have_count(1)
        assert locate('.cm-canvas path[data-active=true]').count() > 0
        cards.last.click()
        expect(locate('dialog[open] .cm-problem-title').first).to_be_visible()
        page.keyboard.press('Escape')
        page.mouse.move(2,2)
        expect(locate('.cm-node[data-target=true]')).to_have_count(0)
        locate('select[aria-label="Open topic"]').select_option(index=1)
        expect(locate('dialog[open] h2')).to_have_text(cards.first.locator('.cm-title').inner_text())
        page.keyboard.press('Escape')
        page.get_by_label('Random problem', exact=True).click()
        expect(locate('.pc-dialog')).to_be_visible()
        page.keyboard.press('Escape')
        print(route, 'layout, paths, progress, drill-down and shuffle passed.')


def touch_paths(page):
    """Use Chromium touch input to include the browser's click after release."""
    touch = page.context.new_cdp_session(page)
    def send(kind, *points):
        touch.send('Input.dispatchTouchEvent', {
            'type': 'touch'+kind,
            'touchPoints': [dict(id=i, x=x, y=y) for i, (x,y) in enumerate(points)],
        })

    def highlighted():
        return page.locator('.cm-canvas [data-active=true]').evaluate_all(
            "els => els.map(el => el.dataset.node || el.getAttribute('d'))")

    pane = page.locator('.cm-viewport')
    clear = page.get_by_role('button', name='Clear path')
    page.set_viewport_size(dict(width=390, height=844))
    for route in ('flowchart', 'cse205', 'cse202'):
        page.goto(BASE+'/roadmap/'+route)
        expect(page.get_by_label('Reset zoom')).to_have_text('82%')
        page.get_by_label('Fit to window').tap()
        expect(page.get_by_label('Reset zoom')).not_to_have_text('82%')
        pane.evaluate('v => v.scrollIntoView({block:"center"})')
        tile = page.locator('.cm-node').last
        tile.hover()
        expected = highlighted()
        assert len(expected) > 2
        page.mouse.move(1,1)
        expect(page.locator('.cm-node[data-active=true]')).to_have_count(0)
        b = tile.bounding_box()
        x, y = b['x']+b['width']/2, b['y']+b['height']/2
        send('Start', (x,y))
        send('Move', (x+2,y+1))
        expect(clear).to_be_visible(timeout=2000)
        assert highlighted() == expected
        send('End')
        expect(tile).to_have_attribute('data-target','true')
        expect(page.locator('dialog[open]')).to_have_count(0)
        page.get_by_label('Zoom in').tap()
        assert highlighted() == expected
        clear.tap()
        expect(page.locator('.cm-node[data-active=true]')).to_have_count(0)

    # Moving or adding a second finger before the threshold cancels a hold.
    page.get_by_label('Reset zoom').tap()
    pane.evaluate('v => v.scrollIntoView({block:"center"})')
    root = page.locator('.cm-node').first
    for gesture in ('pan','pinch','cancel'):
        b = root.bounding_box()
        x, y = b['x']+b['width']/2, b['y']+b['height']/2
        send('Start', (x,y))
        if gesture == 'pan':
            send('Move', (x-55,y))
        elif gesture == 'pinch':
            send('Start', (x,y), (x+80,y+60))
            send('Move', (x,y), (x+120,y+90))
        else:
            send('Cancel')
        page.wait_for_timeout(550)
        if gesture != 'cancel':
            send('End')
        expect(clear).to_have_count(0)
        expect(page.locator('dialog[open]')).to_have_count(0)
    root.tap()
    expect(page.locator('.cm-drawer')).to_be_visible()
    page.keyboard.press('Escape')
    touch.detach()
    print('Long press matches hover on all three charts. Pan, pinch, cancel and tap passed.')


def interaction(page):
    locate = page.locator
    page.goto(BASE+'/roadmap/flowchart')
    expect(locate('.cm-node')).to_have_count(18)
    page.set_viewport_size(dict(width=375, height=812))
    expect(locate('.cm-zoom button').nth(1)).to_have_text('82%')
    page.get_by_label('Fit to window').tap()
    expect(locate('.cm-zoom button').nth(1)).not_to_have_text('82%')
    geometry(page)
    page.get_by_label('Reset zoom').tap()
    expect(locate('.cm-zoom button').nth(1)).to_have_text('100%')
    root = locate('.cm-node').first
    root.scroll_into_view_if_needed()
    box = root.bounding_box()
    x, y = box['x']+box['width']/2, box['y']+box['height']/2
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x-85,y,steps=5)
    page.mouse.up()
    assert root.bounding_box()['x'] < box['x']-60
    expect(locate('dialog[open]')).to_have_count(0)
    page.get_by_label('Reset zoom').tap()
    root.tap()
    expect(locate('.cm-drawer')).to_be_visible()
    page.keyboard.press('Escape')
    locate('.cm-viewport').focus()
    for _ in range(18):
        page.keyboard.press('Tab')
        expect(locate('.cm-node:focus')).to_be_in_viewport(ratio=0.98)
    locate('a[href="/roadmap/dsa-roadmap"]').tap()
    expect(locate('.cm-group-name')).to_have_count(16)
    locate('.cm-views a[href="/roadmap/patterns"]').tap()
    expect(locate('.wm-category')).to_have_count(16)
    page.go_back()
    expect(locate('.cm-list')).to_be_visible()
    page.go_forward()
    expect(locate('.wm-category')).to_have_count(16)
    print('Mobile fit, drag, taps, keyboard navigation and browser history passed.')


def patterns(page):
    locate = page.locator
    locate('.wm-stats').tap()
    expect(locate('.pq-page h1')).to_have_text('DSA Pattern Questions')
    expect(locate('.pq-page header b')).to_have_text('0 / 165 solved')
    expect(locate('.pq-page h2')).to_have_count(16)
    expect(locate('.pq-page h3').first).to_contain_text('Two Pointer')
    locate('.cm-search input').fill('two sum')
    expect(locate('.cm-problem-title').first).to_be_visible()
    locate('.cm-problem-title').first.tap()
    expect(locate('.pc-dialog')).to_be_visible()
    page.keyboard.press('Escape')
    expect(locate('.cm-search input')).to_have_value('two sum')
    locate('.pq-page header a').tap()
    for ident in ['cat-array', 'array-two-pointer', 'pat-two-pointer-opposite']:
        locate(f'[data-node="{ident}"]').tap()
    expect(locate('.cm-drawer')).to_be_visible()
    page.keyboard.press('Escape')
    search = locate('.wm-find input')
    search.fill('in-place removal')
    expect(locate('[data-node="pat-two-pointer-same-dir"]')).to_be_visible()
    search.fill('unmatched-pattern-999')
    locate('.wm-empty button').tap()
    expect(locate('[data-node="array-two-pointer"]')).to_have_attribute('aria-expanded','true')
    page.get_by_label('Expand all', exact=True).tap()
    expect(locate('.wm-node')).to_have_count(181)
    expect(locate('.wm-links path')).to_have_count(181)
    page.get_by_label('Fit map').tap()
    page.wait_for_function('''() => {
        // The whiteboard has space to pan beyond the tree, including after fit.
        const v = document.querySelector('.wm-viewport').getBoundingClientRect();
        const c = document.querySelector('.wm-canvas').getBoundingClientRect();
        return c.left>=v.left-1 && c.top>=v.top-1 && c.right<=v.right+1 && c.bottom<=v.bottom+1;
    }''')
    page.get_by_label('Collapse all', exact=True).tap()
    expect(locate('.wm-node')).to_have_count(16)
    page.get_by_label('Full screen',exact=True).tap()
    expect(locate('.wm-full')).to_be_visible()
    page.keyboard.press('Escape')
    expect(locate('.wm-full')).to_have_count(0)
    for width in [320, 390, 768, 1440]:
        page.set_viewport_size(dict(width=width, height=820))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), width
    print('Pattern expansion, search, recovery, fit and responsive widths passed.')


def alignment(page):
    """Check that related pages use the intended technique, including shared exercises."""
    locate = page.locator
    dest = 'https://algonerve.vercel.app/visualize/'
    page.set_viewport_size(dict(width=375, height=812))
    page.goto(BASE+'/roadmap/patterns')
    expect(locate('.wm-category')).to_have_count(16)
    page.get_by_label('Expand all', exact=True).click()
    expect(locate('.wm-leaf')).to_have_count(127)
    for pattern, lesson, question in [
        ('str-kmp', 'kmp', 'First Occurrence'),
        ('str-rabin-karp', 'hash-rabin-karp', 'First Occurrence'),
        ('ll-cycle', 'detect-cycle-linked-list', 'Cycle'),
        ('ll-middle', 'find-middle-linked-list', 'Middle'),
        ('range-lazy', 'segment-tree-lazy', 'Handling Sum Queries'),
        ('tree-max-path', 'tree-max-path-sum', 'Maximum Path Sum'),
    ]:
        locate(f'[data-node="pat-{pattern}"]').click()
        expect(locate('.cm-drawer .cn-demos a').first).to_have_attribute('href', dest+lesson)
        row = locate('.cm-problem-title').first
        expect(row).to_contain_text(question)
        assert locate('.cm-drawer').evaluate('d => d.scrollWidth <= d.clientWidth+1')
        row.click()
        expect(locate('.pc-visual-link')).to_have_attribute('href', dest+lesson)
        page.keyboard.press('Escape')
        expect(locate('.cm-drawer')).to_be_visible()
        page.keyboard.press('Escape')
    page.goto(BASE+'/roadmap/dsa-roadmap')
    locate('.cm-controls button').first.click()
    expect(locate('.cm-details .cn-demos')).to_have_count(16)
    expect(locate('.cm-details').nth(9)).not_to_contain_text('AVL')
    expect(locate('.cm-details').nth(7)).to_contain_text('AVL')
    page.goto(BASE+'/problems?topic=graphs')
    expect(locate('.pc-meta')).to_be_visible()
    expect(locate('.cn-demos a').first).to_have_attribute('href',dest+'bfs')
    locate('.pc-search input').fill('binary tree')
    expect(locate('.pc-meta')).to_contain_text('0 problems')
    page.goto(BASE+'/lesson/cse205-u4-t2')
    expect(locate('.cn-demos a[href$="/tree-preorder"]')).to_be_visible()
    page.goto(BASE+'/syllabus?subject=cse205&unit=6')
    expect(locate('#ac-unit-6')).to_have_attribute('aria-expanded','true')
    expect(locate('.ac-topic a[href$="/bellman-ford"]')).to_be_visible()
    locate('.ac-resources details').last.locator('summary').click()
    expect(locate('.ac-resources .ac-demos')).to_have_count(10)
    locate('.ac-switch button').last.click()
    expect(locate('.ac-checklist .ac-demos')).to_have_count(46)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    print('Pattern questions, lesson destinations, track topics, filters and academic links passed.')


def run(browser, **options):
    ctx = browser.new_context(viewport=dict(width=1440, height=900), has_touch=True,
                              reduced_motion='reduce', color_scheme='dark', **options)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    diagrams(page)
    touch_paths(page)
    interaction(page)
    patterns(page)
    alignment(page)
    assert not errors, errors[:3]
    ctx.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        chromium = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        run(chromium)
        chromium.close()
